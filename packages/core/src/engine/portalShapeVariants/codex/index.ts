import type { PortalShapeDefinition, PortalShapeField, PortalShapePose } from '../types';

const { cos, sin, sqrt } = Math;

function join(a: number, b: number, width: number): number {
  const overlap = Math.max(0, width - Math.abs(a - b));
  return Math.min(a, b) - overlap * overlap / (4 * width);
}

// Sweep disks of linearly varying radius along a sampled spine. Each span
// minimizes distance-to-centre minus radius along the whole segment. Adjacent
// spans share the disk at their joint, including at the curled ends.
type Section = { x: number; y: number; radius: number };
const BAND = .8; // beyond the widest join + one marching cell

class Membrane {
  private minX = 0;
  private maxX = 0;
  private minY = 0;
  private maxY = 0;
  private spans: Array<{
    x: number; y: number; radius: number; length: number;
    tx: number; ty: number; slope: number; offset: number;
    minX: number; maxX: number; minY: number; maxY: number;
  }> = [];

  trace(count: number, section: (u: number) => Section) {
    this.spans.length = 0;
    this.minX = this.minY = Infinity;
    this.maxX = this.maxY = -Infinity;
    let a = section(0);
    for (let i = 1; i <= count; i++) {
      const b = section(i / count);
      const dx = b.x - a.x, dy = b.y - a.y;
      const length = sqrt(dx * dx + dy * dy);
      const slope = (b.radius - a.radius) / length;
      const pad = Math.max(a.radius, b.radius) + BAND;
      const span = {
        x: a.x, y: a.y, radius: a.radius, length, tx: dx / length, ty: dy / length,
        slope, offset: slope / sqrt(Math.max(1e-8, 1 - slope * slope)),
        minX: Math.min(a.x, b.x) - pad, maxX: Math.max(a.x, b.x) + pad,
        minY: Math.min(a.y, b.y) - pad, maxY: Math.max(a.y, b.y) + pad,
      };
      this.spans.push(span);
      this.minX = Math.min(this.minX, span.minX);
      this.maxX = Math.max(this.maxX, span.maxX);
      this.minY = Math.min(this.minY, span.minY);
      this.maxY = Math.max(this.maxY, span.maxY);
      a = b;
    }
  }

  distance(x: number, y: number): number {
    if (x < this.minX || x > this.maxX || y < this.minY || y > this.maxY) return BAND;
    let best = BAND;
    for (const s of this.spans) {
      if (x < s.minX || x > s.maxX || y < s.minY || y > s.maxY) continue;
      const dx = x - s.x, dy = y - s.y;
      const along = dx * s.tx + dy * s.ty;
      const across = dx * s.ty - dy * s.tx;
      const t = Math.max(0, Math.min(s.length, along + Math.abs(across) * s.offset));
      const end = along - t;
      best = Math.min(best, sqrt(end * end + across * across) - s.radius - t * s.slope);
    }
    return best;
  }
}

type PoseMembrane = (part: Membrane, pose: PortalShapePose) => {
  shoulder: number;
  swell: number;
  blend: number;
};

function field(poseMembrane: PoseMembrane): PortalShapeField {
  const part = new Membrane();
  let sx = 1, sy = 0, swell = 0, blend = .4;
  return {
    update(pose) {
      const profile = poseMembrane(part, pose);
      sx = cos(profile.shoulder);
      sy = sin(profile.shoulder);
      swell = profile.swell;
      blend = profile.blend;
    },
    sample(x, y, baseDistance) {
      const r = sqrt(x * x + y * y);
      const core = Math.min(baseDistance, r - 2.51);
      if (core < -BAND) return core;
      // A broad shoulder stays behind as the smaller mass peels away.
      const side = Math.max(0, (x * sx + y * sy) / r);
      const bulge = side * side * side * swell;
      return join(core - bulge, part.distance(x, y), blend);
    },
  };
}

export const variants: PortalShapeDefinition[] = [
  {
    id: 'codex-capillary',
    label: 'Capillary drift',
    description: 'A heavy pear-shaped bud rolls off a swollen shoulder and settles back into it.',
    create: () => field((part, { seconds, phase, wobble, radiusAt }) => {
      const t = seconds * .29 + phase;
      const release = .5 + .5 * sin(t);
      const a = 1.83 + phase + .033 * seconds + .62 * cos(t) + .16 * sin(.58 * t + phase);
      const length = 1.34 - .47 * release;
      const headGrowth = .36 + .06 * release;
      // Reserve room for the outermost disk even at maximum wobble.
      const limit = 4.60 - .13 - headGrowth - .44 * length;
      const radius = Math.min(limit, radiusAt(a) + .13 + (1.03 + .12 * wobble) * release);
      const tangent = a + 1.1 + .44 * sin(t + .7) + .12 * wobble * cos(t * .7);
      const tx = cos(tangent), ty = sin(tangent);
      const cx = radius * cos(a), cy = radius * sin(a);
      part.trace(10, u => {
        const along = (u - .56) * length;
        const bend = .22 * (1 - u) ** 2;
        return {
          x: cx + tx * along - ty * bend,
          y: cy + ty * along + tx * bend,
          radius: .13 + headGrowth * u * (2 - u),
        };
      });
      return { shoulder: a - .64 - .31 * release, swell: .58 - .21 * release, blend: .62 };
    }),
  },
  {
    id: 'codex-undertow',
    label: 'Undertow fold',
    description: 'A broad membrane peels along one edge, drifts free and stitches back from the tip.',
    create: () => field((part, { seconds, phase, wobble, radiusAt }) => {
      const t = seconds * .225 + phase;
      const lift = .5 + .5 * sin(t);
      const a = 2.35 + phase - .025 * seconds + .58 * sin(.59 * t + phase) - .33 * cos(t);
      // Lift travels from the thick leading lip to the trailing tip. At
      // peak lift both ends clear the shoulder, leaving one free ribbon.
      part.trace(18, u => {
        const angle = a + (u - .47) * (1.38 + .19 * sin(.61 * t));
        const roll = .26 * cos(t) * (2 * u - 1);
        const scoop = .22 * sin(Math.PI * (u * 1.6 - .18) + .55 * cos(t));
        const offset = .17 + (1.03 + .10 * wobble) * lift + roll + scoop - .26 * u * u;
        const radius = Math.min(4.02, radiusAt(angle) + offset);
        return {
          x: radius * cos(angle),
          y: radius * sin(angle),
          radius: .145 + .24 * (1 - u) + .065 * sin(Math.PI * u * 2 - .8),
        };
      });
      return { shoulder: a + .82 + .1 * sin(t), swell: .34 + .08 * cos(t), blend: .52 };
    }),
  },
];
