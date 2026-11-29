/** Small, allocation-free helpers for the Claude portal silhouettes. Kept local
 * (not imported from portalMetaballs.ts) so the variant catalog has no cycle. */
export const TAU = Math.PI * 2;
const HALF_PI = Math.PI / 2;
const CIRCULAR = 1 / (1 - Math.SQRT1_2);
const B2 = 13 / 4 - 4 * Math.SQRT1_2, B3 = 3 / 4 - Math.SQRT1_2;

/** Inigo Quilez's polynomial approximation of the circular smooth minimum
 * (iquilezles.org/articles/smin). Normalised: `k` is the most the blend can
 * thicken either shape, in metres. Rigid, so shapes further apart than
 * about 3.4k are untouched, and conservative (never overestimates distance). */
export function smoothUnion(a: number, b: number, k: number): number {
  if (k <= 1e-6) return Math.min(a, b);
  const kk = k * CIRCULAR;
  const h = Math.max(kk - Math.abs(a - b), 0) / kk;
  return Math.min(a, b) - kk * h * h * (h * B3 * (h - 4) + B2);
}
/** Difference in distance beyond which smoothUnion returns exactly min(a, b). */
export const smoothUnionReach = (k: number) => k * CIRCULAR;

/** atan2 via Abramowitz & Stegun 4.4.49 (error about 1e-5 rad, 0.05 mm
 * at the field edge); cheaper than Math.atan2 on the 13k-sample hot path. */
export function fastAtan2(y: number, x: number): number {
  const ax = Math.abs(x), ay = Math.abs(y), mx = Math.max(ax, ay);
  if (mx === 0) return 0;
  const a = Math.min(ax, ay) / mx, s = a * a;
  let r = a * (.999866 + s * (-.3302995 + s * (.180141 + s * (-.085133 + s * .0208351))));
  if (ay > ax) r = HALF_PI - r;
  if (x < 0) r = Math.PI - r;
  return y < 0 ? -r : r;
}

/** Wraps an angle to [-π, π). */
export const wrapAngle = (a: number) => a - TAU * Math.floor((a + Math.PI) / TAU);
export const clamp01 = (x: number) => x < 0 ? 0 : x > 1 ? 1 : x;
export const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Integer hash to [0, 1): identical on every JS engine, unlike sin-based hashes. */
export function hash01(n: number, salt: number): number {
  let h = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(salt | 0, 0xc2b2ae35);
  h ^= h >>> 16; h = Math.imul(h, 0x7feb352d);
  h ^= h >>> 15; h = Math.imul(h, 0x846ca68b);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Smooth asymmetric bump on the circle: 1 at ψ = 0, gentle on the leading
 * side (ψ > 0), steeper on the trailing side, exactly 0 at ±π. */
export function skewedLobe(psi: number, lead: number, trail: number): number {
  const s = psi >= 0 ? lead : trail;
  const floor = Math.exp(-Math.PI * Math.PI / (2 * Math.max(lead, trail) ** 2));
  return Math.max(0, (Math.exp(-psi * psi / (2 * s * s)) - floor) / (1 - floor));
}
