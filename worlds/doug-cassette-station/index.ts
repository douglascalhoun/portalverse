import * as THREE from 'three/webgpu';
import { defineRoom } from '@portalverse/core/portal/defineRoom';
import { createFloatingLabel } from '@portalverse/core/engine/signage';
import { detectIPhoneMode } from './iphoneMode';
import { createArcadeModal, type ArcadeModalController } from './arcadeGames';
import { createLofiAudio, type LofiAudioController } from './lofiAudio';
import {
  ARCADE_CABINETS,
  MIDNIGHT_F2_Y,
  MIDNIGHT_F3_Y,
  MIDNIGHT_ROOF_Y,
  MIDNIGHT_SUB_Y,
  createSubwayState,
  midnightHeight,
  stepSubwayTrain,
  type ArcadeCabinetSpec,
} from './midnightLayout';
import { getMidnightWeftSceneData } from './weftMesh';
import type { MidnightWeftState } from './weftRenderer';
import {
  BOUNDARY_RESPAWN_POS,
  TROLLEY_TRACK_Z,
  computePlayerBoundaryFactor,
  createStationCollider,
} from './terrain';
import { computeDissolveFactors, createTrolleyState, stepTrolley } from './worldState';

function findNearestArcadeCabinet(px: number, py: number, pz: number): ArcadeCabinetSpec | null {
  let best: ArcadeCabinetSpec | null = null;
  let bestD = 3.2;
  for (const cab of ARCADE_CABINETS) {
    if (Math.abs(py - cab.y) > 2.2) continue;
    const d = Math.hypot(px - cab.x, pz - cab.z);
    if (d < bestD) {
      bestD = d;
      best = cab;
    }
  }
  return best;
}

function getElevationLabel(y: number): string {
  if (y < -1.5) return 'B1F • TOKYO SUBWAY';
  if (y < MIDNIGHT_F2_Y - 1.2) return '1F • RAIN ALLEY';
  if (y < MIDNIGHT_F3_Y - 1.2) return '2F • SKY OVERPASS';
  if (y < MIDNIGHT_ROOF_Y - 1.4) return '3F • CATWALK MAZE';
  return '4F • LO-FI ROOFTOP BAR';
}

interface MinimalLofiHud {
  setElevationAndTrains: (y: number, subwayPhase: string, trolleyPhase: string) => void;
  setPrompt: (label: string | null, onClick?: () => void) => void;
  setMuteState: (muted: boolean) => void;
  setGlitchOverlay: (demat01: number, flash01: number) => void;
  showToast: (text: string) => void;
  dispose: () => void;
}

