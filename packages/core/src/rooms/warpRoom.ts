import * as THREE from 'three/webgpu';
import { uniform } from 'three/tsl';
import { advanceGalaxyMotion } from './warpMotion';
import type { WorldContext } from '../types';
import { createArchwayPortal } from '../engine/PortalMesh';
import { createWarpSky, galaxyBasis, NGC4536_PALETTE, type GalaxyView } from './warpSky';
import { createWarpFloor } from './warpFloor';
import { warpDefaults, warpProductionSettings } from './warpTuning';
import { setOrganicPortalSettings } from '../engine/organicPortalTuning';
import { TRANSIT_FORCE_DEPTH } from '../engine/portalCrossing';
import { quietGlowVariant } from './warpVariants/claude';
import { PORTAL_RADIUS } from '../portal/roomLayout';

export const WARP_GATE_RADIUS = 12;
export const WARP_FLOOR_RADIUS = 16;
export const WARP_WALK_RADIUS = 14;

/**
 * The same galaxy seen from three vantage points, one per junction. The core sits
 * low enough to show near the top of a level view along at least one walking axis.
 */
export const WARP_GALAXY_VIEWS: Record<number, GalaxyView> = {
  1: { azimuth: 24, elevation: 33, inclination: 64, roll: 16, spin: 0 },
  2: { azimuth: 118, elevation: 36, inclination: 60, roll: -22, spin: 75 },
  3: { azimuth: 208, elevation: 31, inclination: 67, roll: 28, spin: 150 },
};

/**
 * Warp junction: an interlude between worlds. A walkable but nearly invisible
 * floor glows only around the player, under an infinite starfield and a large
 * NGC 4536-style spiral. The four doorways, collider and level path are unchanged.
 */
