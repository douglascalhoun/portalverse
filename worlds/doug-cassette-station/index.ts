import * as THREE from 'three/webgpu';
import { defineRoom } from '@portalverse/core/portal/defineRoom';
import { seededRandom } from '@portalverse/core/rooms/kit';
import {
  createHoloKoiMaterial,
  createStaticSkyMaterial,
  createWetStreetMaterial,
} from './shaders';
import {
  buildNeoTokyoCorner,
  createNeonRainEnvTexture,
  createResourceBag,
  disposeBlenderAssets,
  loadBlenderAssets,
} from './city';
import { buildStreetLife, type TalkableNpc } from './characters';
import { createNeoTokyoAudio, createNeoTokyoHud, type NeoTokyoAudio, type NeoTokyoHud } from './audioHud';
import {
  ANALOG_SHOP_POS,
  CONBINI_POS,
  EASTER_EGGS,
  FLOOR_2_Y,
  FLOOR_3_Y,
  NOODLE_BAR_POS,
  SPIRE_CENTER,
  SPIRE_FLOORS,
  TROLLEY_TRACK_Z,
  computePlayerBoundaryFactor,
  createStationCollider,
  stationHeight,
} from './terrain';
import {
  computeDissolveFactors,
  createTrolleyState,
  getShopSchedule,
  sampleWorldCycle,
  stepTrolley,
  trolleyStatusLabel,
  type ShopId,
} from './worldState';
import { detectIPhoneMode } from './iphoneMode';
import { buildInteriorsAndLivingCity } from './interiors';
import { buildOuterCityAndStaticSpire } from './skySpire';
import type { NarrativeProgress } from './simsEngine';

/**
 * SECTOR 9 RAIN CORNER — NEO-TOKYO (`doug-cassette-station`)
 * A dense, living Blade Runner / Neo-Tokyo single street corner under a dead-channel
 * static sky peeking through low drifting rain clouds:
 * - Full day/night cycle & dynamic rain (downpours, drizzle, and eerie static-sky breaks)
 * - White Dragon open-air noodle counter with outdoor stools, steaming bowls & Chef Kenta
 * - 3 additional scheduled shops (Kuro Cyber-Optics, Analog Ghost CRTs, Gekko 24H Conbini)
 * - Articulated future-punks & bio-engineered animal-hybrid humans (kitsune, neko, okami, usagi)
 *   walking, riding neo-futuristic scooters, opening neon umbrellas, chatting via live NPC
 *   dialogue, and dissolving into transparent glowing polygon meshes at the edge of the street
 * - Rare Electro-Punk Trolley rolling down sunken rails to stop, spark, and pick up passengers
 * - 5 hidden Blade Runner / Neo-Tokyo easter eggs & interconnected storylines
 */