function createMinimalLofiHud(onToggleMute: () => void): MinimalLofiHud {
  if (typeof document === 'undefined') {
    return {
      setElevationAndTrains() {},
      setPrompt() {},
      setMuteState() {},
      setGlitchOverlay() {},
      showToast() {},
      dispose() {},
    };
  }

  const wrap = document.createElement('div');
  Object.assign(wrap.style, {
    position: 'fixed',
    inset: '0',
    pointerEvents: 'none',
    zIndex: '40',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    userSelect: 'none',
  });

  const topBar = document.createElement('div');
  Object.assign(topBar.style, {
    position: 'absolute',
    top: '14px',
    right: '14px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '6px 11px',
    borderRadius: '999px',
    background: 'rgba(8, 11, 20, 0.72)',
    border: '1px solid rgba(56, 189, 248, 0.28)',
    backdropFilter: 'blur(6px)',
    color: '#cbd5e1',
    fontSize: '11px',
    letterSpacing: '0.06em',
    pointerEvents: 'auto',
  });
  const levelSpan = document.createElement('span');
  levelSpan.textContent = '02:14 • 1F • RAIN ALLEY';
  const trainSpan = document.createElement('span');
  trainSpan.style.color = '#67e8f9';
  const muteBtn = document.createElement('button');
  muteBtn.textContent = '♪ LO-FI';
  Object.assign(muteBtn.style, {
    background: 'rgba(30, 41, 59, 0.85)',
    color: '#fde68a',
    border: '1px solid rgba(251, 191, 36, 0.35)',
    borderRadius: '999px',
    padding: '2px 8px',
    fontSize: '10px',
    fontFamily: 'inherit',
    cursor: 'pointer',
  });
  muteBtn.addEventListener('click', onToggleMute);
  topBar.append(levelSpan, trainSpan, muteBtn);

  const promptBtn = document.createElement('button');
  Object.assign(promptBtn.style, {
    position: 'absolute',
    bottom: '26px',
    left: '50%',
    transform: 'translateX(-50%)',
    display: 'none',
    padding: '8px 16px',
    borderRadius: '999px',
    background: 'rgba(9, 13, 24, 0.86)',
    border: '1px solid rgba(34, 211, 238, 0.65)',
    boxShadow: '0 0 18px rgba(34, 211, 238, 0.25)',
    color: '#f8fafc',
    fontSize: '12px',
    fontFamily: 'inherit',
    letterSpacing: '0.06em',
    cursor: 'pointer',
    pointerEvents: 'auto',
  });
  let promptAction: (() => void) | null = null;
  promptBtn.addEventListener('click', () => promptAction?.());

  const toastEl = document.createElement('div');
  Object.assign(toastEl.style, {
    position: 'absolute',
    bottom: '70px',
    left: '50%',
    transform: 'translateX(-50%)',
    padding: '7px 14px',
    borderRadius: '8px',
    background: 'rgba(8, 11, 20, 0.82)',
    border: '1px solid rgba(251, 191, 36, 0.35)',
    color: '#fde68a',
    fontSize: '11px',
    opacity: '0',
    transition: 'opacity 0.25s ease',
    pointerEvents: 'none',
    textAlign: 'center',
    maxWidth: '88vw',
  });

  const glitchEl = document.createElement('div');
  Object.assign(glitchEl.style, {
    position: 'absolute',
    inset: '0',
    pointerEvents: 'none',
    opacity: '0',
    background:
      'radial-gradient(circle at center, rgba(34,211,238,0) 45%, rgba(34,211,238,0.28) 85%, rgba(244,63,94,0.38) 100%)',
  });

  wrap.append(glitchEl, topBar, promptBtn, toastEl);
  document.body.appendChild(wrap);

  let toastTimer: ReturnType<typeof setTimeout> | null = null;
  let lastLevelText = '';
  let lastTrainText = '';
  let lastPromptText = '';

  return {
    setElevationAndTrains(y: number, subwayPhase: string, trolleyPhase: string) {
      const lvl = `02:14 • ${getElevationLabel(y)}`;
      if (lvl !== lastLevelText) {
        lastLevelText = lvl;
        levelSpan.textContent = lvl;
      }
      const tr =
        y < -1.2
          ? subwayPhase === 'BOARDING'
            ? '• METRO BOARDING'
            : subwayPhase === 'APPROACHING'
              ? '• METRO ARRIVING'
              : ''
          : trolleyPhase === 'BOARDING'
            ? '• STREETCAR BOARDING'
            : '';
      if (tr !== lastTrainText) {
        lastTrainText = tr;
        trainSpan.textContent = tr;
      }
    },
    setPrompt(label: string | null, onClick?: () => void) {
      promptAction = onClick ?? null;
      const next = label ?? '';
      if (next !== lastPromptText) {
        lastPromptText = next;
        promptBtn.textContent = next;
        promptBtn.style.display = label ? 'block' : 'none';
      }
    },
    setMuteState(muted: boolean) {
      muteBtn.textContent = muted ? '✕ MUTED' : '♪ LO-FI';
      muteBtn.style.color = muted ? '#94a3b8' : '#fde68a';
    },
    setGlitchOverlay(demat01: number, flash01: number) {
      const op = Math.min(0.95, demat01 * 0.65 + flash01 * 0.75);
      glitchEl.style.opacity = op > 0.02 ? op.toFixed(2) : '0';
    },
    showToast(text: string) {
      toastEl.textContent = text;
      toastEl.style.opacity = '1';
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toastEl.style.opacity = '0';
      }, 3400);
    },
    dispose() {
      if (toastTimer) clearTimeout(toastTimer);
      wrap.remove();
    },
  };
}