export async function mountWarpRoom(ctx: WorldContext, accent: string, number: number): Promise<void> {
  ctx.setPortalReveal?.({ initialScale: .1, duration: .5 });
  const root = new THREE.Group();
  root.name = `Warp junction ${number}`;
  ctx.scene.add(root);
  for (const end of ['entrance', 'exit'] as const) {
    ctx.customizeRouteGate?.(end, gate => {
      const sign = end === 'entrance' ? 1 : -1;
      const handle = createArchwayPortal({ ...gate, position: [0, 0, sign * WARP_GATE_RADIUS] },
        { passage: true, routeGate: true, visualStyle: 'organic' });
      // Teleports land inside; previews and walking crossings use the exact gate plane.
      handle.arrivalSpawn = { position: [0, 0, sign * (WARP_GATE_RADIUS - 0.5)],
        yaw: end === 'entrance' ? 0 : Math.PI, pitch: 0 };
      return handle;
    });
  }
  ctx.setTerrainHeight(() => 0);
  ctx.setCollider({
    move(from, to, radius) {
      const length = Math.hypot(to[0], to[2]);
      const discRadius = Math.max(0, WARP_WALK_RADIUS - radius);
      if (length <= discRadius) return [to[0], to[2]];
      // The avatar crosses before its chase camera. Leave doorway-width space
      // behind all four planes until camera promotion (or the force-depth fallback).
      // The visible floor remains a disc; these corridors are inside the windows.
      const halfWidth = Math.max(0, PORTAL_RADIUS - radius);
      const reach = WARP_GATE_RADIUS + TRANSIT_FORCE_DEPTH + 1;
      const clamp = (v: number, limit: number) => Math.max(-limit, Math.min(limit, v));
      if (Math.abs(to[0]) <= halfWidth || (Math.abs(from[0]) <= halfWidth && Math.abs(from[2]) > discRadius)) {
        return [clamp(to[0], halfWidth), clamp(to[2], reach)];
      }
      if (Math.abs(to[2]) <= halfWidth || (Math.abs(from[2]) <= halfWidth && Math.abs(from[0]) > discRadius)) {
        return [clamp(to[0], reach), clamp(to[2], halfWidth)];
      }
      const factor = Math.min(1, discRadius / Math.max(length, 1e-9));
      return [to[0] * factor, to[2] * factor];
    },
  });

  const view = WARP_GALAXY_VIEWS[number] ?? WARP_GALAXY_VIEWS[1];
  ctx.scene.background = null;
  ctx.scene.fog = null;
  const motion = { seconds: 0, speed: warpProductionSettings.galaxySpeed };
  const galaxyClock = uniform(0);
  ctx.onUpdate(dt => { galaxyClock.value = advanceGalaxyMotion(motion, dt); });

  if (import.meta.env.DEV && typeof window !== 'undefined') {
    // Keep the original design available only in the development comparison picker.
    ctx.scene.backgroundNode = createWarpSky(view, galaxyClock);
    const floor = createWarpFloor(WARP_FLOOR_RADIUS, WARP_WALK_RADIUS, WARP_GATE_RADIUS, accent);
    root.add(floor.mesh);
    ctx.onUpdate(dt => floor.update(ctx.player?.position, dt));
    ctx.onDispose(() => {
      floor.mesh.geometry.dispose();
      (floor.mesh.material as THREE.Material).dispose();
    });
    await ctx.breathe();
    const [{ observeWarpSettings, setWarpComparisonStatus }, { loadWarpVariants }, { WarpComparison }] = await Promise.all([
      import('./warpControls'), import('./warpVariants/catalog'), import('./warpVariants/comparison'),
    ]);
    const variants = await loadWarpVariants();
    const comparison = new WarpComparison(ctx.scene, { floor: floor.mesh, sky: ctx.scene.backgroundNode }, variants,
      { accent, view, radius: WARP_WALK_RADIUS, gateRadius: WARP_GATE_RADIUS, clock: galaxyClock, breathe: () => ctx.breathe() },
      warpDefaults, setWarpComparisonStatus);
    ctx.onUpdate(dt => comparison.update(ctx.player?.position, dt));
    ctx.onDispose(() => comparison.dispose());
    ctx.onDispose(observeWarpSettings(settings => {
      setOrganicPortalSettings(settings);
      motion.speed = settings.galaxySpeed;
      floor.setSettings(settings);
      comparison.apply(settings);
    }));
    // Tuning stays saved, but the controls and K shortcut are disabled for now.
    const { mountReflectionControls } = await import('./reflectionControls');
    ctx.onActivate(mountReflectionControls);
  } else {
    // Await the approved design during mount so production/previews never fall back
    // to the prototype. No comparison catalog, browser storage or panels are needed.
    const design = await quietGlowVariant.create({ accent, view, radius: WARP_WALK_RADIUS,
      gateRadius: WARP_GATE_RADIUS, clock: galaxyClock, breathe: () => ctx.breathe() });
    design.setSettings(warpProductionSettings);
    root.add(design.root);
    ctx.scene.backgroundNode = design.backgroundNode;
    ctx.onUpdate(dt => design.update(ctx.player?.position, dt));
    ctx.onDispose(() => { design.dispose(); design.root.removeFromParent(); });
  }

  // Broad blue-white arm light, angled toward the visible galaxy rather than
  // straight up. HemisphereLight uses its position direction, not its rotation.
  const basis = galaxyBasis(view);
  const galaxyFill = new THREE.HemisphereLight('#c5d4ff', '#30394e', 2.2);
  galaxyFill.name = 'Galaxy hemisphere fill';
  galaxyFill.position.copy(basis.centre).multiplyScalar(40);
  root.add(galaxyFill);
  // Warm core highlights retain a readable direction within the soft fill.
  const galaxyLight = new THREE.DirectionalLight(NGC4536_PALETTE.bulge, 2);
  galaxyLight.name = 'Galaxy core light';
  galaxyLight.position.copy(basis.centre).multiplyScalar(40);
  root.add(galaxyLight);

  ctx.onDispose(() => {
    root.removeFromParent();
    ctx.scene.backgroundNode = null;
  });
}
