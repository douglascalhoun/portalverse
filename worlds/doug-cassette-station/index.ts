import * as THREE from 'three/webgpu';
import { defineRoom } from '@portalverse/core/portal/defineRoom';
import { seededRandom } from '@portalverse/core/rooms/kit';
import { createNeoTokyoAudio, createNeoTokyoHud, type NeoTokyoAudio, type NeoTokyoHud } from './audioHud';
import {
  BOUNDARY_RESPAWN_POS,
  TROLLEY_TRACK_Z,
  computePlayerBoundaryFactor,
  createStationCollider,
} from './terrain';
import {
  computeDissolveFactors,
  createTrolleyState,
  sampleWorldCycle,
  stepTrolley,
} from './worldState';
import { detectIPhoneMode } from './iphoneMode';
import {
  buildZenSanctuary,
  createZenEnvTexture,
  createZenMirrorGroundMaterial,
  createZenResourceBag,
  createZenSkyMaterial,
  disposeZenAssets,
  loadZenAssets,
  type ZenInteractable,
} from './zenSanctuary';

/**
 * SECTOR 9 ZEN SANCTUARY — MINIMALIST NEO-TOKYO × ASTEROID B-612 (`doug-cassette-station`)
 * A serene, ultra-performant (60 FPS on 8 GB MacBooks) architectural sanctuary featuring:
 * - 7 outrageous, innovative Blender 4.0 sculptural landmarks (Whispering Helix Pagoda,
 *   Fractured Gravity Levitating Monolith, B-612 Double-Torus Astrolabe Observatory,
 *   Folded-Origami Tea Pavilion, Floating Resonance Torii Gates, Hanging Cloud Bonsai
 *   Moon-Gates, and Faceted Solstice Prism Spires) rendered via GPU instancing (~55 draw calls!)
 * - 2-triangle mirror-water & wet basalt TSL promenade shader with soft raindrop ripples
 * - Luminous Asteroid B-612 Rose Shrine, Golden Desert Fox, orbiting Biplane & 3 calm residents
 * - Silent boardable Electro-Trolley & Block 32 polygon-glitch boundary dematerialization
 */
