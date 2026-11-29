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
  BOUNDARY_RESPAWN_POS,
  CONBINI_POS,
  DESERT_WELL_POS,
  EASTER_EGGS,
  FLOOR_2_Y,
  FLOOR_3_Y,
  NOODLE_BAR_POS,
  ROSE_SHRINE_SKYBRIDGE_POS,
  ROSE_SHRINE_SUMMIT_POS,
  SIT_SPOTS,
  SPIRE_CENTER,
  SPIRE_FLOORS,
  STAR_POSTBOX_POS,
  SUB_CISTERN_POS,
  SUB_TURBINE_VALVE_POS,
  SYNTH_BUSKER_POS,
  TAKOYAKI_CART_POS,
  TROLLEY_TRACK_Z,
  computePlayerBoundaryFactor,
  createStationCollider,
  stationHeight,
  type SitSpot,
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
import { createCityPbrMaterials } from './pbrMaterials';
import { buildInteriorsAndLivingCity } from './interiors';
import { buildOuterCityAndStaticSpire } from './skySpire';
import { buildLittlePrinceAndTraffic } from './littlePrinceAndTraffic';
import { buildCityDetailsAndVignettes } from './cityDetails';
import { buildExpandedCityDistricts } from './cityDistricts';
import { buildUnderhiveAndCanopy } from './underhiveAndCanopy';
import type { NarrativeProgress } from './simsEngine';

/**
 * SECTOR 9 RAIN CORNER — NEO-TOKYO × ASTEROID B-612 (`doug-cassette-station`)
 * A dense, living Blade Runner / GTA-style miniature Neo-Tokyo city woven with poetic
 * inspirations from The Little Prince under a dead-channel static sky of 500 million stars:
 * - Full day/night cycle & dynamic rain (downpours, drizzle, and eerie static-sky star breaks)
 * - Offline-baked PBR concrete, riveted steel, cedar wood & living apartment window atlases
 * - White Dragon open-air noodle counter, 12 walk-in shops, 2F sky-bridges & 7-biome Static Spire
 * - Multi-layer street & aerial Cyber-Taxi Spinner traffic, scooters & boardable Electro-Punk Trolley
 * - The Little Prince landmarks: Glass Bell-Jar Rose Shrines, Golden Desert Fox (Renard-B612),
 *   Lamplighter K-612, floating Asteroid B-612 planetoid, Aviator's Biplane & Drawing #1/#2 art
 * - 11 hidden Blade Runner, Neo-Tokyo & Little Prince secrets & reactive Sims AI dialogue
 */
