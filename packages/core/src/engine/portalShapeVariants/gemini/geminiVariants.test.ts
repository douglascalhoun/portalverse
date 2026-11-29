import { describe, expect, it } from 'vitest';
import { variants } from './index';
import {
  bridsonRamp,
  bridsonRampDeriv,
  createTaperedArc,
  sampleTaperedArc,
  setTaperedArc,
  smaxCubic,
  sminCubic,
} from './sdfHelpers';

const CELLS = 112;
const SIDE = CELLS + 1;
const EXTENT = 4.8;
const STEP = (EXTENT * 2) / CELLS;

/** Matches OrganicPortal.ts's 3-harmonic base opening without importing PortalMetaballs. */
function testOrganicRadius(angle: number, seconds: number, phase = 0, wobble = 1): number {
  const t = seconds * 0.22;
  const bulge =
    0.11 * Math.sin(2 * angle + t + phase) +
    0.075 * Math.sin(3 * angle - t * 0.73 + phase * 1.7) +
    0.035 * Math.sin(5 * angle + t * 0.47 - phase);
  const base = 2.77 + 0.08 * (1 - Math.min(wobble, 1));
  return base + bulge * wobble;
}

/** Evaluates a variant over the exact 112x112 (+/-4.8 m) grid and reports topology & bounds. */
function analyzeGrid(
  variantIndex: number,
  seconds: number,
  phase: number,
  wobble: number,
): {
  components: number;
  maxZeroExtent: number;
  minY: number;
  hasNonFinite: boolean;
} {
  const field = variants[variantIndex].create();
  try {
    const rAt = (angle: number) => testOrganicRadius(angle, seconds, phase, wobble);
    field.update({ seconds, phase, wobble, radiusAt: rAt });

    const vals = new Float64Array(SIDE * SIDE);
    let maxZeroExtent = 0;
    let minY = Infinity;
    let hasNonFinite = false;

    for (let iy = 0; iy < SIDE; iy++) {
      const y = iy * STEP - EXTENT;
      for (let ix = 0; ix < SIDE; ix++) {
        const x = ix * STEP - EXTENT;
        const r = Math.hypot(x, y);
        const baseDistance = r - rAt(Math.atan2(y, x));
        const v = field.sample(x, y, baseDistance);
        if (!Number.isFinite(v)) hasNonFinite = true;
        vals[iy * SIDE + ix] = v;
        if (v < 0) {
          maxZeroExtent = Math.max(maxZeroExtent, Math.abs(x), Math.abs(y));
          if (y < minY) minY = y;
        }
      }
    }

    // Flood-fill 4-connected negative regions (open portal components).
    const visited = new Uint8Array(SIDE * SIDE);
    const queue = new Int32Array(SIDE * SIDE);
    let components = 0;
    for (let i = 0; i < SIDE * SIDE; i++) {
      if (vals[i] >= 0 || visited[i]) continue;
      components++;
      let head = 0;
      let tail = 0;
      visited[i] = 1;
      queue[tail++] = i;
      while (head < tail) {
        const cur = queue[head++];
        const cx = cur % SIDE;
        const cy = (cur - cx) / SIDE;
        if (cx > 0 && !visited[cur - 1] && vals[cur - 1] < 0) {
          visited[cur - 1] = 1;
          queue[tail++] = cur - 1;
        }
        if (cx + 1 < SIDE && !visited[cur + 1] && vals[cur + 1] < 0) {
          visited[cur + 1] = 1;
          queue[tail++] = cur + 1;
        }
        if (cy > 0 && !visited[cur - SIDE] && vals[cur - SIDE] < 0) {
          visited[cur - SIDE] = 1;
          queue[tail++] = cur - SIDE;
        }
        if (cy + 1 < SIDE && !visited[cur + SIDE] && vals[cur + SIDE] < 0) {
          visited[cur + SIDE] = 1;
          queue[tail++] = cur + SIDE;
        }
      }
    }

    return { components, maxZeroExtent, minY, hasNonFinite };
  } finally {
    field.dispose?.();
  }
}

