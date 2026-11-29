import type { PortalShapeDefinition, PortalShapeField } from '../types';
import { portalExperimentDefaults } from '../experimentSettings';

const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
function hash(x: number, y: number, z: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295 * 2 - 1;
}
function noise(x: number, y: number, z: number): number {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const u = smooth(x - ix), v = smooth(y - iy), w = smooth(z - iz);
  return lerp(
    lerp(lerp(hash(ix, iy, iz), hash(ix + 1, iy, iz), u), lerp(hash(ix, iy + 1, iz), hash(ix + 1, iy + 1, iz), u), v),
    lerp(lerp(hash(ix, iy, iz + 1), hash(ix + 1, iy, iz + 1), u), lerp(hash(ix, iy + 1, iz + 1), hash(ix + 1, iy + 1, iz + 1), u), v), w);
}
function join(a: number, b: number, k: number): number {
  const h = Math.max(0, k - Math.abs(a - b));
  return Math.min(a, b) - h * h / (4 * k);
}

/** Continuous logarithmic spiral bands: no discretized capsule ends. Their
 * phase, width and outer reach evolve spatially, rather than rotating a cutout. */
function createFlow(): PortalShapeField {
  let time = 0, phase = 0, arms = 3, pitch = 0, sinePitch = 0;
  let width = .2, reach = 4.2, evolution = .65, breakup = .5;
  return {
    update(pose) {
      const s = { ...portalExperimentDefaults, ...pose.controls };
      time = pose.seconds; phase = pose.phase;
      arms = s.portalFlowArms;
      pitch = s.portalFlowPitch * Math.PI / 180; sinePitch = Math.sin(pitch);
      width = .09 + .38 * s.portalFlowWidth;
      reach = 2.9 + 1.45 * s.portalFlowReach;
      evolution = s.portalFlowEvolution; breakup = s.portalFlowBreakup;
    },
    sample(x, y, baseDistance) {
      const radius = Math.sqrt(x * x + y * y);
      const core = Math.min(baseDistance, radius - 2.51);
      if (core < -.5 || radius > 4.65) return core;
      const angle = Math.atan2(y, x);
      const travel = time * .19;
      const drift = noise(x * .78 + .31 * travel, y * .78 - .24 * travel, travel * .42 + phase);
      const billow = noise(x * 1.24 - .19 * travel + 8, y * 1.24 + .27 * travel - 3, travel * .63);
      // theta = cot(pitch) * ln(r/r0). A bounded traveling shear changes
      // local pitch without winding the pattern tighter forever.
      const shear = evolution * (.30 * Math.sin(radius * 1.9 - time * .31 + phase) + drift * .44);
      const spiral = angle - Math.log(Math.max(radius, .1) / 2.45) / Math.tan(pitch) - time * .045 - phase + shear;
      const across = Math.abs(Math.sin(arms * spiral * .5)) * (2 * radius * sinePitch / arms);
      const tip = reach + evolution * .22 * drift;
      const beyond = Math.max(0, radius - tip + width);
      const taper = Math.max(.22, Math.min(1, (tip - radius + .18) / .8));
      const localWidth = width * (.45 + .55 * taper) * (1 + evolution * .65 * billow);
      const dissolve = evolution * breakup * .55 * (billow + .32 * Math.sin(radius * 2.4 - time * .57 + phase));
      const ribbon = Math.sqrt(across * across + beyond * beyond) - localWidth + dissolve;
      // Smooth radial support prevents stray tip fragments escaping the mesh.
      const bounded = -join(-ribbon, -(radius - 4.52), .18);
      return join(core, bounded, .23);
    },
  };
}
export const variants: PortalShapeDefinition[] = [{
  id: 'galaxy-flow', label: 'Galaxy · Flowing whirlpool',
  refineContours: true,
  description: 'Logarithmic arms continuously bend, swell and dissolve as waves move through them. Evolution changes the shape itself, independently of its slow rotation.',
  create: createFlow,
}];
