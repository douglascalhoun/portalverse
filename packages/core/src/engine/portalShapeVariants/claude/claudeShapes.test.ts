import { describe, expect, it } from 'vitest';
import { organicPortalRadius } from '../../OrganicPortal';
import type { PortalShapeDefinition, PortalShapeField } from '../types';
import { fastAtan2, smoothUnion, smoothUnionReach } from './fieldKit';
import { variants } from './index';
import { galaxyWhirlpoolStyle } from './galaxyWhirlpool';
import { tidalTailStyle } from './tidalTail';

// The parent mesher's grid: 113² samples over ±4.8 m.
const CELLS = 112, SIDE = CELLS + 1, EXTENT = 4.8, STEP = EXTENT * 2 / CELLS;

function pose(field: PortalShapeField, seconds: number, phase: number, wobble: number) {
  const radiusAt = (angle: number) => organicPortalRadius(angle, seconds, phase, wobble);
  field.update({ seconds, phase, wobble, radiusAt });
  return (x: number, y: number) => field.sample(x, y, Math.hypot(x, y) - radiusAt(Math.atan2(y, x)));
}
function grid(sample: (x: number, y: number) => number): Float64Array {
  const values = new Float64Array(SIDE * SIDE);
  for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) values[y * SIDE + x] = sample(x * STEP - EXTENT, y * STEP - EXTENT);
  return values;
}
/** Open islands (4-connected negative nodes) and closed holes (positive nodes cut off from the border). */
function topology(values: Float64Array) {
  const neighbours = (j: number) => {
    const x = j % SIDE, y = Math.floor(j / SIDE);
    return [x > 0 ? j - 1 : -1, x < CELLS ? j + 1 : -1, y > 0 ? j - SIDE : -1, y < CELLS ? j + SIDE : -1];
  };
  const flood = (seen: Uint8Array, start: number, inside: boolean) => {
    let size = 0; const stack = [start]; seen[start] = 1;
    while (stack.length) {
      const j = stack.pop()!; size++;
      for (const k of neighbours(j)) if (k >= 0 && !seen[k] && (values[k] < 0) === inside) { seen[k] = 1; stack.push(k); }
    }
    return size;
  };
  const islands: number[] = [], seen = new Uint8Array(values.length);
  for (let i = 0; i < values.length; i++) if (values[i] < 0 && !seen[i]) islands.push(flood(seen, i, true));
  const outside = new Uint8Array(values.length);
  for (let i = 0; i < SIDE; i++) for (const j of [i, CELLS * SIDE + i, i * SIDE, i * SIDE + CELLS])
    if (values[j] >= 0 && !outside[j]) flood(outside, j, false);
  let holes = 0;
  for (let i = 0; i < values.length; i++) if (values[i] >= 0 && !outside[i]) holes++;
  return { islands, holes };
}

const byId = new Map(variants.map(v => [v.id, v] as [string, PortalShapeDefinition]));