describe('Gemini organic portal SDF helpers', () => {
  it('sminCubic is C2 smooth, <= min(a, b), and bridges exactly at gap < k/3', () => {
    const k = 0.78;
    // Equal positive distances d = G/2 bridge iff G < k/3 -> d < k/6.
    expect(sminCubic(k / 6 - 0.01, k / 6 - 0.01, k)).toBeLessThan(0);
    expect(sminCubic(k / 6 + 0.01, k / 6 + 0.01, k)).toBeGreaterThan(0);
    expect(sminCubic(-0.4, 0.6, k)).toBeCloseTo(-0.4, 12);

    // Verify 2nd derivative continuity across the blend boundary |a - b| = k.
    const eps = 1e-4;
    const f = (d: number) => sminCubic(d, 0, k);
    const d2Inside = (f(k - 2 * eps) - 2 * f(k - eps) + f(k)) / (eps * eps);
    const d2Outside = (f(k) - 2 * f(k + eps) + f(k + 2 * eps)) / (eps * eps);
    expect(Math.abs(d2Inside - d2Outside)).toBeLessThan(2e-3);

    // smaxCubic stays >= max(a, b).
    expect(smaxCubic(-0.2, 0.05, 0.26)).toBeGreaterThanOrEqual(0.05);
  });

  it('bridsonRamp matches its analytic derivative and has zero endpoint slopes', () => {
    expect(bridsonRamp(-0.5)).toBe(0);
    expect(bridsonRamp(0)).toBe(0);
    expect(bridsonRamp(0.5)).toBeCloseTo(0.5, 12);
    expect(bridsonRamp(1)).toBe(1);
    expect(bridsonRamp(1.5)).toBe(1);
    expect(bridsonRampDeriv(0)).toBe(0);
    expect(bridsonRampDeriv(1)).toBe(0);

    const eps = 1e-6;
    for (const s of [0.15, 0.35, 0.5, 0.72, 0.91]) {
      const fd = (bridsonRamp(s + eps) - bridsonRamp(s - eps)) / (2 * eps);
      expect(bridsonRampDeriv(s)).toBeCloseTo(fd, 5);
    }
  });

  it('sampleTaperedArc is C1 continuous across its cap rays even with spiral pitch', () => {
    const arc = createTaperedArc();
    setTaperedArc(arc, 0.4, 0.65, 3.4, 0.24, 0.34, 0.21, 0.38, 0.8);
    // Evaluate just inside vs just outside the +alpha cap ray at several radii.
    const eps = 1e-4;
    for (const r of [3.2, 3.64, 4.1]) {
      const aIn = 0.4 + 0.65 - eps;
      const aOut = 0.4 + 0.65 + eps;
      const vIn = sampleTaperedArc(Math.cos(aIn) * r, Math.sin(aIn) * r, r, arc);
      const vOut = sampleTaperedArc(Math.cos(aOut) * r, Math.sin(aOut) * r, r, arc);
      expect(Math.abs(vIn - vOut)).toBeLessThan(5e-4);
    }
  });
});

