import * as THREE from 'three/webgpu';
import { defineRoom } from '@portalverse/core/portal/defineRoom';
import { seededRandom } from '@portalverse/core/rooms/kit';
import { detectIPhoneMode } from './iphoneMode';
import { createArcadeModal, type ArcadeModalController } from './arcadeGames';
import { createLofiAudio, type LofiAudioController } from './lofiAudio';
import {
  MIDNIGHT_F2_Y,
  MIDNIGHT_F3_Y,
  MIDNIGHT_ROOF_Y,
  MIDNIGHT_SUB_Y,
  createSubwayState,
  midnightHeight,
  stepSubwayTrain,
  type ArcadeCabinetSpec,
} from './midnightLayout';
import {
  buildMidnightWorld,
  createMidnightResourceBag,
  disposeMidnightAssets,
  findNearestArcadeCabinet,
  loadMidnightAssets,
} from './midnightWorld';
import { createStaticSkyMaterial, createWetStreetMaterial } from './shaders';
import {
  BOUNDARY_RESPAWN_POS,
  TROLLEY_TRACK_Z,
  computePlayerBoundaryFactor,
  createStationCollider,
} from './terrain';
import { computeDissolveFactors, createTrolleyState, stepTrolley } from './worldState';

/** Tiny 128x64 procedural midnight indigo + warm amber neon IBL (zero PNG fetch, <32 KB VRAM). */
function createMidnightEnvTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 64);
    grad.addColorStop(0.0, '#070b18');
    grad.addColorStop(0.45, '#131d36');
    grad.addColorStop(0.65, '#3b1e2e');
    grad.addColorStop(1.0, '#090b12');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 64);
    // Warm sodium & cyan neon bounce spots
    ctx.fillStyle = 'rgba(251, 191, 36, 0.55)';
    ctx.fillRect(16, 26, 22, 10);
    ctx.fillStyle = 'rgba(34, 211, 238, 0.45)';
    ctx.fillRect(78, 22, 24, 12);
    ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
    ctx.fillRect(48, 30, 16, 8);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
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

  // Compact top-right Lo-Fi midnight status & mute pill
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

  // Bottom-center clickable contextual prompt (only shown next to an Arcade Cabinet or Boarding Streetcar)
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

  // Quiet ephemeral toast (for Block 32 polygon reset / streetcar boarding)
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

  // Subtle Block 32 polygon-glitch edge vignette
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
 * SECTOR 9 LONELY MIDNIGHT TOKYO (`doug-cassette-station`)
 * A serene, ultra-performant midnight rain & lo-fi exploration maze (60 FPS on 8 GB MacBooks):
 * - Zero NPCs, zero Easter eggs, minimalist clean geometry (~55–65 draw calls!)
 * - 4 interconnected walkable elevations: Tokyo Underground Subway (-4.2 m with moving 3-car Metro train,
 *   Yoru Bar, Cassette 88 Vinyl Shop & vending alcove) <-> Street Alleyways & Walk-Through Doorways (0 m,
 *   moving Electro-Streetcar) <-> 2F Sky-Overpass Loop (+4.4 m) <-> 3F Fire-Escape Catwalk Maze (+8.8 m)
 *   <-> 4F Lo-Fi Midnight Rooftop Bar (+13.2 m)
 * - 8 hidden midnight cats perched across alleys, subway gates, bars, catwalks & rooftop turntable
 * - 3 fully playable old retro CRT arcade cabinets (`NEON SNAKE '84`, `STATIC BREAKOUT`, `MIDNIGHT PONG`)
 * - 28 UV-mapped Tokyo lo-fi posters & spray-paint street graffiti murals sharing 1 single texture atlas
 * - Neon dead-channel static sky, steady midnight rain, Block 32 polygon-glitch reset & lo-fi audio
 */