export default defineRoom('doug-cassette-station', {
  async mount(ctx) {
    const root = new THREE.Group();
    root.name = 'neo-tokyo-corner-root';
    ctx.scene.add(root);

    // Unlock Y < 0 so players can descend smoothly into Underhive Sub-Level 1 (-4.2 m) & Deep Sump (-8.4 m)!
    ctx.allowFalling({ respawnBelow: -24 });

    const fogColorNight = new THREE.Color('#05070c');
    const fogColorDay = new THREE.Color('#191413');
    const fogColorSub = new THREE.Color('#030508');
    const fogColorTmp = new THREE.Color('#05070c');
    ctx.scene.background = new THREE.Color('#05070c');
    const fog = new THREE.FogExp2('#05070c', 0.018);
    ctx.scene.fog = fog;
    const trolleyState = createTrolleyState(9);
    let prevTrolleyX = trolleyState.x;
    let ridingTrolley = false;
    let seatedInTrolley = false;
    let trolleySeatOffsetX = 0;
    let trolleySeatOffsetZ = 0.72;
    let boardedNoticeShown = false;
    let seatedSpot: SitSpot | null = null;
    let sitLockGrace = 0;

    // Terrain height includes the elevated 0.22m cabin deck inside the boardable Electro-Punk Trolley
    // (strictly guarded to street height fromY > -0.8 so underground tunnels beneath the tracks stay isolated!)
    ctx.setTerrainHeight((x, z, fromY) => {
      const base = stationHeight(x, z, fromY);
      if (
        (fromY === undefined || (fromY > -0.8 && fromY < 1.8)) &&
        trolleyState.phase !== 'OFFSCREEN' &&
        Math.abs(x - trolleyState.x) < 4.25 &&
        Math.abs(z - TROLLEY_TRACK_Z) < 1.2
      ) {
        return Math.max(base, 0.22);
      }
      return base;
    });

    const res = createResourceBag();
    const rand = seededRandom(204909);
    const perf = detectIPhoneMode();

    // Neon-Rain IBL Environment Map (half-res on iPhone Safari to save 75% VRAM!)
    const envTex = res.tex(createNeonRainEnvTexture(perf));
    ctx.scene.environment = envTex;

    // Offline-baked seamless PBR material pack (gritty weathered concrete, rust-iron, steel, wood & facade)
    const pbr = createCityPbrMaterials(res, perf);

    // Load all 8 sculpted Blender PBR hero GLB assets in parallel
    const blenderAssets = await loadBlenderAssets();
    await ctx.breathe();

    // Moody Blade Runner noir lighting (low ambient fill so sodium lamps & wet puddles carve sharp contrast!)
    const hemi = new THREE.HemisphereLight('#4b6c88', '#1c1412', 0.44);
    const keyLight = new THREE.DirectionalLight('#7ea2bd', 0.52);
    keyLight.position.set(-22, 36, -24);
    const neonBounce = new THREE.DirectionalLight('#d97736', 0.46);
    neonBounce.position.set(18, 14, 16);
    root.add(hemi, keyLight, neonBounce);

    // Fog-exempt Dead-Channel Static Sky Dome behind wispy rain clouds & 500M golden stars
    const sky = createStaticSkyMaterial();
    res.mat(sky.material);
    const [skyW, skyH] = perf.skySegments;
    const skyDome = new THREE.Mesh(res.geo(new THREE.SphereGeometry(142, skyW, skyH)), sky.material);
    skyDome.name = 'static-sky-dome';
    root.add(skyDome);

    await ctx.breathe();

    // Wet Neo-Tokyo asphalt, crosswalks, neon puddles, vehicle light pools & raindrop rings
    const street = createWetStreetMaterial();
    res.mat(street.material);

    const city = await buildNeoTokyoCorner(root, res, blenderAssets, street.material, perf, pbr);
    const interiors = await buildInteriorsAndLivingCity(root, res, city.solids, perf, pbr);
    await ctx.breathe();
    const skySpire = await buildOuterCityAndStaticSpire(root, res, blenderAssets, city.solids, perf, pbr);
    await ctx.breathe();
    const princeAndTraffic = await buildLittlePrinceAndTraffic(root, res, blenderAssets, pbr, city.solids, perf);
    await ctx.breathe();
    const cityDetails = await buildCityDetailsAndVignettes(root, res, blenderAssets, pbr, city.solids, perf);
    await ctx.breathe();
    const cityDistricts = await buildExpandedCityDistricts(root, res, blenderAssets, pbr, city.solids, perf);
    await ctx.breathe();
    const underhive = await buildUnderhiveAndCanopy(root, res, blenderAssets, pbr, city.solids, perf);

    // Double-Sided Nested 3D Wireframe Polygon Cage that glitches around the player at Block 32
    // (visible in BOTH first-person AND third-person!)
    const playerDematMat = res.mat(new THREE.MeshBasicMaterial({
      color: '#22d3ee',
      wireframe: true,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }));
    const playerDematOuterMat = res.mat(new THREE.MeshBasicMaterial({
      color: '#f59e0b',
      wireframe: true,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }));
    const playerDematShell = new THREE.Group();
    const dematInner = new THREE.Mesh(res.geo(new THREE.IcosahedronGeometry(1.75, 2)), playerDematMat);
    const dematOuter = new THREE.Mesh(res.geo(new THREE.OctahedronGeometry(2.45, 1)), playerDematOuterMat);
    playerDematShell.add(dematInner, dematOuter);
    playerDematShell.visible = false;
    root.add(playerDematShell);

    let dematFlash = 0;
    const narrative: NarrativeProgress = {
      orderedNoodles: false,
      visitedLoft: false,
      pulsedRooftopSignal: false,
      teleportedFromBoundary: false,
      tendedRose: false,
      foxTameStage: 0,
      secretsFound: 0,
    };

    ctx.setCollider(createStationCollider(city.solids.boxes, city.solids.cylinders, {
      onBoundaryTeleport: () => {
        dematFlash = 1.0;
        ridingTrolley = false;
        seatedInTrolley = false;
        seatedSpot = null;
        narrative.teleportedFromBoundary = true;
        activeAudio?.playDematerializeWarp();
        activeHud?.showToast('⬡ BLOCK 32 BOUNDARY — Dematerialized into polygons & re-constructed at Sector 9!');
      },
      overrideMove: (from, to, radius) => {
        const moveDist = Math.hypot(to[0] - from[0], to[2] - from[2]);

        // 1. Seated on any scenic balcony bench, noodle stool, or rooftop cushion
        if (seatedSpot) {
          if (sitLockGrace <= 0 && moveDist > 0.14) {
            seatedSpot = null;
            return null;
          }
          return [seatedSpot.x, seatedSpot.z];
        }

        // 2. Riding inside the moving Electro-Punk Trolley!
        if (ridingTrolley) {
          // Hit the western polygon boundary while riding -> ZAP back to Sector 9 crosswalk!
          if (trolleyState.phase === 'OFFSCREEN' || trolleyState.x <= -32.0) {
            ridingTrolley = false;
            seatedInTrolley = false;
            dematFlash = 1.0;
            narrative.teleportedFromBoundary = true;
            activeAudio?.playDematerializeWarp();
            activeHud?.showToast('⚡ TROLLEY CROSSED BLOCK 32 — Faded to polygons & zapped back to Sector 9!');
            return [BOUNDARY_RESPAWN_POS[0], BOUNDARY_RESPAWN_POS[1]];
          }
          if (seatedInTrolley) {
            if (sitLockGrace <= 0 && moveDist > 0.16 && trolleyState.phase === 'BOARDING') {
              seatedInTrolley = false;
            } else {
              return [trolleyState.x + trolleySeatOffsetX, TROLLEY_TRACK_Z + trolleySeatOffsetZ];
            }
          }
          // Carry standing passenger cleanly along with the moving streetcar inside its cabin walls!
          const stepX = to[0] - from[0];
          const stepZ = to[2] - from[2];
          const carriedX = from[0] + (trolleyState.x - prevTrolleyX) + stepX;
          const carriedZ = from[2] + stepZ;
          const localX = Math.max(-3.2, Math.min(3.85, carriedX - trolleyState.x));
          const localZ = Math.max(-0.86, Math.min(0.86, carriedZ - TROLLEY_TRACK_Z));
          return [trolleyState.x + localX, TROLLEY_TRACK_Z + localZ];
        }

        // 3. Boarding & exterior cabin collision while the Electro-Punk Trolley is stopped at Sector 9!
        if (trolleyState.phase === 'BOARDING' && to[1] < 2.6) {
          const lxFrom = from[0] - trolleyState.x;
          const lzFrom = from[2] - TROLLEY_TRACK_Z;
          const lxTo = to[0] - trolleyState.x;
          const lzTo = to[2] - TROLLEY_TRACK_Z;
          const insideFrom = Math.abs(lxFrom) < 4.15 && Math.abs(lzFrom) < 1.18;
          const inOpenDoorway = trolleyState.doorOpen > 0.35 && Math.abs(lxTo) < 1.08 && lzTo < -0.5;
          if (insideFrom && !inOpenDoorway) {
            // Keep passenger inside trolley walls unless exiting through the open North sliding doorway!
            const clampedX = Math.max(-3.2, Math.min(3.85, lxTo));
            const clampedZ = Math.max(-0.88, Math.min(0.88, lzTo));
            return [trolleyState.x + clampedX, TROLLEY_TRACK_Z + clampedZ];
          }
          // Prevent walking through solid South/East/West walls of the stopped trolley from outside
          if (!insideFrom && !inOpenDoorway && Math.abs(lxTo) < 4.35 + radius && Math.abs(lzTo) < 1.28 + radius) {
            if (Math.abs(lzFrom) >= 1.22) {
              return [to[0], TROLLEY_TRACK_Z + Math.sign(lzFrom) * (1.28 + radius)];
            }
            return [trolleyState.x + Math.sign(lxFrom || 1) * (4.35 + radius), to[2]];
          }
        }

        return null;
      },
    }));

    await ctx.breathe();

    // Living street population: shopkeepers, diners, commuters, future-punks, bio-hybrids, scooters & Little Prince cast
    const streetLife = buildStreetLife(root, res, blenderAssets, perf);
    const allNpcs: TalkableNpc[] = [...streetLife.npcs, ...skySpire.npcs, ...princeAndTraffic.npcs];

    const isNearRoseShrine = (px: number, py: number, pz: number): boolean =>
      Math.hypot(px - ROSE_SHRINE_SKYBRIDGE_POS.x, (py - ROSE_SHRINE_SKYBRIDGE_POS.y) * 1.4, pz - ROSE_SHRINE_SKYBRIDGE_POS.z) < 2.6 ||
      Math.hypot(px - ROSE_SHRINE_SUMMIT_POS.x, (py - ROSE_SHRINE_SUMMIT_POS.y) * 1.4, pz - ROSE_SHRINE_SUMMIT_POS.z) < 2.6;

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

    const findNearestSitSpot = (px: number, py: number, pz: number): SitSpot | null => {
      let best: SitSpot | null = null;
      let bestD = 2.4;
      for (const s of SIT_SPOTS) {
        const d = Math.hypot(px - s.x, (py - s.y) * 1.5, pz - s.z);
        if (d < bestD) {
          bestD = d;
          best = s;
        }
      }
      return best;
    };

    const isInsideTrolleyCabin = (px: number, py: number, pz: number): boolean =>
      trolleyState.phase !== 'OFFSCREEN' &&
      py < 1.8 &&
      Math.abs(px - trolleyState.x) < 4.15 &&
      Math.abs(pz - TROLLEY_TRACK_Z) < 1.18;

    const triggerTalkOrInteract = () => {
      activeAudio?.unlock();
      // Stand up if already seated!
      if (seatedSpot) {
        seatedSpot = null;
        activeHud?.showToast('Stood up.');
        return;
      }
      if (seatedInTrolley && trolleyState.phase === 'BOARDING') {
        seatedInTrolley = false;
        activeHud?.showToast('Stood up inside the Electro-Punk Trolley.');
        return;
      }
      if (activeNpc) {
        if (activeNpc.id === 'renard-b612') {
          const { stage } = princeAndTraffic.triggerFoxTame();
          narrative.foxTameStage = stage;
          npcLineIndex.set(activeNpc.id, stage);
          if (stage >= 2) {
            activeAudio?.playStarBells();
            activeHud?.showToast('🦊 RENARD-B612 TAMED! "What is essential is invisible to the eyes."');
          } else {
            activeAudio?.playFoxChime();
            activeHud?.showToast(`🦊 Renard-B612 edges a little closer... (${stage}/2)`);
          }
          return;
        }
        const cur = npcLineIndex.get(activeNpc.id) ?? 0;
        npcLineIndex.set(activeNpc.id, (cur + 1) % activeNpc.lines.length);
        activeAudio?.playDialogueBlip();
        return;
      }
      const playerPos = ctx.player?.position;
      if (!playerPos) return;
      // Tend the Rose of Asteroid B-612 under glass (2F Sky-Bridge or Cloud Nine 7F Summit)!
      if (isNearRoseShrine(playerPos.x, playerPos.y, playerPos.z)) {
        const msg = princeAndTraffic.triggerTendRose();
        narrative.tendedRose = true;
        activeAudio?.playStarBells();
        activeHud?.showToast(msg);
        return;
      }
      // Dial the B-612 Alley Payphone Booth!
      if (playerPos.y < 2.2 && Math.hypot(playerPos.x - -6.0, playerPos.z - 19.6) < 2.6) {
        activeAudio?.playStarBells();
        activeHud?.showToast('☎️ DIALED ASTEROID B-612 — 500 million tiny golden bells laugh softly through the rain static...');
        return;
      }
      // Draw starlight water from the Little Prince's Luminous Desert Well!
      if (playerPos.y < 2.2 && Math.hypot(playerPos.x - DESERT_WELL_POS.x, playerPos.z - DESERT_WELL_POS.z) < 2.6) {
        const msg = cityDetails.triggerDrawWellWater();
        activeAudio?.playStarBells();
        activeHud?.showToast(msg);
        return;
      }
      // Order sizzling street takoyaki at the South Avenue Yatai Cart!
      if (playerPos.y < 2.2 && Math.hypot(playerPos.x - TAKOYAKI_CART_POS.x, playerPos.z - TAKOYAKI_CART_POS.z) < 2.7) {
        const msg = cityDistricts.triggerTakoyakiOrder();
        activeAudio?.playVendingJingle();
        activeHud?.showToast(msg);
        return;
      }
      // Tip the North Avenue Midnight Synth-Busker & boost holographic EQ bars!
      if (playerPos.y < 2.2 && Math.hypot(playerPos.x - SYNTH_BUSKER_POS.x, playerPos.z - SYNTH_BUSKER_POS.z) < 2.7) {
        const msg = cityDistricts.triggerBuskerTip();
        activeAudio?.playStarBells();
        activeHud?.showToast(msg);
        return;
      }
      // Drop a postcard into the B-612 Star-Mail Postbox & Flower Stand!
      if (playerPos.y < 2.2 && Math.hypot(playerPos.x - STAR_POSTBOX_POS.x, playerPos.z - STAR_POSTBOX_POS.z) < 2.7) {
        const msg = cityDistricts.triggerStarMail();
        activeAudio?.playStarBells();
        activeHud?.showToast(msg);
        return;
      }
      // Listen to the Sub-1 Underhive B-612 Subterranean Cistern Aquifer!
      if (Math.abs(playerPos.y - SUB_CISTERN_POS.y) < 1.8 && Math.hypot(playerPos.x - SUB_CISTERN_POS.x, playerPos.z - SUB_CISTERN_POS.z) < 3.0) {
        const msg = underhive.triggerCisternListen();
        activeAudio?.playStarBells();
        activeHud?.showToast(msg);
        return;
      }
      // Vent pressure on the Sub-2 Deep Geothermal Turbine Valve!
      if (Math.abs(playerPos.y - SUB_TURBINE_VALVE_POS.y) < 1.8 && Math.hypot(playerPos.x - SUB_TURBINE_VALVE_POS.x, playerPos.z - SUB_TURBINE_VALVE_POS.z) < 2.8) {
        const msg = underhive.triggerSumpValve();
        activeAudio?.playDematerializeWarp();
        activeHud?.showToast(msg);
        return;
      }
      // Sit inside the Electro-Punk Trolley & ride away!
      if (isInsideTrolleyCabin(playerPos.x, playerPos.y, playerPos.z)) {
        seatedInTrolley = true;
        sitLockGrace = 0.45;
        trolleySeatOffsetX = Math.max(-2.6, Math.min(2.6, playerPos.x - trolleyState.x));
        trolleySeatOffsetZ = playerPos.z >= TROLLEY_TRACK_Z ? 0.78 : -0.78;
        activeAudio?.playTrolleyBell();
        activeHud?.showToast('🪑 Seated on Line 09 Electro-Punk Trolley — Hold tight for departure toward Block 32!');
        return;
      }
      // Sit on any nearby balcony bench, stool, sofa, or Cloud Nine rooftop cushion!
      const nearSeat = findNearestSitSpot(playerPos.x, playerPos.y, playerPos.z);
      if (nearSeat) {
        seatedSpot = nearSeat;
        sitLockGrace = 0.45;
        activeAudio?.playDialogueBlip();
        activeHud?.showToast(`🪑 Seated at ${nearSeat.name} — Look around & enjoy the view! Move or press [T] to stand.`);
        return;
      }
      // 7th-Floor Cloud Nine Summit Rooftop Fire-Pit -> Ultra-Chill Vibe!
      if (playerPos.y > SPIRE_FLOORS[6] - 1.5 && Math.hypot(playerPos.x - SPIRE_CENTER.x, playerPos.z - SPIRE_CENTER.z) < 6.5) {
        skySpire.triggerRooftopChill();
        activeAudio?.playStarBells();
        activeHud?.showToast('☁️ CLOUD NINE ROOFTOP — Warm embers drift toward Asteroid B-612 & the laughing stars.');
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
        activeHud?.showToast('📡 PIRATE TX 88.4 MHz — Rain parts across Sector 9! Look up at the golden star-bells!');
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

      const underground = playerPos !== null && playerPos.y < -1.5;
      if (underground) {
        fog.color.copy(fogColorSub);
        fog.density = 0.032 + perf.fogDensityBoost;
        hemi.intensity = 0.22;
        keyLight.intensity = 0.14;
      } else {
        fogColorTmp.copy(fogColorNight).lerp(fogColorDay, cycle.daylight * 0.72);
        fog.color.copy(fogColorTmp);
        fog.density = 0.0155 + perf.fogDensityBoost + cycle.rainIntensity * 0.0085;
        hemi.intensity = 0.34 + cycle.daylight * 0.24;
        keyLight.intensity = 0.38 + cycle.daylight * 0.34;
      }
      activeAudio?.setRainLevel(underground ? cycle.rainIntensity * 0.22 : cycle.rainIntensity);

      // Modulate shop neon sign brightness subtly by shop schedule
      const shopIds: ShopId[] = ['noodles', 'optics', 'analog', 'conbini'];
      for (const sid of shopIds) {
        const sched = getShopSchedule(sid, cycle.period);
        const lum = Math.min(1, 0.72 + sched.signIntensity * 0.24);
        city.shopSignMats[sid].color.setRGB(lum, lum, lum);
      }

      // 2. Step Boardable Electro-Punk Trolley running PERPENDICULAR (East -> West along X) + Polygon Dissolve!
      prevTrolleyX = trolleyState.x;
      if (sitLockGrace > 0) sitLockGrace = Math.max(0, sitLockGrace - safeDt);
      stepTrolley(trolleyState, safeDt);
      city.trolley.group.position.set(trolleyState.x, 0, TROLLEY_TRACK_Z);
      if (city.trolley.doorLeft) city.trolley.doorLeft.position.x = -0.60 - trolleyState.doorOpen * 1.18;
      if (city.trolley.doorRight) city.trolley.doorRight.position.x = 0.60 + trolleyState.doorOpen * 1.18;

      if (trolleyState.arrivedEvent) {
        boardedNoticeShown = false;
      }
      if (playerPos && trolleyState.phase === 'BOARDING' && isInsideTrolleyCabin(playerPos.x, playerPos.y, playerPos.z)) {
        if (!boardedNoticeShown) {
          boardedNoticeShown = true;
          activeHud?.showToast('🚋 Inside Line 09 Electro-Punk Trolley! Press [T] / tap 🪑 Sit to ride away!');
        }
      }
      if (trolleyState.departedEvent && playerPos && (seatedInTrolley || isInsideTrolleyCabin(playerPos.x, playerPos.y, playerPos.z))) {
        ridingTrolley = true;
        activeAudio?.playTrolleyBell();
        activeHud?.showToast('🚋 Doors locked! Riding Line 09 Westward toward the Block 32 Polygon Boundary...');
      }
      if (trolleyState.phase === 'OFFSCREEN') {
        ridingTrolley = false;
        seatedInTrolley = false;
      }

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

      // Crosswalk traffic light alternating phase every 10s (drives both signals & Cyber-Taxi yielding!)
      const greenPhase = Math.floor(elapsed / 10) % 2 === 0;
      for (const tl of city.trafficLights) {
        tl.green.emissiveIntensity = greenPhase ? 2.1 : 0.12;
        tl.red.emissiveIntensity = greenPhase ? 0.12 : 2.1;
      }

      // 3. Street Life, Interiors, Static Spire, Cyber-Taxis & Underhive (throttled in preview & underground!)
      const pY = ctx.player ? ctx.player.position.y : 0;
      const inUnderground = pY < -2.2;
      const isPreview = !ctx.player;
      if (!isPreview || rainFrameTick % 4 === 0) {
        const effDt = isPreview ? Math.min(safeDt * 4, 0.1) : safeDt;
        if (!inUnderground || rainFrameTick % 2 === 0) {
          streetLife.update(effDt, elapsed, cycle, trolleyState);
          interiors.update(effDt, elapsed);
          princeAndTraffic.update(effDt, elapsed, cycle, trolleyState, greenPhase);
          cityDetails.update(effDt, elapsed);
          cityDistricts.update(effDt, elapsed);
        }
        skySpire.update(effDt, elapsed, pY);
        underhive.update(effDt, elapsed);
      }

      // Update live wet-asphalt moving vehicle headlight reflection pool!
      const vehPool = princeAndTraffic.getNearestVehiclePool();
      if (vehPool) {
        street.uVehiclePos.value.set(vehPool.x, 0, vehPool.z);
      } else if (trolleyState.phase !== 'OFFSCREEN') {
        street.uVehiclePos.value.set(trolleyState.x - 5.2, 0, TROLLEY_TRACK_Z);
      } else {
        street.uVehiclePos.value.set(999, 0, 999);
      }

      // 4. Elevation-gated Dynamic PointLights (max 2–3 active lights per pixel instead of 11!)
      const streetLightsOn = !isPreview && pY > -3.0 && pY < 24.0;
      for (const l of city.streetLights) l.visible = streetLightsOn;
      for (const l of skySpire.roofLights) l.visible = !isPreview && pY > 22.0;
      underhive.setLightingElevation(isPreview ? 0 : pY);

      // 4B. Falling Raindrops (hidden in preview/underground; uses InstancedMesh.count to skip inactive drops!)
      rainMesh.visible = !isPreview && !inUnderground && cycle.rainIntensity > 0.04;
      rainFrameTick++;
      const rainStride = ecoSaver ? 2 : 1;
      if (rainMesh.visible && rainFrameTick % rainStride === 0) {
        const rainStepDt = safeDt * rainStride;
        const maxEcoDrops = ecoSaver ? Math.floor(RAIN_COUNT * 0.5) : RAIN_COUNT;
        const activeDrops = Math.floor(maxEcoDrops * cycle.rainIntensity);
        rainMat.opacity = 0.1 + cycle.rainIntensity * 0.25;
        rainMesh.count = activeDrops;
        for (let i = 0; i < activeDrops; i++) {
          const r = rainDrops[i];
          r.y -= r.speed * rainStepDt;
          r.x += 1.3 * rainStepDt;
          if (r.y < 0.08) {
            r.y = 14.5 + rand() * 2.0;
            r.x = (rand() - 0.5) * 42;
          }
          dummy.position.set(r.x, r.y, r.z);
          dummy.rotation.set(0, 0, -0.12);
          dummy.scale.set(1, 1.2, 1);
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

        // Block 32 Boundary Polygon Dematerialization Visuals (works on foot, flying AND riding the trolley!)
        const boundary = computePlayerBoundaryFactor(ridingTrolley ? trolleyState.x : playerPos.x, playerPos.z);
        const rideFade = ridingTrolley ? Math.max(0, Math.min(1, (-trolleyState.x - 19.5) / 11.5)) : 0;
        const effectiveDemat = Math.max(boundary.dematerialize01, rideFade);
        const shellOp = Math.max(effectiveDemat * 0.92, dematFlash * 0.9);
        playerDematShell.visible = shellOp > 0.03;
        if (playerDematShell.visible) {
          const jitter = Math.sin(elapsed * 43.0) * 0.08 * effectiveDemat;
          playerDematShell.position.set(playerPos.x + jitter, playerPos.y + 1.25, playerPos.z - jitter);
          dematInner.rotation.set(elapsed * 1.6, elapsed * 2.4, elapsed * 0.9);
          dematOuter.rotation.set(-elapsed * 1.1, -elapsed * 1.8, elapsed * 1.3);
          const sc = 1.0 + Math.sin(elapsed * 29.0) * 0.06 * effectiveDemat;
          playerDematShell.scale.setScalar(sc);
          playerDematMat.opacity = shellOp;
          playerDematOuterMat.opacity = shellOp * 0.72;
        }
        activeHud?.setDematerializeOverlay(effectiveDemat, dematFlash);

        // Order steaming noodles at White Dragon counter!
        if (noodleCooldown <= 0 && playerPos.y > -1.0 && playerPos.y < 2.0 && Math.hypot(playerPos.x - (NOODLE_BAR_POS.x + 2.6), playerPos.z - NOODLE_BAR_POS.z) < 2.2) {
          noodleCooldown = 10;
          if (!city.playerNoodleBowl.visible) {
            city.playerNoodleBowl.visible = true;
            narrative.orderedNoodles = true;
            activeAudio?.playNoodleOrder();
            activeHud?.showToast('Chef Kenta slides a steaming bowl of White Dragon miso onto the counter!');
          }
        }

        // Cycle CRT monitor channel inside/outside Analog Ghost!
        if (crtCooldown <= 0 && playerPos.y > -1.0 && playerPos.y < 2.0 && Math.hypot(playerPos.x - ANALOG_SHOP_POS.x, playerPos.z - ANALOG_SHOP_POS.z) < 3.2) {
          crtCooldown = 3.5;
          crtChannel = (crtChannel + 1) % city.crtTextures.length;
          const m = city.mainCrtScreen.material as THREE.MeshBasicMaterial;
          m.map = city.crtTextures[crtChannel];
          m.needsUpdate = true;
          activeAudio?.playCrtClick();
        }

        // Dispense holographic drinks inside Gekko Mart 24H!
        if (vendingCooldown <= 0 && playerPos.y > -1.0 && playerPos.y < 2.0 && Math.hypot(playerPos.x - (CONBINI_POS.x + 1.2), playerPos.z - CONBINI_POS.z) < 3.0) {
          vendingCooldown = 5.5;
          vendingGlowTimer = 4.4;
          activeAudio?.playVendingJingle();
        }

        // Discover all 14 Hidden Blade Runner, Necromunda & Little Prince Secrets!
        for (const egg of EASTER_EGGS) {
          if (!foundEggs.has(egg.id) && Math.hypot(playerPos.x - egg.x, playerPos.y - egg.y, playerPos.z - egg.z) < 2.1) {
            foundEggs.add(egg.id);
            narrative.secretsFound = foundEggs.size;
            if (egg.id === 'b612-glass-rose' || egg.id === 'box-with-sheep' || egg.id === 'golden-scarf-note' || egg.id === 'clock-orrery-key' || egg.id === 'underhive-cistern-pearl') {
              activeAudio?.playStarBells();
            } else {
              activeAudio?.playEasterEggChime();
            }
            activeHud?.showToast(`SECRET (${foundEggs.size}/${EASTER_EGGS.length}) ${egg.name}: ${egg.lore}`);
          }
        }

        // Find nearest talkable NPC in 3D across street + all 7 Static Spire biomes + Little Prince cast!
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
          activeHud?.setNearbyInteractLabel(nearest.id === 'renard-b612' ? '🦊 Tame Fox' : `💬 ${nearest.name}`);
        } else {
          activeHud?.setDialogue(null, '', '', 0, 0);
          const nearSeat = findNearestSitSpot(playerPos.x, playerPos.y, playerPos.z);
          const onStreetLevel = playerPos.y > -1.0 && playerPos.y < 2.2;
          if (seatedSpot || (seatedInTrolley && trolleyState.phase === 'BOARDING')) {
            activeHud?.setNearbyInteractLabel('🧍 Stand');
          } else if (isNearRoseShrine(playerPos.x, playerPos.y, playerPos.z)) {
            activeHud?.setNearbyInteractLabel('🌹 Tend Rose');
          } else if (Math.abs(playerPos.y - SUB_CISTERN_POS.y) < 1.8 && Math.hypot(playerPos.x - SUB_CISTERN_POS.x, playerPos.z - SUB_CISTERN_POS.z) < 3.0) {
            activeHud?.setNearbyInteractLabel('💧 Aquifer');
          } else if (Math.abs(playerPos.y - SUB_TURBINE_VALVE_POS.y) < 1.8 && Math.hypot(playerPos.x - SUB_TURBINE_VALVE_POS.x, playerPos.z - SUB_TURBINE_VALVE_POS.z) < 2.8) {
            activeHud?.setNearbyInteractLabel('⚙️ Vent Valve');
          } else if (onStreetLevel && Math.hypot(playerPos.x - -6.0, playerPos.z - 19.6) < 2.6) {
            activeHud?.setNearbyInteractLabel('☎️ Dial B-612');
          } else if (onStreetLevel && Math.hypot(playerPos.x - DESERT_WELL_POS.x, playerPos.z - DESERT_WELL_POS.z) < 2.6) {
            activeHud?.setNearbyInteractLabel('🪣 Draw Water');
          } else if (onStreetLevel && Math.hypot(playerPos.x - TAKOYAKI_CART_POS.x, playerPos.z - TAKOYAKI_CART_POS.z) < 2.7) {
            activeHud?.setNearbyInteractLabel('🐙 Takoyaki');
          } else if (onStreetLevel && Math.hypot(playerPos.x - SYNTH_BUSKER_POS.x, playerPos.z - SYNTH_BUSKER_POS.z) < 2.7) {
            activeHud?.setNearbyInteractLabel('🎹 Tip Busker');
          } else if (onStreetLevel && Math.hypot(playerPos.x - STAR_POSTBOX_POS.x, playerPos.z - STAR_POSTBOX_POS.z) < 2.7) {
            activeHud?.setNearbyInteractLabel('📮 Mail B-612');
          } else if (isInsideTrolleyCabin(playerPos.x, playerPos.y, playerPos.z) && !seatedInTrolley) {
            activeHud?.setNearbyInteractLabel('🪑 Sit & Ride');
          } else if (nearSeat) {
            activeHud?.setNearbyInteractLabel('🪑 Sit');
          } else if (playerPos.y > SPIRE_FLOORS[6] - 1.5 && Math.hypot(playerPos.x - SPIRE_CENTER.x, playerPos.z - SPIRE_CENTER.z) < 6.5) {
            activeHud?.setNearbyInteractLabel('🔥 Chill Vibe');
          } else if (onStreetLevel && Math.hypot(playerPos.x - SPIRE_CENTER.x, playerPos.z - SPIRE_CENTER.z) < 5.5) {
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