describe('Gemini organic portal shape variants', () => {
  it('exports two well-formed gemini-prefixed PortalShapeDefinitions', () => {
    expect(variants.length).toBe(2);
    const ids = new Set<string>();
    for (const variant of variants) {
      expect(variant.id.startsWith('gemini-')).toBe(true);
      expect(variant.label.length).toBeGreaterThan(3);
      expect(variant.description.length).toBeGreaterThan(10);
      expect(ids.has(variant.id)).toBe(false);
      ids.add(variant.id);
    }
    expect([...ids]).toEqual(['gemini-curl-eddies', 'gemini-tidal-coalescence']);
  });

  it('is deterministic across arbitrary time/phase/wobble seeking and isolates instances', () => {
    for (const variant of variants) {
      const a = variant.create();
      const b = variant.create();
      try {
        const poseA = {
          seconds: 17.35,
          phase: 2.1,
          wobble: 1.35,
          radiusAt: (ang: number) => testOrganicRadius(ang, 17.35, 2.1, 1.35),
        };
        const poseOther = {
          seconds: 91.2,
          phase: 4.8,
          wobble: 0.4,
          radiusAt: (ang: number) => testOrganicRadius(ang, 91.2, 4.8, 0.4),
        };

        a.update(poseA);
        const firstPass: number[] = [];
        for (let i = 0; i < 40; i++) {
          const ang = i * 2.39996;
          const r = 2.4 + (i % 8) * 0.25;
          const x = Math.cos(ang) * r;
          const y = Math.sin(ang) * r;
          firstPass.push(a.sample(x, y, r - poseA.radiusAt(ang)));
        }

        // Scramble a to another pose, update b independently, then seek a back to poseA.
        a.update(poseOther);
        b.update(poseA);
        a.update(poseA);

        for (let i = 0; i < 40; i++) {
          const ang = i * 2.39996;
          const r = 2.4 + (i % 8) * 0.25;
          const x = Math.cos(ang) * r;
          const y = Math.sin(ang) * r;
          const base = r - poseA.radiusAt(ang);
          expect(a.sample(x, y, base)).toBe(firstPass[i]);
          expect(b.sample(x, y, base)).toBe(firstPass[i]);
        }
      } finally {
        a.dispose?.();
        b.dispose?.();
      }
    }
  });

  it('retains solid r<=2.5 core, retains the whole base opening, and stays inside +-4.65 for wobble 0..2.5', () => {
    for (let vi = 0; vi < variants.length; vi++) {
      const field = variants[vi].create();
      try {
        for (const wobble of [0, 1, 2.5]) {
          for (const phase of [0, 1.4, 3.9]) {
            for (const seconds of [0, 7.5, 18.2, 31.4]) {
              const rAt = (a: number) => testOrganicRadius(a, seconds, phase, wobble);
              field.update({ seconds, phase, wobble, radiusAt: rAt });

              // 1. Solid central disk radius <= 2.5 is always open (< 0).
              for (let i = 0; i < 36; i++) {
                const ang = (i / 36) * Math.PI * 2;
                for (const r of [0, 1.25, 2.48, 2.5]) {
                  const x = Math.cos(ang) * r;
                  const y = Math.sin(ang) * r;
                  const base = r - rAt(ang);
                  expect(
                    field.sample(x, y, base),
                    `${variants[vi].id} core r=${r} w=${wobble} t=${seconds}`,
                  ).toBeLessThan(0);
                }
              }

              // 2. Entire base opening (baseDistance < -0.01) stays open (< 0).
              for (let i = 0; i < 48; i++) {
                const ang = (i / 48) * Math.PI * 2;
                const r = rAt(ang) - 0.02;
                const x = Math.cos(ang) * r;
                const y = Math.sin(ang) * r;
                expect(
                  field.sample(x, y, -0.02),
                  `${variants[vi].id} base retention w=${wobble} t=${seconds}`,
                ).toBeLessThan(0);
              }

              // 3. Outer perimeter |x| = 4.65 or |y| = 4.65 is strictly closed (> 0).
              for (let k = -24; k <= 24; k++) {
                const u = (k / 24) * 4.65;
                for (const [x, y] of [
                  [4.65, u],
                  [-4.65, u],
                  [u, 4.65],
                  [u, -4.65],
                ]) {
                  const r = Math.hypot(x, y);
                  const base = r - rAt(Math.atan2(y, x));
                  expect(
                    field.sample(x, y, base),
                    `${variants[vi].id} bound (${x},${y}) w=${wobble} t=${seconds}`,
                  ).toBeGreaterThan(0);
                }
              }
            }
          }
        }
      } finally {
        field.dispose?.();
      }
    }
  });

  it('visibly merges and separates over time without floor clipping or boundary overflow', () => {
    for (let vi = 0; vi < variants.length; vi++) {
      const componentCounts = new Set<number>();
      let lowestY = Infinity;
      let widest = 0;

      for (let t = 0; t <= 36; t += 3) {
        const res = analyzeGrid(vi, t, 1.0, 1.0);
        expect(res.hasNonFinite).toBe(false);
        expect(res.maxZeroExtent).toBeLessThan(4.65);
        componentCounts.add(res.components);
        lowestY = Math.min(lowestY, res.minY);
        widest = Math.max(widest, res.maxZeroExtent);
      }

      // Must show both single merged state and multi-piece detached states.
      expect(componentCounts.has(1), `${variants[vi].id} merged state`).toBe(true);
      expect(
        [...componentCounts].some(c => c >= 2),
        `${variants[vi].id} detached islands`,
      ).toBe(true);
      // No Y clipping: liquid eddies naturally extend below floor plane y = -2.85.
      expect(lowestY, `${variants[vi].id} below-floor extent`).toBeLessThan(-3.0);
      expect(widest).toBeLessThan(4.55);
    }
  });

  it('maintains smooth bounded gradients with no culling discontinuities even at wobble = 2.5', () => {
    const eps = 0.02;
    for (const variant of variants) {
      const field = variant.create();
      try {
        for (const wobble of [1.0, 2.5]) {
          const rAt = (a: number) => testOrganicRadius(a, 8, 1.0, wobble);
          field.update({ seconds: 8, phase: 1.0, wobble, radiusAt: rAt });

          // Sample dense rings across the halo where zero contours live.
          for (let i = 0; i < 72; i++) {
            const ang = (i / 72) * Math.PI * 2;
            for (const r of [2.9, 3.4, 3.9, 4.35]) {
              const x = Math.cos(ang) * r;
              const y = Math.sin(ang) * r;
              const v0 = field.sample(x, y, r - rAt(ang));
              const x1 = x + eps;
              const r1 = Math.hypot(x1, y);
              const v1 = field.sample(x1, y, r1 - rAt(Math.atan2(y, x1)));
              // Only near the contour zone (|v| < 0.8) where culling could ever matter.
              if (Math.abs(v0) < 0.8 && Math.abs(v1) < 0.8) {
                const slope = Math.abs(v1 - v0) / eps;
                expect(slope, `${variant.id} slope w=${wobble} r=${r}`).toBeLessThan(4.5);
              }
            }
          }
        }
      } finally {
        field.dispose?.();
      }
    }
  });
});
