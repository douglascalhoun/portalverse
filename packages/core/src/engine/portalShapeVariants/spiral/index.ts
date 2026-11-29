import type { PortalShapeDefinition, PortalShapeField } from '../types';
import { spiralDefaults } from './settings';

type Span = { arm: number; x: number; y: number; tx: number; ty: number; length: number; radius: number;
  slope: number; tangentOffset: number; minX: number; maxX: number; minY: number; maxY: number };
const union = (a: number, b: number, k: number) => {
  const h = Math.max(0, k - Math.abs(a - b));
  return Math.min(a, b) - h * h / (4 * k);
};

/** One complete galaxy silhouette. LayeredSpiralPortal places independently
 * animated copies at distinct depths; layer count never changes arm count. */
function createSpiral(): PortalShapeField {
  // A coarse spatial index avoids testing every segment of every arm at each
  // marching-grid sample. The expanded boxes include the full blend support.
  const bins: Span[][] = Array.from({ length: 100 }, () => []);
  const distances = new Float64Array(8);
  let armCount = 5;
  let blend = .3, morph = .45;
  return {
    update({ seconds, phase, spiral }) {
      const s = spiral ?? spiralDefaults;
      armCount = Math.max(2, Math.min(8, Math.round(s.portalSpiralArms)));
      const reach = s.portalSpiralLength, thickness = s.portalSpiralThickness;
      morph = s.portalSpiralMorph;
      blend = .10 + .55 * s.portalSpiralBlend;
      for (const bin of bins) bin.length = 0;
      for (let arm = 0; arm < armCount; arm++) {
        const seed = phase + arm * 2.17;
        const rotation = phase + arm * Math.PI * 2 / armCount + seconds * .065;
        const sweep = (.32 + 2.8 * s.portalSpiralTwist) * (.28 + .72 * reach);
        const point = (u: number) => {
          const belly = Math.sin(Math.PI * u);
          // Radially increasing winding with independently breathing shoulders:
          // a spiral, not straight spokes or identical orbiting capsules.
          const angle = rotation - sweep * (u * .7 + u * u * .3)
            + morph * .33 * Math.sin(seconds * .23 + seed + u * 3.7) * belly;
          const r = 2.48 + (.20 + 1.36 * reach) * u
            + morph * .28 * Math.sin(seconds * .31 + seed + u * 4.1) * belly;
          const width = (.065 + thickness * .29) * (.38 + .62 * belly)
            * (1 + morph * .50 * Math.sin(seconds * .37 + seed - u * 4))
            + .16 * (1 - u) ** 3;
          return { x: Math.cos(angle) * r, y: Math.sin(angle) * r, radius: width };
        };
        const count = 20;
        let a = point(0);
        for (let i = 1; i <= count; i++) {
          const b = point(i / count), dx = b.x - a.x, dy = b.y - a.y;
          const length = Math.hypot(dx, dy);
          const slope = (b.radius - a.radius) / length;
          const pad = Math.max(a.radius, b.radius) + blend;
          const span: Span = { arm, x: a.x, y: a.y, tx: dx / length, ty: dy / length, length, radius: a.radius,
            slope, tangentOffset: slope / Math.sqrt(Math.max(1e-8, 1 - slope * slope)),
            minX: Math.min(a.x, b.x) - pad, maxX: Math.max(a.x, b.x) + pad,
            minY: Math.min(a.y, b.y) - pad, maxY: Math.max(a.y, b.y) + pad };
          for (let y = Math.max(0, Math.floor(span.minY + 5)); y <= Math.min(9, Math.floor(span.maxY + 5)); y++) {
            for (let x = Math.max(0, Math.floor(span.minX + 5)); x <= Math.min(9, Math.floor(span.maxX + 5)); x++) bins[y * 10 + x].push(span);
          }
          a = b;
        }
      }
    },
    sample(x, y, baseDistance) {
      const r = Math.sqrt(x * x + y * y);
      // Retain the supplied passage at every pose, even during a deep arm pinch.
      const core = Math.min(baseDistance, r - 2.65);
      if (core < -.7 || r > 4.65) return core;
      distances.fill(10);
      for (const s of bins[Math.floor(y + 5) * 10 + Math.floor(x + 5)]) {
        if (x < s.minX || x > s.maxX || y < s.minY || y > s.maxY) continue;
        const dx = x - s.x, dy = y - s.y;
        const along = dx * s.tx + dy * s.ty, across = dx * s.ty - dy * s.tx;
        const t = Math.max(0, Math.min(s.length, along + Math.abs(across) * s.tangentOffset));
        const end = along - t;
        const d = Math.sqrt(end * end + across * across) - s.radius - t * s.slope;
        distances[s.arm] = Math.min(distances[s.arm], d);
      }
      let ribbons = 10;
      for (let i = 0; i < armCount; i++) ribbons = union(ribbons, distances[i], .08 + blend * .3);
      // Merge the swept union once, so increasing curve resolution never fattens it.
      return union(core, ribbons, blend);
    },
  };
}

export const variants: PortalShapeDefinition[] = [{
  id: 'galaxy-spiral', label: 'Galaxy · Living spiral',
  description: 'Complete galaxies stacked in depth, each turning at its own speed. Every layer has arms all around it. Short, thick arms melt into soft blobs.',
  create: createSpiral,
}];