export default defineRoom('doug-cassette-station', {
  async mount(ctx) {
    const perf = detectIPhoneMode();
    const res = createMidnightResourceBag();
    const rand = seededRandom(20490214);

    const root = new THREE.Group();
    root.name = 'sector-9-midnight-tokyo';
    ctx.scene.add(root);

    // Load & compact only 4 lightweight GLBs (skyline pagodas, prisms, torii gates & streetcar)
    const assets = await loadMidnightAssets();
    await ctx.breathe();

    // Lightweight 128x64 procedural midnight neon IBL
    const envTex = res.tex(createMidnightEnvTexture());
    ctx.scene.environment = envTex;

    const midnightFogColor = new THREE.Color('#070a14');
    const subwayFogColor = new THREE.Color('#0b101b');
    const fog = new THREE.FogExp2('#070a14', 0.0155 + perf.fogDensityBoost);
    ctx.scene.fog = fog;
    ctx.scene.background = midnightFogColor;

    // Clean 2-light global midnight rig (1-2 local PointLights are toggled by elevation in midnightWorld)
    const hemi = new THREE.HemisphereLight('#6f8bb8', '#151218', 0.44);
    const moonKey = new THREE.DirectionalLight('#9ec5ff', 0.48);
    moonKey.position.set(-14, 30, 10);
    root.add(hemi, moonKey);

    // Neon Dead-Channel Static Sky Dome (locked to lonely midnight rain mood!)
    const sky = createStaticSkyMaterial();
    res.mat(sky.material);
    sky.uDaylight.value = 0.08;
    sky.uRain.value = 0.86;
    sky.uStaticReveal.value = 0.64;
    const skyDome = new THREE.Mesh(res.geo(new THREE.SphereGeometry(138, 20, 12)), sky.material);
    skyDome.name = 'midnight-static-sky';
    skyDome.matrixAutoUpdate = false;
    skyDome.updateMatrix();
    root.add(skyDome);

    await ctx.breathe();

    // Rain-slicked midnight Tokyo crosswalk & wet neon reflection street shader
    const street = createWetStreetMaterial();
    res.mat(street.material);
    street.uDaylight.value = 0.08;
    street.uRain.value = 0.9;

    const world = await buildMidnightWorld(root, res, assets, street.material, perf.isIPhone);

    // Double-sided wireframe polygon shell for Block 32 boundary dematerialization
    const dematInnerMat = res.mat(new THREE.MeshBasicMaterial({
      color: '#22d3ee',
      wireframe: true,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }));
    const dematOuterMat = res.mat(new THREE.MeshBasicMaterial({
      color: '#f43f5e',
      wireframe: true,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }));
    const dematShell = new THREE.Group();
    const dematInner = new THREE.Mesh(res.geo(new THREE.IcosahedronGeometry(1.75, 1)), dematInnerMat);
    const dematOuter = new THREE.Mesh(res.geo(new THREE.OctahedronGeometry(2.35, 1)), dematOuterMat);
    dematShell.add(dematInner, dematOuter);
    dematShell.visible = false;
    root.add(dematShell);

    // Steady midnight rainfall (1 single InstancedMesh, hidden underground & in preview mode!)
    const RAIN_COUNT = perf.isIPhone ? 120 : 260;
    const rainMat = res.mat(new THREE.MeshBasicMaterial({
      color: '#93c5fd',
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    }));
    const rainMesh = new THREE.InstancedMesh(
      res.geo(new THREE.BoxGeometry(0.012, 0.78, 0.012)),
      rainMat,
      RAIN_COUNT,
    );
    rainMesh.frustumCulled = false;
    const rainDrops = Array.from({ length: RAIN_COUNT }, () => ({
      x: (rand() - 0.5) * 46,
      y: rand() * 20,
      z: (rand() - 0.5) * 58,
      speed: 12.0 + rand() * 5.0,
    }));
    root.add(rainMesh);

    const trolleyState = createTrolleyState(6.0);
    const subwayState = createSubwayState(2.5);
    let prevTrolleyX = trolleyState.x;
    let ridingTrolley = false;
    let dematFlash = 0;
    let frameTick = 0;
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

    ctx.setCollider(createStationCollider(world.solids.boxes, world.solids.cylinders, {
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
      activeAudio = createLofiAudio();
      activeArcade = createArcadeModal(freq => activeAudio?.playArcadeBleep(freq));
      activeHud = createMinimalLofiHud(() => {
        activeAudio?.unlock();
        if (activeAudio) {
          const isMuted = activeAudio.toggleMute();
          activeHud?.setMuteState(isMuted);
        }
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

    const dummy = new THREE.Object3D();

    ctx.onUpdate((dt, elapsed) => {
      const safeDt = Math.min(dt, 0.1);
      const playerPos = ctx.player ? ctx.player.position : null;
      const isPreview = !playerPos;
      frameTick++;

      // Throttle 4x while sitting in the background room window (near-0% GPU/CPU!)
      if (isPreview && frameTick % 4 !== 0) {
        rainMesh.visible = false;
        return;
      }

      const simDt = isPreview ? Math.min(safeDt * 4, 0.1) : safeDt;

      // Step Tokyo Underground Subway Train (East -> West along Z = -18.2, Y = -4.2)
      stepSubwayTrain(subwayState, simDt);
      if (subwayState.arrivedEvent && playerPos && playerPos.y < 1.5) {
        activeAudio?.playSubwayChime();
      }

      // Step Street-Level Electro-Streetcar (East -> West along Z = -3.2, Y = 0)
      prevTrolleyX = trolleyState.x;
      stepTrolley(trolleyState, simDt);
      world.trolleyGroup.position.set(trolleyState.x, 0, TROLLEY_TRACK_Z);
      world.applyTrolleyDissolve(
        trolleyState.phase === 'OFFSCREEN'
          ? { solidOpacity: 0, wireOpacity: 0, visible: false }
          : computeDissolveFactors(trolleyState.x),
      );
      if (trolleyState.phase !== 'OFFSCREEN') {
        street.uVehiclePos.value.set(trolleyState.x, 0, TROLLEY_TRACK_Z);
      } else {
        street.uVehiclePos.value.set(999, 0, 999);
      }
      if (trolleyState.arrivedEvent && playerPos && playerPos.y > -1.0) {
        activeAudio?.playTrolleyBell();
      }
      if (trolleyState.departedEvent && playerPos && isNearTrolleyCabin(playerPos.x, playerPos.y, playerPos.z)) {
        ridingTrolley = true;
        activeAudio?.playTrolleyBell();
      }
      if (trolleyState.phase === 'OFFSCREEN') ridingTrolley = false;

      // Update elevation-gated PointLights, Subway train, vinyl turntable, 8 hidden cats & CRT flicker
      const pY = playerPos ? playerPos.y : 0;
      const inSubway = pY < MIDNIGHT_SUB_Y + 2.8;
      world.setLightingElevation(pY, isPreview);
      world.update(simDt, elapsed, subwayState, isPreview);

      // Subtle atmospheric shift underground vs open rain alleys
      fog.color.copy(inSubway ? subwayFogColor : midnightFogColor);
      fog.density = (inSubway ? 0.011 : 0.0155) + perf.fogDensityBoost;
      activeAudio?.setMix(0.88, inSubway);

      // Steady midnight rain (hidden when underground or in preview mode!)
      rainMesh.visible = !isPreview && !inSubway;
      if (rainMesh.visible) {
        rainMesh.count = RAIN_COUNT;
        const rainTopY = Math.max(18.5, pY + 12);
        const rainFloorY = Math.max(0.05, pY - 6);
        for (let i = 0; i < RAIN_COUNT; i++) {
          const r = rainDrops[i];
          r.y -= r.speed * safeDt;
          if (r.y < rainFloorY) {
            r.y = rainTopY + rand() * 2.0;
            r.x = (playerPos ? playerPos.x : 0) + (rand() - 0.5) * 38;
            r.z = (playerPos ? playerPos.z : 0) + (rand() - 0.5) * 44;
          }
          dummy.position.set(r.x, r.y, r.z);
          dummy.rotation.set(0, 0, -0.05);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          rainMesh.setMatrixAt(i, dummy.matrix);
        }
        rainMesh.instanceMatrix.needsUpdate = true;
      }

      // Footstep puddle ripples, Block 32 polygon-glitch reset & minimal contextual HUD
      if (playerPos) {
        street.uPlayerPos.value.copy(playerPos);
        street.uRippleAge.value = Math.min(10, street.uRippleAge.value + safeDt);
        if (Math.abs(playerPos.y) < 0.4 && Math.hypot(playerPos.x - lastFootX, playerPos.z - lastFootZ) > 1.35) {
          lastFootX = playerPos.x;
          lastFootZ = playerPos.z;
          street.uRippleOrigin.value.set(playerPos.x, playerPos.z);
          street.uRippleAge.value = 0;
        }

        if (dematFlash > 0) dematFlash = Math.max(0, dematFlash - safeDt * 1.35);
        const bound = computePlayerBoundaryFactor(playerPos.x, playerPos.z);
        const effDemat = Math.max(bound.dematerialize01, dematFlash);
        const shellOp = Math.min(0.9, effDemat * 0.85);
        dematShell.visible = shellOp > 0.03;
        if (dematShell.visible) {
          const j = Math.sin(elapsed * 42) * 0.07 * effDemat;
          dematShell.position.set(playerPos.x + j, playerPos.y + 1.25, playerPos.z - j);
          dematInner.rotation.set(elapsed * 1.6, elapsed * 2.2, 0);
          dematOuter.rotation.set(-elapsed * 1.1, -elapsed * 1.7, 0);
          dematInnerMat.opacity = shellOp;
          dematOuterMat.opacity = shellOp * 0.7;
        }
        activeHud?.setGlitchOverlay(effDemat, dematFlash);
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
      disposeMidnightAssets(assets);
      res.dispose();
      ctx.scene.environment = null;
      ctx.scene.fog = null;
      root.removeFromParent();
    });
  },
});
