/**
 * Owned 2D signed-distance, C2 smooth-blend, Bridson boundary-ramp, and
 * Hermite-capped curved-arc helpers for Gemini organic portal shape variants.
 *
 * Self-contained (no import from portalMetaballs.ts) to avoid circular catalog
 * imports and keep the ~13k samples/pose hot path allocation-free.
 */

/**
 * Inigo Quilez C2 cubic polynomial smooth minimum.
 * Blends `a` and `b` within |a - b| < k while preserving continuous value,
 * first derivative, and second derivative across the blend boundary.
 * Always satisfies sminCubic(a, b, k) <= min(a, b), and bridges two surfaces
 * separated by gap G once G < k / 3.
 */
export function sminCubic(a: number, b: number, k: number): number {
  const h = Math.max(k - Math.abs(a - b), 0);
  return Math.min(a, b) - (h * h * h) / (6 * k * k);
}

/**
 * Dual C2 cubic polynomial smooth maximum: smaxCubic(a, b, k) >= max(a, b).
 * Acts as a smooth outer containment cushion so contours never clip the
 * marching grid boundary.
 */
export function smaxCubic(a: number, b: number, k: number): number {
  const h = Math.max(k - Math.abs(a - b), 0);
  return Math.max(a, b) + (h * h * h) / (6 * k * k);
}

/** Smooth soft upper cap: stays near `x` well below `cap`, never exceeds `cap`. */
export function softCap(x: number, cap: number, k: number): number {
  return sminCubic(x, cap, k);
}

/**
 * Bridson, Houriham & Nordenstam (SIGGRAPH 2007) C2 quintic boundary ramp
 * remapped from [-1, 1] to [0, 1]:
 *   0.5 + 0.5 * (15/8 u - 10/8 u^3 + 3/8 u^5), u = 2s - 1
 * which simplifies algebraically to s^3 * (10 - 15s + 6s^2).
 * Has zero 1st and 2nd derivatives at both s = 0 and s = 1.
 */
export function bridsonRamp(s: number): number {
  if (s <= 0) return 0;
  if (s >= 1) return 1;
  return s * s * s * (10 + s * (-15 + 6 * s));
}

/**
 * Exact analytic derivative of `bridsonRamp(s)` with respect to `s`:
 *   30 * s^2 * (1 - s)^2.
 * Needed to evaluate the exact divergence-free curl of a boundary-ramped
 * streamfunction W(r) * psi(x, y).
 */
export function bridsonRampDeriv(s: number): number {
  if (s <= 0 || s >= 1) return 0;
  const t = 1 - s;
  return 30 * s * s * t * t;
}

/**
 * Precomputed data for an analytic curved, spiraled, asymmetrically tapered
 * arc SDF (single continuous primitive — zero capsule segmentation).
 */
export interface TaperedArcData {
  cosA: number;
  sinA: number;
  alpha: number;
  invAlpha: number;
  cosHalf: number;
  sinHalf: number;
  r0: number;
  pitch: number;
  rBase: number;
  rBelly: number;
  rSkew: number;
  rHead: number;
  rTail: number;
  headX: number;
  headY: number;
  tailX: number;
  tailY: number;
  rMinBound: number;
  rMaxBound: number;
}

export function createTaperedArc(): TaperedArcData {
  return {
    cosA: 1, sinA: 0, alpha: 1, invAlpha: 1, cosHalf: 0.5, sinHalf: 0.86,
    r0: 3.3, pitch: 0, rBase: 0.24, rBelly: 0.1, rSkew: 0.06,
    rHead: 0.3, rTail: 0.18, headX: 0, headY: 0, tailX: 0, tailY: 0,
    rMinBound: 2.0, rMaxBound: 4.5,
  };
}

export function setTaperedArc(
  out: TaperedArcData,
  centerAngle: number,
  halfAngle: number,
  r0: number,
  pitch: number,
  rHead: number,
  rTail: number,
  rMid: number,
  pad: number,
): void {
  const cosA = Math.cos(centerAngle);
  const sinA = Math.sin(centerAngle);
  const cosHalf = Math.cos(halfAngle);
  const sinHalf = Math.sin(halfAngle);
  const rBase = 0.5 * (rHead + rTail);
  const rSkew = 0.5 * (rHead - rTail);
  const rBelly = rMid - rBase;
  const rEndHead = r0 + pitch;
  const rEndTail = r0 - pitch;
  out.cosA = cosA;
  out.sinA = sinA;
  out.alpha = halfAngle;
  out.invAlpha = 1 / Math.max(halfAngle, 1e-5);
  out.cosHalf = cosHalf;
  out.sinHalf = sinHalf;
  out.r0 = r0;
  out.pitch = pitch;
  out.rBase = rBase;
  out.rBelly = rBelly;
  out.rSkew = rSkew;
  out.rHead = rHead;
  out.rTail = rTail;
  out.headX = rEndHead * cosHalf;
  out.headY = rEndHead * sinHalf;
  out.tailX = rEndTail * cosHalf;
  out.tailY = -rEndTail * sinHalf;
  const maxThick = Math.max(rHead, rTail, rMid) + pad;
  out.rMinBound = Math.min(rEndHead, rEndTail) - maxThick;
  out.rMaxBound = Math.max(rEndHead, rEndTail) + maxThick;
}

/**
 * Evaluates the tapered spiraled arc SDF at point (x, y) whose distance from
 * origin is `r`. Uses Hermite-flat cubic profile s(u) = 1.5u - 0.5u^3 and
 * quartic belly (1 - u^2)^2 so both spine radius and thickness have zero slope
 * at u = +-1, giving exact C1 tangency across both rounded end caps.
 */
export function sampleTaperedArc(x: number, y: number, r: number, arc: TaperedArcData): number {
  const lx = x * arc.cosA + y * arc.sinA;
  const ly = -x * arc.sinA + y * arc.cosA;
  const ay = Math.abs(ly);
  if (arc.sinHalf * lx > arc.cosHalf * ay) {
    const u = Math.atan2(ly, lx) * arc.invAlpha;
    const u2 = u * u;
    const hermite = u * (1.5 - 0.5 * u2);
    const bell = (1 - u2) * (1 - u2);
    const rCenter = arc.r0 + arc.pitch * hermite;
    const thick = arc.rBase + arc.rBelly * bell + arc.rSkew * hermite;
    return Math.abs(r - rCenter) - thick;
  }
  if (ly >= 0) {
    const dx = lx - arc.headX;
    const dy = ly - arc.headY;
    return Math.sqrt(dx * dx + dy * dy) - arc.rHead;
  }
  const dx = lx - arc.tailX;
  const dy = ly - arc.tailY;
  return Math.sqrt(dx * dx + dy * dy) - arc.rTail;
}