export default defineRoom('doug-cassette-station', {
  async mount(ctx) {
    const root = new THREE.Group();
    root.name = 'neo-tokyo-corner-root';
    ctx.scene.add(root);

    const fogColorNight = new THREE.Color('#131126');
    const fogColorDay = new THREE.Color('#3b2d3c');
    const fogColorTmp = new THREE.Color('#131126');
    ctx.scene.background = new THREE.Color('#101122');
    const fog = new THREE.FogExp2('#131126', 0.015);
    ctx.scene.fog = fog;
    ctx.setTerrainHeight(stationHeight);

    const res = createResourceBag();
    const rand = seededRandom(204909);
    const perf = detectIPhoneMode();

    // Neon-Rain IBL Environment Map (half-res on iPhone Safari to save 75% VRAM!)
    const envTex = res.tex(createNeonRainEnvTexture(perf));
    ctx.scene.environment = envTex;

    // Load all 5 Blender 5.3 sculpted PBR hero GLB assets in parallel
    const blenderAssets = await loadBlenderAssets();
    await ctx.breathe();

    // Dynamic lighting modulated by the day/night & rain cycle
    const hemi = new THREE.HemisphereLight('#8bc5ff', '#3a1d35', 1.35);
    const keyLight = new THREE.DirectionalLight('#a8d4ff', 1.25);
    keyLight.position.set(-22, 36, -24);
    const neonBounce = new THREE.DirectionalLight('#ff8da8', 1.0);
    neonBounce.position.set(18, 14, 16);
    root.add(hemi, keyLight, neonBounce);

    // Fog-exempt Dead-Channel Static Sky Dome behind wispy rain clouds
    const sky = createStaticSkyMaterial();
    res.mat(sky.material);
    const [skyW, skyH] = perf.skySegments;
    const skyDome = new THREE.Mesh(res.geo(new THREE.SphereGeometry(142, skyW, skyH)), sky.material);
    skyDome.name = 'static-sky-dome';
    root.add(skyDome);

    await ctx.breathe();

    // Wet Neo-Tokyo asphalt, crosswalks, neon puddles, and raindrop rings
    const street = createWetStreetMaterial();
    res.mat(street.material);

    const city = await buildNeoTokyoCorner(root, res, blenderAssets, street.material, perf);
    const interiors = buildInteriorsAndLivingCity(root, res, city.solids, perf);
    await ctx.breathe();
    const skySpire = buildOuterCityAndStaticSpire(root, res, blenderAssets, city.solids, perf);

    // 3D Wireframe Polygon Cage that materializes around the player near the Block 32 simulation boundary!
    const playerDematMat = res.mat(new THREE.MeshBasicMaterial({
      color: '#22d3ee',
      wireframe: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }));
    const playerDematShell = new THREE.Mesh(res.geo(new THREE.IcosahedronGeometry(1.55, 2)), playerDematMat);
    playerDematShell.visible = false;
    root.add(playerDematShell);

    let dematFlash = 0;
    const narrative: NarrativeProgress = {
      orderedNoodles: false,
      visitedLoft: false,
      pulsedRooftopSignal: false,
      teleportedFromBoundary: false,
      secretsFound: 0,
    };

    ctx.setCollider(createStationCollider(city.solids.boxes, city.solids.cylinders, {
      onBoundaryTeleport: () => {
        dematFlash = 1.0;
        narrative.teleportedFromBoundary = true;
        activeAudio?.playDematerializeWarp();
        activeHud?.showToast('⬡ BLOCK 32 BOUNDARY — Dematerialized into polygons & re-constructed at Sector 9!');
      },
    }));

    await ctx.breathe();

    // Living street population: shopkeepers, diners, commuters, future-punks, bio-hybrids & scooters
    const streetLife = buildStreetLife(root, res, blenderAssets, perf);
    const allNpcs: TalkableNpc[] = [...streetLife.npcs, ...skySpire.npcs];

    // Floating Holographic Koi drifting high between the Neo-Tokyo corner towers (3 on iPhone, 7 on Desktop)
    const koiBodyGeo = res.geo(new THREE.SphereGeometry(0.24, perf.isIPhone ? 7 : 10, perf.isIPhone ? 6 : 8));
    koiBodyGeo.scale(0.65, 0.85, 2.3);
    const koiTailGeo = res.geo(new THREE.ConeGeometry(0.32, 0.62, 5));
    koiTailGeo.rotateX(Math.PI / 2);
    koiTailGeo.scale(0.22, 1.1, 1);
    koiTailGeo.translate(0, 0, -0.68);
    const koiCols = ['#22d3ee', '#fb7185', '#fde047', '#5eead4', '#f472b6'];
    const kois = Array.from({ length: perf.koiCount }, (_, i) => {
      const m = res.mat(createHoloKoiMaterial(koiCols[i % koiCols.length], i * 1.15));
      const g = new THREE.Group();
      g.add(new THREE.Mesh(koiBodyGeo, m), new THREE.Mesh(koiTailGeo, m));
      g.scale.setScalar(0.95 + rand() * 0.65);
      root.add(g);
      return {
        group: g,
        cx: (rand() - 0.5) * 6,
        cz: -14 + i * 4.6,
        y: 6.2 + rand() * 5.2,
        rx: 4.5 + rand() * 4.5,
        rz: 5.5 + rand() * 5.5,
        speed: 0.2 + rand() * 0.16,
        phase: rand() * Math.PI * 2,
        dir: i % 2 === 0 ? 1 : -1,
      };
    });

    // Dynamic Falling Rain Streaks (520 on iPhone Safari vs 1,800 on Desktop)
    const RAIN_COUNT = perf.rainCount;
    const rainGeo = res.geo(new THREE.CylinderGeometry(0.008, 0.008, 0.72, 4));
    const rainMat = res.mat(new THREE.MeshBasicMaterial({
      color: '#bae6fd',
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }));
    const rainMesh = new THREE.InstancedMesh(rainGeo, rainMat, RAIN_COUNT);
    rainMesh.frustumCulled = false;
    const rainDrops = Array.from({ length: RAIN_COUNT }, () => ({
      x: (rand() - 0.5) * 42,
      y: rand() * 16,
      z: (rand() - 0.5) * 66,
      speed: 9.0 + rand() * 3.8,
    }));
    root.add(rainMesh);

    // Runtime simulation state (strictly instance-local!)
    const trolleyState = createTrolleyState(14);
    const foundEggs = new Set<string>();
    const npcLineIndex = new Map<string, number>();
    let activeNpc: TalkableNpc | null = null;
    let activeAudio: NeoTokyoAudio | null = null;
    let activeHud: NeoTokyoHud | null = null;

    let crtChannel = 1;
    let crtCooldown = 0;
    let vendingCooldown = 0;
    let vendingGlowTimer = 0;
    let noodleCooldown = 0;
    let prevStepX = 0;
    let prevStepZ = 0;
    let stepAccum = 0;
    let lastBusSignText = '';
    let lastElapsed = 0;
    let timeOffsetSec = 0;
    let weatherOverride: 'auto' | 'downpour' | 'static' = 'auto';
    let ecoSaver = false;
    let rainFrameTick = 0;
    let fpsAccum = 0;
    let fpsFrames = 0;
    let liveFps = 0;
    const dummy = new THREE.Object3D();

    const triggerTalkOrInteract = () => {
      activeAudio?.unlock();
      if (activeNpc) {
        const cur = npcLineIndex.get(activeNpc.id) ?? 0;
        npcLineIndex.set(activeNpc.id, (cur + 1) % activeNpc.lines.length);
        activeAudio?.playDialogueBlip();
        return;
      }
      const playerPos = ctx.player?.position;
      if (!playerPos) return;
      // 7th-Floor Cloud Nine Summit Rooftop Fire-Pit -> Ultra-Chill Vibe!
      if (playerPos.y > SPIRE_FLOORS[6] - 1.5 && Math.hypot(playerPos.x - SPIRE_CENTER.x, playerPos.z - SPIRE_CENTER.z) < 6.5) {
        skySpire.triggerRooftopChill();
        activeAudio?.playEasterEggChime();
        activeHud?.showToast('☁️ CLOUD NINE ROOFTOP — Warm embers drift toward the static sky. Stay awhile.');
        return;
      }
      // 1st-Floor Lucky Static Casino -> Spin Neon Slots & Jackpot Wheel!
      if (playerPos.y < 2.5 && Math.hypot(playerPos.x - SPIRE_CENTER.x, playerPos.z - SPIRE_CENTER.z) < 5.5) {
        const msg = skySpire.triggerCasinoSpin();
        activeAudio?.playVendingJingle();
        activeHud?.showToast(msg);
        return;
      }
      // 3rd-Floor Rooftop Pirate Broadcast Console -> Pulse the Static Sky!
      if (playerPos.y > FLOOR_3_Y - 1.2 && Math.hypot(playerPos.x - -10.2, playerPos.z - -12.8) < 3.6) {
        interiors.triggerSignalPulse();
        narrative.pulsedRooftopSignal = true;
        activeAudio?.playSignalPulse();
        activeHud?.showToast('📡 PIRATE TX 88.4 MHz — Sky signal pulsed! Rain parts across Sector 9!');
        return;
      }
      // 2nd-Floor Deckard's Rain Loft Esper Photo Terminal
      if (playerPos.y > FLOOR_2_Y - 1.0 && playerPos.y < FLOOR_3_Y - 1.0 && Math.hypot(playerPos.x - -10.2, playerPos.z - -13.9) < 3.4) {
        activeAudio?.playCrtClick();
        activeHud?.showToast('🔍 ESPER SCAN: "Enhance 224 to 176... Polygon seam confirmed at Block 32."');
        return;
      }
      if (playerPos.y < 2.2 && Math.hypot(playerPos.x - (NOODLE_BAR_POS.x + 2.6), playerPos.z - NOODLE_BAR_POS.z) < 3.6) {
        city.playerNoodleBowl.visible = true;
        narrative.orderedNoodles = true;
        activeAudio?.playNoodleOrder();
        activeHud?.showToast('Chef Kenta slides a steaming bowl of White Dragon miso onto the counter!');
      } else if (playerPos.y < 2.2 && Math.hypot(playerPos.x - ANALOG_SHOP_POS.x, playerPos.z - ANALOG_SHOP_POS.z) < 4.2) {
        crtChannel = (crtChannel + 1) % city.crtTextures.length;
        const m = city.mainCrtScreen.material as THREE.MeshBasicMaterial;
        m.map = city.crtTextures[crtChannel];
        m.needsUpdate = true;
        activeAudio?.playCrtClick();
        activeHud?.showToast(`Analog Ghost CRT tuned to Channel ${crtChannel + 1}`);
      } else if (playerPos.y < 2.2 && Math.hypot(playerPos.x - CONBINI_POS.x, playerPos.z - CONBINI_POS.z) < 4.2) {
        vendingGlowTimer = 4.4;
        activeAudio?.playVendingJingle();
        activeHud?.showToast('Gekko 24H dispenses a glowing holographic drink!');
      }
    };

    const redrawBusSign = (label: string, clockLabel: string, weather: string) => {
      const key = `${label}|${clockLabel}|${weather}`;
      if (key === lastBusSignText) return;
      lastBusSignText = key;
      const c2d = city.busSignCanvas.getContext('2d');
      if (!c2d) return;
      c2d.fillStyle = '#070d1c';
      c2d.fillRect(0, 0, 512, 192);
      c2d.strokeStyle = '#22d3ee';
      c2d.lineWidth = 6;
      c2d.strokeRect(6, 6, 500, 180);
      c2d.fillStyle = '#5eead4';
      c2d.font = 'bold 26px monospace';
      c2d.fillText('LINE 09 • ELECTRO-TROLLEY', 24, 46);
      c2d.fillStyle = label === 'BOARDING NOW' ? '#fb7185' : '#fde047';
      c2d.font = 'bold 42px monospace';
      c2d.fillText(label, 24, 108);
      c2d.fillStyle = '#94a3b8';
      c2d.font = '20px monospace';
      c2d.fillText(`${clockLabel}  •  ${weather}  •  STOP: SECTOR 09`, 24, 158);
      city.busSignTex.needsUpdate = true;
    };

    // Active-only audio, sleek Neo-Tokyo HUD, iPhone controls & [F] NPC dialogue cycling
    ctx.onActivate(() => {
      activeAudio = createNeoTokyoAudio();
      activeHud = createNeoTokyoHud({
        iphoneMode: perf.isIPhone,
        touchControls: perf.enableTouchControls,
        onTalk: triggerTalkOrInteract,
        onToggleWeather: () => {
          activeAudio?.unlock();
          weatherOverride = weatherOverride === 'auto' ? 'static' : weatherOverride === 'static' ? 'downpour' : 'auto';
          const label = weatherOverride === 'static' ? '📺 Static' : weatherOverride === 'downpour' ? '🌧️ Rain' : '🌧️ Auto';
          activeHud?.showToast(
            weatherOverride === 'static'
              ? 'Rain clouds parted — look up at the dead-channel static sky!'
              : weatherOverride === 'downpour'
                ? 'Acid rain downpour locked on!'
                : 'Dynamic weather cycle resumed.',
          );
          return label;
        },
        onShiftTime: () => {
          activeAudio?.unlock();
          timeOffsetSec += 40;
          const preview = sampleWorldCycle(lastElapsed + timeOffsetSec);
          activeHud?.showToast(`Shifted Sector 9 clock to ${preview.period.replace('_', ' ')} (${preview.clockLabel})`);
          return preview.period === 'HAZY_DAY'
            ? '☀️ Day'
            : preview.period === 'MIDNIGHT'
              ? '🌙 Night'
              : preview.period === 'DUSK'
                ? '🌆 Dusk'
                : '🌅 Dawn';
        },
        onToggleEco: () => {
          activeAudio?.unlock();
          ecoSaver = !ecoSaver;
          activeHud?.showToast(
            ecoSaver
              ? 'iPhone Eco Saver ON — half rain particle load for max battery.'
              : 'iPhone 17e Balanced Mode restored.',
          );
          return ecoSaver;
        },
      });

      if (perf.isIPhone) {
        activeHud.showToast('⚡ iPhone Performant Mode active • Left stick: Move · Drag: Look · Tap right buttons');
      }

      const onKeyDown = (e: KeyboardEvent) => {
        if (e.code !== 'KeyT' || e.repeat) return;
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        triggerTalkOrInteract();
      };
      window.addEventListener('keydown', onKeyDown);

      return () => {
        window.removeEventListener('keydown', onKeyDown);
        activeAudio?.dispose();
        activeAudio = null;
        activeHud?.dispose();
        activeHud = null;
      };
    });

    const update = (dt: number, elapsed: number) => {
      const safeDt = Math.min(dt, 0.1);
      lastElapsed = elapsed;
      const playerPos = ctx.player?.position ?? null;

      if (perf.isIPhone && dt > 0 && dt < 0.5) {
        fpsAccum += dt;
        fpsFrames++;
        if (fpsAccum >= 0.75) {
          liveFps = Math.min(120, Math.round(fpsFrames / fpsAccum));
          fpsAccum = 0;
          fpsFrames = 0;
        }
      }

      // 1. Sample Day/Night Cycle & Dynamic Rain / Static Sky (with iPhone toggles & 3F Pirate Signal Pulse!)
      const rawCycle = sampleWorldCycle(elapsed + timeOffsetSec);
      const signalPulse = interiors.getSignalPulse01();
      const baseCycle = weatherOverride === 'auto'
        ? rawCycle
        : weatherOverride === 'static'
          ? { ...rawCycle, weather: 'STATIC_BREAK' as const, rainIntensity: 0.04, staticReveal: 0.96 }
          : { ...rawCycle, weather: 'DOWNPOUR' as const, rainIntensity: 0.96, staticReveal: 0.28 };
      const cycle = signalPulse > 0.05
        ? {
            ...baseCycle,
            weather: 'STATIC_BREAK' as const,
            rainIntensity: baseCycle.rainIntensity * (1 - signalPulse * 0.92),
            staticReveal: Math.min(1, baseCycle.staticReveal + signalPulse * 0.75),
          }
        : baseCycle;
      sky.uDaylight.value = cycle.daylight;
      sky.uRain.value = cycle.rainIntensity;
      sky.uStaticReveal.value = cycle.staticReveal;
      street.uRain.value = cycle.rainIntensity;
      street.uDaylight.value = cycle.daylight;

      fogColorTmp.copy(fogColorNight).lerp(fogColorDay, cycle.daylight * 0.85);
      fog.color.copy(fogColorTmp);
      fog.density = 0.0115 + perf.fogDensityBoost + cycle.rainIntensity * 0.0055;
      hemi.intensity = 0.88 + cycle.daylight * 0.72;
      keyLight.intensity = 0.75 + cycle.daylight * 0.85;
      activeAudio?.setRainLevel(cycle.rainIntensity);

      // Modulate shop neon sign brightness subtly by shop schedule
      const shopIds: ShopId[] = ['noodles', 'optics', 'analog', 'conbini'];
      for (const sid of shopIds) {
        const sched = getShopSchedule(sid, cycle.period);
        const lum = Math.min(1, 0.72 + sched.signIntensity * 0.24);
        city.shopSignMats[sid].color.setRGB(lum, lum, lum);
      }

      // 2. Step Rare Electro-Punk Trolley running PERPENDICULAR (East -> West along X) + Polygon Dissolve!
      stepTrolley(trolleyState, safeDt);
      city.trolley.group.position.set(trolleyState.x, 0, TROLLEY_TRACK_Z);
      if (city.trolley.doorLeft) city.trolley.doorLeft.position.x = -0.44 - trolleyState.doorOpen * 0.62;
      if (city.trolley.doorRight) city.trolley.doorRight.position.x = 0.44 + trolleyState.doorOpen * 0.62;
      const trolleyDissolve = trolleyState.phase === 'OFFSCREEN'
        ? { solidOpacity: 0, wireOpacity: 0, visible: false }
        : computeDissolveFactors(trolleyState.x);
      city.trolley.applyDissolve(trolleyDissolve);

      // Electric pantograph crackle sparks while trolley is moving!
      const sparkMat = city.trolley.sparkMesh.material as THREE.MeshBasicMaterial;
      const sparkFlash = trolleyState.speed > 0.5 && Math.sin(elapsed * 37.0) > 0.72;
      sparkMat.opacity = sparkFlash ? 0.92 : 0;
      city.trolley.sparkMesh.rotation.y = elapsed * 14;

      if (trolleyState.arrivedEvent) {
        activeAudio?.playTrolleyBell();
        activeHud?.showToast('Line 09 Electro-Punk Trolley boarding at the Sector 9 stop!');
      }
      redrawBusSign(trolleyStatusLabel(trolleyState), cycle.clockLabel, cycle.weather.replace('_', ' '));

      // 3. Street Life (Sims AI Residents, Shopkeepers, Commuters, Scooters) + Interiors + Static Spire 7 Biomes
      streetLife.update(safeDt, elapsed, cycle, trolleyState);
      interiors.update(safeDt, elapsed);
      skySpire.update(safeDt, elapsed);

      // 4. Falling Raindrops (scaled cleanly with rainIntensity & iPhone Eco Saver!)
      rainFrameTick++;
      const rainStride = ecoSaver ? 2 : 1;
      if (rainFrameTick % rainStride === 0) {
        const rainStepDt = safeDt * rainStride;
        const maxEcoDrops = ecoSaver ? Math.floor(RAIN_COUNT * 0.5) : RAIN_COUNT;
        const activeDrops = Math.floor(maxEcoDrops * cycle.rainIntensity);
        rainMat.opacity = 0.08 + cycle.rainIntensity * 0.24;
        for (let i = 0; i < RAIN_COUNT; i++) {
          const r = rainDrops[i];
          if (i < activeDrops) {
            r.y -= r.speed * rainStepDt;
            r.x += 1.3 * rainStepDt;
            if (r.y < 0.08) {
              r.y = 14.5 + rand() * 2.0;
              r.x = (rand() - 0.5) * 42;
            }
            dummy.position.set(r.x, r.y, r.z);
            dummy.rotation.set(0, 0, -0.12);
            dummy.scale.set(1, 1, 1);
          } else {
            dummy.position.set(0, -40, 0);
            dummy.scale.set(0, 0, 0);
          }
          dummy.updateMatrix();
          rainMesh.setMatrixAt(i, dummy.matrix);
        }
        rainMesh.instanceMatrix.needsUpdate = true;
      }

      // 5. Ambient Neo-Tokyo Details: Koi, Steam, Lanterns, Holo-Optics, Traffic Signals, Mochi-X
      for (const k of kois) {
        const a = elapsed * k.speed * k.dir + k.phase;
        const kx = k.cx + Math.cos(a) * k.rx;
        const kz = k.cz + Math.sin(a) * k.rz;
        const ky = k.y + Math.sin(a * 2.0) * 0.55;
        k.group.position.set(kx, ky, kz);
        k.group.rotation.y = Math.atan2(-Math.sin(a) * k.rx * k.dir, Math.cos(a) * k.rz * k.dir);
      }
      for (const sp of city.steamPuffs) {
        const cyc = (elapsed * sp.speed + sp.phase) % 1;
        sp.mesh.position.set(
          sp.baseX + Math.sin(elapsed * 1.9 + sp.phase) * 0.09,
          sp.baseY + cyc * 1.1,
          sp.baseZ + Math.cos(elapsed * 1.5 + sp.phase) * 0.09,
        );
        sp.mesh.scale.setScalar(0.5 + Math.sin(cyc * Math.PI) * 1.25);
      }
      city.holoOptics.forEach((eye, i) => {
        eye.rotation.y = -Math.PI / 2 + Math.sin(elapsed * 1.3 + i) * 0.45;
      });
      city.opticsDrone.position.y = 2.15 + Math.sin(elapsed * 2.4) * 0.22;
      city.opticsDrone.rotation.y = elapsed * 0.9;
      if (city.catMochiTail) {
        city.catMochiTail.rotation.y = 0.3 + Math.sin(elapsed * 2.6) * 0.22;
      }

      // Crosswalk traffic light alternating phase every 10s
      const greenPhase = Math.floor(elapsed / 10) % 2 === 0;
      for (const tl of city.trafficLights) {
        tl.green.emissiveIntensity = greenPhase ? 2.1 : 0.12;
        tl.red.emissiveIntensity = greenPhase ? 0.12 : 2.1;
      }

      // 6. Player-Reactive Puddles, Shops, Easter Eggs & NPC Dialogue!
      street.uRippleAge.value = Math.min(10, street.uRippleAge.value + safeDt);
      crtCooldown = Math.max(0, crtCooldown - safeDt);
      vendingCooldown = Math.max(0, vendingCooldown - safeDt);
      vendingGlowTimer = Math.max(0, vendingGlowTimer - safeDt);
      noodleCooldown = Math.max(0, noodleCooldown - safeDt);

      if (dematFlash > 0) dematFlash = Math.max(0, dematFlash - safeDt * 0.95);

      if (playerPos) {
        street.uPlayerPos.value.copy(playerPos);
        const moved = Math.hypot(playerPos.x - prevStepX, playerPos.z - prevStepZ);
        prevStepX = playerPos.x;
        prevStepZ = playerPos.z;
        if (playerPos.y < 0.28) {
          stepAccum += moved;
          if (stepAccum > 2.2) {
            stepAccum = 0;
            street.uRippleOrigin.value.set(playerPos.x, playerPos.z);
            street.uRippleAge.value = 0;
            activeAudio?.playPuddleStep();
          }
        }

        // Track narrative discovery when player climbs up to Deckard's 2F Rain Loft!
        if (!narrative.visitedLoft && playerPos.y > FLOOR_2_Y - 0.6 && playerPos.x < -5.8 && playerPos.z < -7.2) {
          narrative.visitedLoft = true;
          activeHud?.showToast('Entered Deckard\'s 2nd-Floor Rain Loft — inspect the Esper Terminal or climb to 3F Roof!');
        }

        // Block 32 Boundary Polygon Dematerialization Visuals around the player!
        const boundary = computePlayerBoundaryFactor(playerPos.x, playerPos.z);
        const shellOp = Math.max(boundary.dematerialize01 * 0.88, dematFlash * 0.85);
        playerDematShell.visible = shellOp > 0.03;
        if (playerDematShell.visible) {
          playerDematShell.position.set(playerPos.x, playerPos.y + 1.25, playerPos.z);
          playerDematShell.rotation.set(elapsed * 1.4, elapsed * 2.1, 0);
          playerDematMat.opacity = shellOp;
        }
        activeHud?.setDematerializeOverlay(boundary.dematerialize01, dematFlash);

        // Order steaming noodles at White Dragon counter!
        if (noodleCooldown <= 0 && playerPos.y < 2.0 && Math.hypot(playerPos.x - (NOODLE_BAR_POS.x + 2.6), playerPos.z - NOODLE_BAR_POS.z) < 2.2) {
          noodleCooldown = 10;
          if (!city.playerNoodleBowl.visible) {
            city.playerNoodleBowl.visible = true;
            narrative.orderedNoodles = true;
            activeAudio?.playNoodleOrder();
            activeHud?.showToast('Chef Kenta slides a steaming bowl of White Dragon miso onto the counter!');
          }
        }

        // Cycle CRT monitor channel inside/outside Analog Ghost!
        if (crtCooldown <= 0 && playerPos.y < 2.0 && Math.hypot(playerPos.x - ANALOG_SHOP_POS.x, playerPos.z - ANALOG_SHOP_POS.z) < 3.2) {
          crtCooldown = 3.5;
          crtChannel = (crtChannel + 1) % city.crtTextures.length;
          const m = city.mainCrtScreen.material as THREE.MeshBasicMaterial;
          m.map = city.crtTextures[crtChannel];
          m.needsUpdate = true;
          activeAudio?.playCrtClick();
        }

        // Dispense holographic drinks inside Gekko Mart 24H!
        if (vendingCooldown <= 0 && playerPos.y < 2.0 && Math.hypot(playerPos.x - (CONBINI_POS.x + 1.2), playerPos.z - CONBINI_POS.z) < 3.0) {
          vendingCooldown = 5.5;
          vendingGlowTimer = 4.4;
          activeAudio?.playVendingJingle();
        }

        // Discover all 7 Hidden Blade Runner / Neo-Tokyo Secrets (3D distance so 2F/3F secrets require climbing!)
        for (const egg of EASTER_EGGS) {
          if (!foundEggs.has(egg.id) && Math.hypot(playerPos.x - egg.x, playerPos.y - egg.y, playerPos.z - egg.z) < 2.1) {
            foundEggs.add(egg.id);
            narrative.secretsFound = foundEggs.size;
            activeAudio?.playEasterEggChime();
            activeHud?.showToast(`SECRET (${foundEggs.size}/${EASTER_EGGS.length}) ${egg.name}: ${egg.lore}`);
          }
        }

        // Find nearest talkable NPC in 3D across street + all 7 Static Spire biomes!
        let nearest: TalkableNpc | null = null;
        let bestDist = 3.2;
        for (const npc of allNpcs) {
          const p = npc.getPosition();
          const d = Math.hypot(playerPos.x - p.x, (playerPos.y - p.y) * 1.4, playerPos.z - p.z);
          if (d < bestDist) {
            bestDist = d;
            nearest = npc;
          }
        }
        activeNpc = nearest;
        if (nearest) {
          const idx = npcLineIndex.get(nearest.id) ?? 0;
          const lineText = nearest.getLine
            ? nearest.getLine(cycle, narrative, idx)
            : nearest.lines[idx];
          activeHud?.setDialogue(
            nearest,
            nearest.getRoutine(cycle, trolleyState),
            lineText,
            idx,
            nearest.lines.length,
          );
          activeHud?.setNearbyInteractLabel(`💬 ${nearest.name}`);
        } else {
          activeHud?.setDialogue(null, '', '', 0, 0);
          if (playerPos.y > SPIRE_FLOORS[6] - 1.5 && Math.hypot(playerPos.x - SPIRE_CENTER.x, playerPos.z - SPIRE_CENTER.z) < 6.5) {
            activeHud?.setNearbyInteractLabel('🔥 Chill Vibe');
          } else if (playerPos.y < 2.5 && Math.hypot(playerPos.x - SPIRE_CENTER.x, playerPos.z - SPIRE_CENTER.z) < 5.5) {
            activeHud?.setNearbyInteractLabel('🎰 Spin');
          } else if (playerPos.y > FLOOR_3_Y - 1.2 && Math.hypot(playerPos.x - -10.2, playerPos.z - -12.8) < 3.6) {
            activeHud?.setNearbyInteractLabel('📡 Pulse Sky');
          } else if (playerPos.y > FLOOR_2_Y - 1.0 && playerPos.y < FLOOR_3_Y - 1.0 && Math.hypot(playerPos.x - -10.2, playerPos.z - -13.9) < 3.4) {
            activeHud?.setNearbyInteractLabel('🔍 Scan Esper');
          } else if (playerPos.y < 2.2 && Math.hypot(playerPos.x - (NOODLE_BAR_POS.x + 2.6), playerPos.z - NOODLE_BAR_POS.z) < 3.6) {
            activeHud?.setNearbyInteractLabel('🍜 Order');
          } else if (playerPos.y < 2.2 && Math.hypot(playerPos.x - ANALOG_SHOP_POS.x, playerPos.z - ANALOG_SHOP_POS.z) < 4.2) {
            activeHud?.setNearbyInteractLabel('📺 Tune CRT');
          } else if (playerPos.y < 2.2 && Math.hypot(playerPos.x - CONBINI_POS.x, playerPos.z - CONBINI_POS.z) < 4.2) {
            activeHud?.setNearbyInteractLabel('🥤 Vend');
          } else {
            activeHud?.setNearbyInteractLabel(null);
          }
        }

        // Overheard Sims NPC-to-NPC live conversation snippet when standing within 7.5m!
        const chat = streetLife.getActiveChatter();
        if (chat && !nearest && Math.hypot(playerPos.x - chat.x, playerPos.y - chat.y, playerPos.z - chat.z) < 7.5) {
          activeHud?.setOverheardChatter(chat.line);
        } else {
          activeHud?.setOverheardChatter(null);
        }
      } else {
        street.uPlayerPos.value.set(0, -100, 0);
        playerDematShell.visible = false;
        activeNpc = null;
        activeHud?.setDialogue(null, '', '', 0, 0);
        activeHud?.setOverheardChatter(null);
        activeHud?.setDematerializeOverlay(0, 0);
        activeHud?.setNearbyInteractLabel(null);
      }

      // Spin vending drink holos & pulse easter egg halos
      city.vendingDrinkHolos.forEach((h, i) => {
        h.visible = vendingGlowTimer > 0;
        if (h.visible) {
          h.rotation.y = elapsed * 2.4 + i;
          h.position.y = 0.96 + Math.sin(elapsed * 3.5 + i) * 0.08;
        }
      });
      city.easterEggVisuals.forEach((ev, i) => {
        const discovered = foundEggs.has(ev.id);
        ev.halo.scale.setScalar(discovered ? 1.4 + Math.sin(elapsed * 3.2) * 0.14 : 0.95 + Math.sin(elapsed * 2.2 + i) * 0.08);
      });

      activeHud?.updateStatus(cycle, trolleyState, foundEggs.size, EASTER_EGGS.length, perf.isIPhone ? liveFps : undefined);
    };

    // Initial pose before first render
    update(0, 0);
    ctx.onUpdate(update);

    ctx.onDispose(() => {
      ctx.scene.environment = null;
      ctx.scene.remove(root);
      disposeBlenderAssets(blenderAssets);
      res.dispose();
    });
  },
});