export default defineRoom('doug-cassette-station', {
  async mount(ctx) {
    const perf = detectIPhoneMode();
    const res = createZenResourceBag();
    const rand = seededRandom(2049612);

    const root = new THREE.Group();
    root.name = 'sector-9-zen-sanctuary';
    ctx.scene.add(root);

    // Compact & GPU-instance all 7 Zen sculptural Blender GLBs + Rose, Biplane, Trolley & Resident
    const zenAssets = await loadZenAssets();
    await ctx.breathe();

    // Lightweight 128x64 procedural warm-gold & mist-teal IBL for bronze & obsidian reflections
    const envTex = res.tex(createZenEnvTexture());
    ctx.scene.environment = envTex;

    const fogColorNight = new THREE.Color('#090d16');
    const fogColorDay = new THREE.Color('#1c1b22');
    const fogColorTmp = new THREE.Color();
    const fog = new THREE.FogExp2('#090d16', 0.0145 + perf.fogDensityBoost);
    ctx.scene.fog = fog;
    ctx.scene.background = fogColorNight;

    // Minimalist Zen 2-light rig: cool twilight hemisphere + warm bronze directional sun
    const hemi = new THREE.HemisphereLight('#9fb8d4', '#1d1614', 0.56);
    const keyLight = new THREE.DirectionalLight('#ffd6a5', 0.72);
    keyLight.position.set(16, 28, 12);
    root.add(hemi, keyLight);

    // Tranquil Starlight & Cloud Sky Dome
    const sky = createZenSkyMaterial();
    res.mat(sky.material);
    const skyDome = new THREE.Mesh(res.geo(new THREE.SphereGeometry(135, 20, 12)), sky.material);
    skyDome.name = 'zen-starlight-sky';
    skyDome.matrixAutoUpdate = false;
    skyDome.updateMatrix();
    root.add(skyDome);

    await ctx.breathe();

    // Ultra-fast 2-triangle Mirror-Water & Wet Basalt Zen Promenade
    const ground = createZenMirrorGroundMaterial();
    res.mat(ground.material);

    const sanctuary = await buildZenSanctuary(root, res, zenAssets, ground.material, perf.isIPhone);

    // Double-sided nested cyan + gold wireframe glitch shell for Block 32 polygon dematerialization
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
      color: '#f59e0b',
      wireframe: true,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }));
    const dematShell = new THREE.Group();
    const dematInner = new THREE.Mesh(res.geo(new THREE.IcosahedronGeometry(1.75, 1)), dematInnerMat);
    const dematOuter = new THREE.Mesh(res.geo(new THREE.OctahedronGeometry(2.4, 1)), dematOuterMat);
    dematShell.add(dematInner, dematOuter);
    dematShell.visible = false;
    root.add(dematShell);

    // Serene minimal rainfall (1 single InstancedMesh = 1 draw call!)
    const RAIN_COUNT = perf.isIPhone ? 120 : 220;
    const rainMat = res.mat(new THREE.MeshBasicMaterial({
      color: '#bae6fd',
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    }));
    const rainMesh = new THREE.InstancedMesh(
      res.geo(new THREE.BoxGeometry(0.012, 0.72, 0.012)),
      rainMat,
      RAIN_COUNT,
    );
    rainMesh.frustumCulled = false;
    const rainDrops = Array.from({ length: RAIN_COUNT }, () => ({
      x: (rand() - 0.5) * 44,
      y: rand() * 16,
      z: (rand() - 0.5) * 56,
      speed: 10.5 + rand() * 4.5,
    }));
    root.add(rainMesh);

    const trolleyState = createTrolleyState(9);
    let prevTrolleyX = trolleyState.x;
    let ridingTrolley = false;
    let seatedBench: ZenInteractable | null = null;
    let sitGrace = 0;
    let dematFlash = 0;

    let activeAudio: NeoTokyoAudio | null = null;
    let activeHud: NeoTokyoHud | null = null;
    let weatherOverride: 'auto' | 'static' | 'downpour' = 'auto';
    let timeOffsetSec = 0;
    let frameTick = 0;

    // Perfectly level Y = 0 Zen promenade & portal floor
    ctx.setTerrainHeight(() => 0);

    const isNearTrolleyCabin = (px: number, pz: number) =>
      Math.abs(px - trolleyState.x) < 4.2 && Math.abs(pz - TROLLEY_TRACK_Z) < 1.5;

    ctx.setCollider(createStationCollider(sanctuary.solids.boxes, sanctuary.solids.cylinders, {
      onBoundaryTeleport: () => {
        dematFlash = 1.0;
        ridingTrolley = false;
        seatedBench = null;
        activeAudio?.playDematerializeWarp();
        activeHud?.showToast('⬡ BLOCK 32 BOUNDARY — Dissolved to polygons & re-centered in the Zen Sanctuary.');
      },
      overrideMove: (from, to) => {
        const stepDist = Math.hypot(to[0] - from[0], to[2] - from[2]);
        if (seatedBench) {
          if (sitGrace <= 0 && stepDist > 0.14) {
            seatedBench = null;
            return null;
          }
          return [seatedBench.x, seatedBench.z];
        }
        if (ridingTrolley) {
          if (trolleyState.phase === 'OFFSCREEN' || trolleyState.x <= -31.5) {
            ridingTrolley = false;
            dematFlash = 1.0;
            activeAudio?.playDematerializeWarp();
            activeHud?.showToast('⚡ TROLLEY CROSSED BLOCK 32 — Dissolved into starlight polygons & returned to center.');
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

    const findNearestInteractable = (px: number, pz: number): ZenInteractable | null => {
      let best: ZenInteractable | null = null;
      let bestD = 3.8;
      for (const item of sanctuary.interactables) {
        const d = Math.hypot(px - item.x, pz - item.z);
        if (d < bestD) {
          bestD = d;
          best = item;
        }
      }
      return best;
    };

    const handleTalk = () => {
      activeAudio?.unlock();
      const p = ctx.player?.position;
      if (!p) return;
      const near = findNearestInteractable(p.x, p.z);
      if (near) {
        activeHud?.showToast(near.getLine());
        activeAudio?.playStarBells();
      } else {
        activeHud?.showToast('🌙 Walk up to the Origami Tea Pavilion, B-612 Rose, Golden Fox, or Meditation Benches.');
      }
    };

    const handleInteract = () => {
      activeAudio?.unlock();
      const p = ctx.player?.position;
      if (!p) return;

      if (seatedBench) {
        seatedBench = null;
        activeHud?.showToast('Stood up from the meditation bench.');
        return;
      }
      if (ridingTrolley) {
        ridingTrolley = false;
        activeHud?.showToast('Stepped off the Electro-Trolley.');
        return;
      }
      if (trolleyState.phase === 'BOARDING' && isNearTrolleyCabin(p.x, p.z)) {
        ridingTrolley = true;
        activeAudio?.playTrolleyBell();
        activeHud?.showToast('🚋 Boarded the silent Electro-Trolley — riding West toward Block 32!');
        return;
      }

      const near = findNearestInteractable(p.x, p.z);
      if (!near) {
        activeHud?.showToast('✨ Approach a meditation bench, the Origami Tea Pavilion, or the B-612 Rose to interact.');
        return;
      }
      if (near.isSitSpot) {
        seatedBench = near;
        sitGrace = 0.5;
        activeAudio?.playStarBells();
        activeHud?.showToast(near.getLine());
      } else if (near.id === 'origami-tea') {
        activeAudio?.playNoodleOrder();
        activeHud?.showToast(sanctuary.sipTea());
      } else if (near.id === 'golden-fox') {
        activeAudio?.playStarBells();
        activeHud?.showToast(sanctuary.tameFox());
      } else {
        activeAudio?.playStarBells();
        activeHud?.showToast(sanctuary.tendRose());
      }
    };

    ctx.onActivate(() => {
      activeAudio = createNeoTokyoAudio();
      activeHud = createNeoTokyoHud({
        iphoneMode: perf.isIPhone,
        touchControls: perf.enableTouchControls,
        onTalk: handleTalk,
        onToggleWeather: () => {
          activeAudio?.unlock();
          weatherOverride = weatherOverride === 'auto' ? 'static' : weatherOverride === 'static' ? 'downpour' : 'auto';
          const label = weatherOverride === 'static' ? '✨ Starlight' : weatherOverride === 'downpour' ? '🌧️ Rain' : '🌧️ Auto';
          activeHud?.showToast(
            weatherOverride === 'static'
              ? '✨ Rain cleared — starlight sky revealed.'
              : weatherOverride === 'downpour'
                ? '🌧️ Gentle rain resumed across the mirror sanctuary.'
                : '🌧️ Auto Zen weather cycle active.',
          );
          return label;
        },
        onShiftTime: () => {
          activeAudio?.unlock();
          timeOffsetSec += 40;
          const snap = sampleWorldCycle(timeOffsetSec);
          activeHud?.showToast(`🌙 Sky shifted to ${snap.period.replace('_', ' ')} (${snap.clockLabel})`);
          return `🕒 ${snap.clockLabel}`;
        },
      });

      const onKeyDown = (e: KeyboardEvent) => {
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
        const k = e.key.toLowerCase();
        if (k === 'f') handleTalk();
        else if (k === 't') handleInteract();
      };
      const onPointerUnlock = () => activeAudio?.unlock();
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('pointerdown', onPointerUnlock, { passive: true });

      return () => {
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('pointerdown', onPointerUnlock);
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

      // Throttle completely while sitting in the background room window (near-0% CPU/GPU!)
      sanctuary.setActiveMode(!isPreview);
      if (isPreview && frameTick % 4 !== 0) {
        rainMesh.visible = false;
        return;
      }

      const rawCycle = sampleWorldCycle(elapsed + timeOffsetSec);
      const cycle = weatherOverride === 'auto'
        ? rawCycle
        : weatherOverride === 'static'
          ? { ...rawCycle, weather: 'STATIC_BREAK' as const, rainIntensity: 0.04, staticReveal: 0.96 }
          : { ...rawCycle, weather: 'DOWNPOUR' as const, rainIntensity: 0.92, staticReveal: 0.3 };

      sky.uDaylight.value = cycle.daylight;
      sky.uRain.value = cycle.rainIntensity;
      sky.uStaticReveal.value = cycle.staticReveal;
      ground.uRain.value = cycle.rainIntensity;
      ground.uDaylight.value = cycle.daylight;

      fogColorTmp.copy(fogColorNight).lerp(fogColorDay, cycle.daylight * 0.65);
      fog.color.copy(fogColorTmp);
      fog.density = 0.0135 + perf.fogDensityBoost + cycle.rainIntensity * 0.0055;
      hemi.intensity = 0.48 + cycle.daylight * 0.25;
      keyLight.intensity = 0.62 + cycle.daylight * 0.32;
      activeAudio?.setRainLevel(cycle.rainIntensity * 0.65);

      // Step silent Electro-Trolley + polygon dissolve
      prevTrolleyX = trolleyState.x;
      if (sitGrace > 0) sitGrace = Math.max(0, sitGrace - safeDt);
      stepTrolley(trolleyState, isPreview ? Math.min(safeDt * 4, 0.1) : safeDt);
      sanctuary.trolleyGroup.position.set(trolleyState.x, 0, TROLLEY_TRACK_Z);
      sanctuary.applyTrolleyDissolve(
        trolleyState.phase === 'OFFSCREEN'
          ? { solidOpacity: 0, wireOpacity: 0, visible: false }
          : computeDissolveFactors(trolleyState.x),
      );
      if (trolleyState.phase !== 'OFFSCREEN') {
        ground.uVehiclePos.value.set(trolleyState.x, 0, TROLLEY_TRACK_Z);
      } else {
        ground.uVehiclePos.value.set(999, 0, 999);
      }
      if (trolleyState.departedEvent && playerPos && isNearTrolleyCabin(playerPos.x, playerPos.z)) {
        ridingTrolley = true;
        activeAudio?.playTrolleyBell();
      }
      if (trolleyState.phase === 'OFFSCREEN') ridingTrolley = false;

      // Update meditative architectural sculptures, biplane, fox, walker & starlight motes
      sanctuary.update(safeDt, elapsed, cycle, isPreview);

      // Calm minimal rainfall (hidden in preview mode, InstancedMesh.count skips inactive drops)
      rainMesh.visible = !isPreview && cycle.rainIntensity > 0.06;
      if (rainMesh.visible) {
        const activeDrops = Math.floor(RAIN_COUNT * cycle.rainIntensity);
        rainMesh.count = activeDrops;
        rainMat.opacity = 0.1 + cycle.rainIntensity * 0.22;
        for (let i = 0; i < activeDrops; i++) {
          const r = rainDrops[i];
          r.y -= r.speed * safeDt;
          if (r.y < 0.05) {
            r.y = 15.5 + rand() * 1.5;
            r.x = (rand() - 0.5) * 44;
          }
          dummy.position.set(r.x, r.y, r.z);
          dummy.rotation.set(0, 0, -0.06);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          rainMesh.setMatrixAt(i, dummy.matrix);
        }
        rainMesh.instanceMatrix.needsUpdate = true;
      }

      // Player footstep glow, Block 32 polygon glitch shell & minimalist HUD prompt
      if (playerPos) {
        ground.uPlayerPos.value.copy(playerPos);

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
        activeHud?.setDematerializeOverlay(effDemat, dematFlash);

        const near = findNearestInteractable(playerPos.x, playerPos.z);
        activeHud?.setNearbyInteractLabel(
          seatedBench
            ? `${seatedBench.name} • Move or [T] stand`
            : ridingTrolley
              ? 'Riding Electro-Trolley West • [T] step off'
              : trolleyState.phase === 'BOARDING' && isNearTrolleyCabin(playerPos.x, playerPos.z)
                ? 'Silent Electro-Trolley • [T] ride'
                : near
                  ? near.isSitSpot
                    ? `${near.name} • [T] sit`
                    : `${near.name} • [F] talk • [T] interact`
                  : null,
        );
        activeHud?.updateStatus(cycle, trolleyState, 0, 0);
      }
    });

    ctx.onDispose(() => {
      activeAudio?.dispose();
      activeHud?.dispose();
      disposeZenAssets(zenAssets);
      res.dispose();
      ctx.scene.environment = null;
      ctx.scene.fog = null;
      root.removeFromParent();
    });
  },
});