describe('Claude portal silhouettes', () => {
  it('registers two named, prefixed variants', () => {
    expect(variants.map(v => v.id)).toEqual(['claude-galaxy-whirlpool', 'claude-tidal-tail']);
    for (const v of variants) {
      expect(v.id.startsWith('claude-')).toBe(true);
      expect(v.label.length).toBeGreaterThan(0);
      expect(v.description.length).toBeGreaterThan(20);
    }
  });

  it('uses a normalised, rigid smooth union and an accurate atan2', () => {
    expect(smoothUnion(-.3, .6, .14)).toBe(-.3);                 // further apart than the reach: exact min
    expect(smoothUnion(.1, .1, .14)).toBeCloseTo(.1 - .14, 10);   // k is the largest thickening
    expect(smoothUnion(.13, .13, .14)).toBeLessThan(0);           // a 26 cm gap bridges with k = .14
    expect(smoothUnion(.5, .5 + smoothUnionReach(.14), .14)).toBe(.5);
    for (let i = 0; i < 2000; i++) {
      const y = Math.sin(i * 1.7) * 4, x = Math.cos(i * 2.3) * 4;
      let e = Math.abs(fastAtan2(y, x) - Math.atan2(y, x)); e = Math.min(e, Math.PI * 2 - e);
      expect(e).toBeLessThan(2e-5);
    }
  });

  it('keeps the core open, retains the base opening, stays inside the window', () => {
    for (const v of variants) {
      const field = v.create();
      for (const wobble of [0, .5, 1, 1.75, 2.5]) for (const seconds of [0, 7.3, 19, 44.6, 101, 1234.5]) {
        const phase = seconds % 6.2;
        const sample = pose(field, seconds, phase, wobble);
        const radiusAt = (angle: number) => organicPortalRadius(angle, seconds, phase, wobble);
        for (let i = 0; i < 400; i++) {
          const angle = i * 2.39996, r = 2.49 * Math.sqrt((i + .5) / 400);
          expect(sample(Math.cos(angle) * r, Math.sin(angle) * r), `${v.id} core`).toBeLessThan(0);
          const R = 1.5 + 3.3 * ((i * .618) % 1), x = Math.cos(angle) * R, y = Math.sin(angle) * R;
          const base = R - radiusAt(Math.atan2(y, x));
          const value = field.sample(x, y, base);
          expect(Number.isFinite(value)).toBe(true);
          expect(value, `${v.id} keeps base`).toBeLessThanOrEqual(base + 1e-9);
        }
        for (let i = 0; i <= 200; i++) {
          const s = -4.65 + 9.3 * i / 200;
          for (const [x, y] of [[s, 4.65], [s, -4.65], [4.65, s], [-4.65, s]]) expect(sample(x, y), `${v.id} edge`).toBeGreaterThan(0);
        }
      }
    }
  });

  it('is a deterministic function of the pose (no hidden state)', () => {
    for (const v of variants) {
      const a = v.create(), b = v.create();
      const reference = grid(pose(a, 61.2, 2.4, 1.3));
      pose(b, 13, .4, 2.2); grid(pose(b, 300, 5, .7));
      const again = grid(pose(b, 61.2, 2.4, 1.3));
      expect(again).toEqual(reference);
    }
  });

  it('is exactly the round base opening at zero wobble', () => {
    for (const v of variants) {
      const field = v.create();
      for (const seconds of [0, 33, 77]) {
        const radiusAt = (angle: number) => organicPortalRadius(angle, seconds, 1, 0);
        field.update({ seconds, phase: 1, wobble: 0, radiusAt });
        for (let i = 0; i < 500; i++) {
          const angle = i * 2.39996, R = 2.6 + 1.8 * ((i * .618) % 1), x = Math.cos(angle) * R, y = Math.sin(angle) * R;
          const base = R - radiusAt(angle);
          if (Math.abs(base) > .02) expect(field.sample(x, y, base) < 0).toBe(base < 0);
        }
      }
    }
  });

  it('peels and reconnects: detached windows appear, no enclosed holes, no grid specks', () => {
    for (const v of variants) {
      const field = v.create(), counts = new Set<number>();
      for (const phase of [1, 4.2]) for (let t = 0; t <= 120; t += .5) {
        const { islands, holes } = topology(grid(pose(field, t, phase, 1)));
        counts.add(islands.length);
        expect(holes, `${v.id} t=${t} phase=${phase}`).toBe(0);
        expect(Math.min(...islands), `${v.id} t=${t} phase=${phase}`).toBeGreaterThan(40);
      }
      expect(counts.has(1) && counts.has(2), v.id).toBe(true);
    }
  }, 15000); // ~12 million field samples; allow headroom alongside the full suite.

  it('moves continuously, including across peel-cycle boundaries', () => {
    const periods: Record<string, number> = {
      'claude-galaxy-whirlpool': galaxyWhirlpoolStyle.peel.period, 'claude-tidal-tail': tidalTailStyle.peel.period };
    for (const [id, period] of Object.entries(periods)) {
      const field = byId.get(id)!.create(), phase = 2;
      // Cycle boundaries are where seconds / period + phase · 0.37 is an integer.
      const times = [3, 17.5, 40, 66.6, ...[1, 2, 3].map(n => (n - phase * .37) * period)];
      for (const t of times) {
        const before = grid(pose(field, t - 1 / 120, phase, 1)), after = grid(pose(field, t + 1 / 120, phase, 1));
        // A pop would flip grid nodes far from the contour; smooth motion only flips ones
        // closer than a grid cell (8.6 cm). The zip fronts are the fastest parts, ~2 m/s peak.
        for (let i = 0; i < before.length; i++) if ((before[i] < 0) !== (after[i] < 0)) {
          expect(Math.abs(before[i]), `${id} t=${t}`).toBeLessThan(.06);
          expect(Math.abs(after[i]), `${id} t=${t}`).toBeLessThan(.06);
        }
      }
    }
  });
});