/**
 * SECTOR 9 LONELY MIDNIGHT TOKYO — 100% NATIVE WEFT WEBGPU (`doug-cassette-station`)
 * Drawn directly on Portalverse's shared WebGPU device via `WeftLayer` (`@portalverse/core/rooms/weft`):
 * - ZERO Three.js scene meshes, ZERO GLB fetches, 1 single render pass, ONLY 6 GPU draw calls!
 * - 4 interconnected walkable elevations: Tokyo Underground Subway (-4.2 m with moving 3-car Metro train,
 *   Yoru Bar, Cassette 88 Vinyl Shop & vending alcove) <-> Walk-Through Rain Alleys (0 m, moving streetcar)
 *   <-> 2F Sky-Overpass Loop (+4.4 m) <-> 3F Catwalk Maze (+8.8 m) <-> 4F Lo-Fi Rooftop Bar (+13.2 m)
 * - 8 hidden midnight cats with GPU-swishing tails, 3 playable old retro CRT arcade cabinets,
 *   28 Tokyo lo-fi posters & spray-paint street graffiti murals, Neon Static Sky & 100% GPU midnight rain!
 */
export default defineRoom('doug-cassette-station', {
  async mount(ctx) {
    const perf = detectIPhoneMode();

    // Two lightweight Three.js lights ONLY to light the player avatar & portals to match the Weft scene
    const hemi = new THREE.HemisphereLight('#7896c8', '#1b141a', 0.75);
    const moon = new THREE.DirectionalLight('#a8c8ff', 0.9);
    moon.position.set(-14, 30, 10);
    ctx.scene.add(hemi, moon);
    ctx.onDispose(() => {
      hemi.removeFromParent();
      moon.removeFromParent();
      hemi.dispose();
      moon.dispose();
    });

    // Build shared collision solids once (pure TypeScript, <2 ms, zero Three.js geometry)
    const { solids } = getMidnightWeftSceneData();

    const trolleyState = createTrolleyState(6.0);
    const subwayState = createSubwayState(2.5);
    let prevTrolleyX = trolleyState.x;
    let ridingTrolley = false;
    let dematFlash = 0;
    let lastFootX = 0;
    let lastFootZ = 0;

    let activeAudio: LofiAudioController | null = null;
    let activeArcade: ArcadeModalController | null = null;
    let activeHud: MinimalLofiHud | null = null;

    // Opt-in falling so players can descend into the -4.2 m Tokyo Underground Subway!
    ctx.allowFalling({ respawnBelow: -16 });
    ctx.setTerrainHeight((x, z, fromY) => midnightHeight(x, z, fromY));

    const isNearTrolleyCabin = (px: number, py: number, pz: number) =>
      Math.abs(py) < 1.6 && Math.abs(px - trolleyState.x) < 4.2 && Math.abs(pz - TROLLEY_TRACK_Z) < 1.5;

    ctx.setCollider(createStationCollider(solids.boxes, solids.cylinders, {
      onBoundaryTeleport: () => {
        dematFlash = 1.0;
        ridingTrolley = false;
        activeAudio?.playWarp();
        activeHud?.showToast('⬡ BLOCK 32 BOUNDARY — Dissolved into polygons & reset to Sector 9.');
      },
      overrideMove: (from, to) => {
        if (ridingTrolley) {
          if (trolleyState.phase === 'OFFSCREEN' || trolleyState.x <= -31.5) {
            ridingTrolley = false;
            dematFlash = 1.0;
            activeAudio?.playWarp();
            activeHud?.showToast('⚡ STREETCAR CROSSED BLOCK 32 — Returned to the midnight crosswalk.');
            return [BOUNDARY_RESPAWN_POS[0], BOUNDARY_RESPAWN_POS[1]];
          }
          const carriedX = from[0] + (trolleyState.x - prevTrolleyX) + (to[0] - from[0]);
          const localX = Math.max(-3.1, Math.min(3.5, carriedX - trolleyState.x));
          const localZ = Math.max(-0.8, Math.min(0.8, to[2] - TROLLEY_TRACK_Z));
          return [trolleyState.x + localX, TROLLEY_TRACK_Z + localZ];
        }
        return null;
      },
    }));

    const gpu = ctx.gpu;
    if (!gpu) {
      // Non-WebGPU fallback: minimalist midnight floor & label so the portal loop remains walkable
      ctx.scene.background = new THREE.Color('#070a14');
      const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: '#111827' }),
      );
      const label = createFloatingLabel({
        title: 'LONELY MIDNIGHT TOKYO',
        subtitle: 'This Weft WebGPU room needs WebGPU',
        accentColor: '#22d3ee',
      });
      label.sprite.position.set(0, 3, -6);
      ctx.scene.add(ground, label.sprite);
      ctx.onDispose(() => {
        ground.geometry.dispose();
        (ground.material as THREE.Material).dispose();
        label.dispose();
      });
      return;
    }

    const { midnightWeftRenderer } = await import('./weftRenderer');
    const weft = midnightWeftRenderer(gpu);

    const weftState: MidnightWeftState = {
      elapsed: 0,
      playerPos: [0, 0, 32],
      inSubway: false,
      trolleyX: trolleyState.x,
      trolleyVisible: false,
      trolleySolidOp: 1,
      trolleyWireOp: 0,
      subwayX: subwayState.x,
      subwayVisible: false,
      subwayDoorOpen: 0,
      rippleOrigin: [999, 999],
      rippleAge: 10,
      demat01: 0,
      dematFlash: 0,
      fogDensity: 0.0155 + perf.fogDensityBoost,
    };
    if (!weft.scene || ctx.mode === 'active') weft.scene = weftState;
    ctx.onDispose(() => {
      if (weft.scene === weftState) weft.scene = null;
    });

    const openCabinet = (cab: ArcadeCabinetSpec) => {
      activeAudio?.unlock();
      activeAudio?.playArcadeBleep(520);
      activeArcade?.open(cab.id, cab.title, cab.accent);
    };

    const handleAction = () => {
      activeAudio?.unlock();
      if (activeArcade?.isOpen()) return;
      const p = ctx.player?.position;
      if (!p) return;

      const cab = findNearestArcadeCabinet(p.x, p.y, p.z);
      if (cab) {
        openCabinet(cab);
        return;
      }
      if (ridingTrolley) {
        ridingTrolley = false;
        activeHud?.showToast('Stepped off the midnight streetcar.');
        return;
      }
      if (trolleyState.phase === 'BOARDING' && isNearTrolleyCabin(p.x, p.y, p.z)) {
        ridingTrolley = true;
        activeAudio?.playTrolleyBell();
        activeHud?.showToast('🚋 Boarded the midnight streetcar — gliding West.');
      }
    };

    ctx.onActivate(() => {
      weft.scene = weftState;
      activeAudio = createLofiAudio();
      activeArcade = createArcadeModal(freq => activeAudio?.playArcadeBleep(freq));
      activeHud = createMinimalLofiHud(() => {
        activeAudio?.unlock();
        if (activeAudio) activeHud?.setMuteState(activeAudio.toggleMute());
      });

      const onKeyDown = (e: KeyboardEvent) => {
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
        const k = e.key.toLowerCase();
        if (k === 'm' && !activeArcade?.isOpen()) {
          activeAudio?.unlock();
          if (activeAudio) activeHud?.setMuteState(activeAudio.toggleMute());
        } else if ((k === 'e' || k === 't') && !activeArcade?.isOpen()) {
          handleAction();
        }
      };
      const onPointerUnlock = () => activeAudio?.unlock();
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('pointerdown', onPointerUnlock, { passive: true });

      return () => {
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('pointerdown', onPointerUnlock);
        activeArcade?.dispose();
        activeArcade = null;
        activeAudio?.dispose();
        activeAudio = null;
        activeHud?.dispose();
        activeHud = null;
      };
    });

    ctx.onUpdate((dt, elapsed) => {
      const safeDt = Math.min(dt, 0.1);
      const playerPos = ctx.player ? ctx.player.position : null;

      weftState.elapsed = elapsed;

      // Step Tokyo Underground Subway Train & Street-Level Electro-Streetcar
      stepSubwayTrain(subwayState, safeDt);
      if (subwayState.arrivedEvent && playerPos && playerPos.y < 1.5) {
        activeAudio?.playSubwayChime();
      }
      weftState.subwayX = subwayState.x;
      weftState.subwayVisible = subwayState.phase !== 'TUNNEL_WAIT';
      weftState.subwayDoorOpen = subwayState.doorOpen;

      prevTrolleyX = trolleyState.x;
      stepTrolley(trolleyState, safeDt);
      const dissolve =
        trolleyState.phase === 'OFFSCREEN'
          ? { solidOpacity: 0, wireOpacity: 0, visible: false }
          : computeDissolveFactors(trolleyState.x);
      weftState.trolleyX = trolleyState.x;
      weftState.trolleyVisible = dissolve.visible;
      weftState.trolleySolidOp = dissolve.solidOpacity;
      weftState.trolleyWireOp = dissolve.wireOpacity;

      if (trolleyState.arrivedEvent && playerPos && playerPos.y > -1.0) {
        activeAudio?.playTrolleyBell();
      }
      if (trolleyState.departedEvent && playerPos && isNearTrolleyCabin(playerPos.x, playerPos.y, playerPos.z)) {
        ridingTrolley = true;
        activeAudio?.playTrolleyBell();
      }
      if (trolleyState.phase === 'OFFSCREEN') ridingTrolley = false;

      if (playerPos) {
        const inSubway = playerPos.y < MIDNIGHT_SUB_Y + 2.8;
        weftState.playerPos = [playerPos.x, playerPos.y, playerPos.z];
        weftState.inSubway = inSubway;
        activeAudio?.setMix(0.88, inSubway);

        // Footstep wet puddle splash ripple
        weftState.rippleAge = Math.min(10, weftState.rippleAge + safeDt);
        if (Math.abs(playerPos.y) < 0.4 && Math.hypot(playerPos.x - lastFootX, playerPos.z - lastFootZ) > 1.35) {
          lastFootX = playerPos.x;
          lastFootZ = playerPos.z;
          weftState.rippleOrigin = [playerPos.x, playerPos.z];
          weftState.rippleAge = 0;
        }

        // Block 32 polygon-glitch edge factor
        if (dematFlash > 0) dematFlash = Math.max(0, dematFlash - safeDt * 1.35);
        const bound = computePlayerBoundaryFactor(playerPos.x, playerPos.z);
        weftState.demat01 = bound.dematerialize01;
        weftState.dematFlash = dematFlash;
        activeHud?.setGlitchOverlay(bound.dematerialize01, dematFlash);
        activeHud?.setElevationAndTrains(playerPos.y, subwayState.phase, trolleyState.phase);

        if (activeArcade?.isOpen()) {
          activeHud?.setPrompt(null);
        } else {
          const cab = findNearestArcadeCabinet(playerPos.x, playerPos.y, playerPos.z);
          if (cab) {
            activeHud?.setPrompt(`🕹️ [E] PLAY ${cab.title} — ${cab.subtitle}`, () => openCabinet(cab));
          } else if (ridingTrolley) {
            activeHud?.setPrompt('🚋 RIDING STREETCAR WEST • [E] STEP OFF', handleAction);
          } else if (trolleyState.phase === 'BOARDING' && isNearTrolleyCabin(playerPos.x, playerPos.y, playerPos.z)) {
            activeHud?.setPrompt('🚋 [E] BOARD MIDNIGHT STREETCAR', handleAction);
          } else {
            activeHud?.setPrompt(null);
          }
        }
      }
    });

    ctx.onDispose(() => {
      activeArcade?.dispose();
      activeAudio?.dispose();
      activeHud?.dispose();
    });

    await weft.ready;
    ctx.addGpuLayer(weft.layer);
  },
});
