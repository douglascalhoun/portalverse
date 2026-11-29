import type { PortalShapeField, PortalShapePose } from '../types';
import { TAU, fastAtan2, hash01, mix, skewedLobe, smoothUnion, smoothUnionReach, smoothstep, wrapAngle } from './fieldKit';

/* One field for both Claude galaxy silhouettes:
 *   min(r - 2.5, smin(smin(base, shoulders), bands)).
 * Shoulders are a rigidly rotating, trailing pattern (Lin & Shu's density wave:
 * the pattern turns without winding up). Each shoulder trails a tapered arm, a
 * band hugging the rim. Arms can peel off tail-first, fall behind their shoulder
 * (differential rotation, as in Toomre & Toomre's tidal tails) and zip back on
 * root-first. Optionally the peeling arm sheds its tail: a crescent fragment that
 * condenses there, stays out when the arm zips home, drifts, then zips back on. */

const DIR = -1;             // pattern turns clockwise in the portal's local frame
const CORE = 2.5;           // always-open disk
const ENVELOPE = 2.56;      // shoulder envelope's resting radius (inside the base opening)
const CALM_ENVELOPE = 2.2;  // ...lowered near zero wobble, out of blend reach of the round base
const SHEAR_RADIUS = 2.8;   // radius where the trailing shear is zero
const MAX_LEAN = .62;       // cap on shear · dR/dψ, so a shoulder never overhangs itself
const CAP = 4.38;           // outer-edge limit for bands; the mesher's window ends at ±4.8
const TIP = .085;           // rounded tip radius: thinner needles alias on the 8.6 cm grid
const HIDDEN = .8;          // distance offset that puts a vanishing band out of blend reach
const TABLE = 1024, ARC = 64;

export interface WhirlpoolStyle {
  spin: number;             // pattern angular speed, rad/s at 1× portal speed
  shear: number;            // rad per metre: outer parts of a shoulder lag behind
  bodyBlend: number; armBlend: number;
  /** Heights in metres at wobble 1; lead/trail widths in radians. */
  shoulders: Array<{ at: number; height: number; lead: number; trail: number; breathe: number }>;
  /** One arm per entry, rooted on that shoulder's trailing flank. `rest` is how
   * much of the arm's width shows beyond the rim while attached (0..2). */
  arms: Array<{ shoulder: number; span: number; thickness: number; rest: number }>;
  /** Peel events: at most one per cycle, so never two arms at once. Within a cycle
   * the tail lifts over `lift` and the arm zips back on over `zip` (cycle fractions). */
  peel: { period: number; duty: number; gap: number; lag: number; weights: number[]; salt: number;
    lift: [number, number]; zip: [number, number] };
  /** Optional: when `arm` peels, the part beyond `from` (0..1 along it) is shed. */
  shed?: { arm: number; from: number; thickness: number; lag: number };
}

/** A tapered band along the rim, tabulated by angle from its root. */
interface Band {
  on: boolean; root: number; span: number; tip: number; fade: number; blend: number; reach: number; minR: number; maxR: number;
  rc: Float64Array; w: Float64Array; ax: number; ay: number; bx: number; by: number;
}
const band = (): Band => ({ on: false, root: 0, span: 1, tip: 0, fade: 0, blend: 0, reach: 0, minR: 0, maxR: 0,
  rc: new Float64Array(ARC + 1), w: new Float64Array(ARC + 1), ax: 0, ay: 0, bx: 0, by: 0 });

export class WhirlpoolField implements PortalShapeField {
  private readonly env = new Float64Array(TABLE + 1);
  private readonly slope = new Float64Array(TABLE + 1);
  private readonly bands: Band[];
  private readonly bodyReach: number;
  private pattern = 0;
  private shear = 0;
  private outer = 0;
  private envelopeOuter = 0;

  constructor(private readonly style: WhirlpoolStyle) {
    // Arms first, then the shed fragment (if any).
    this.bands = Array.from({ length: style.arms.length + (style.shed ? 1 : 0) }, band);
    this.bodyReach = smoothUnionReach(style.bodyBlend);
  }

  private envelopeAt(psi: number): number {
    const t = (wrapAngle(psi) + Math.PI) / TAU * TABLE;
    const i = Math.min(Math.floor(t), TABLE - 1), f = t - i;
    return this.env[i] + (this.env[i + 1] - this.env[i]) * f;
  }

  /** Outer radius of base ∪ shoulders at pattern angle ψ, including the bulge
   * their smooth union adds where they cross. */
  private bodyAt(psi: number, radiusAt: (angle: number) => number): number {
    const base = radiusAt(this.pattern + DIR * psi);
    let body = Math.max(base, this.envelopeAt(psi + this.shear * (base - SHEAR_RADIUS)));
    body = Math.max(base, this.envelopeAt(psi + this.shear * (body - SHEAR_RADIUS)));
    return body + this.style.bodyBlend;
  }

  update({ seconds, phase, wobble, radiusAt }: PortalShapePose): void {
    const style = this.style;
    const w = Math.min(Math.max(wobble, 0), 2.5);
    // Linear up to the default wobble, then softer so 250% stays inside the window.
    const amp = w <= 1 ? w : 1 + .55 * (w - 1);
    this.pattern = phase + DIR * style.spin * seconds;
    let maxSlope = 1e-6, envMax = 0;
    const rest = mix(CALM_ENVELOPE, ENVELOPE, smoothstep(0, .5, amp));
    const heights = style.shoulders.map((s, i) =>
      amp * s.height * (.86 + .14 * Math.sin(seconds * s.breathe + phase * (1 + i * .7) + i * 1.9)));
    for (let i = 0; i <= TABLE; i++) {
      const psi = -Math.PI + i / TABLE * TAU;
      let radius = rest;
      for (let j = 0; j < heights.length; j++) {
        const s = style.shoulders[j];
        radius += heights[j] * skewedLobe(wrapAngle(psi - s.at), s.lead, s.trail);
      }
      this.env[i] = radius; envMax = Math.max(envMax, radius);
    }
    const step = TAU / TABLE;
    for (let i = 0; i <= TABLE; i++) {
      this.slope[i] = (this.env[(i + 1) % TABLE] - this.env[(i + TABLE - 1) % TABLE]) / (2 * step);
      maxSlope = Math.max(maxSlope, Math.abs(this.slope[i]));
    }
    this.shear = Math.min(style.shear * (1 + .22 * Math.sin(seconds * .071 + phase * 1.3)), MAX_LEAN / maxSlope);
    this.envelopeOuter = envMax;
    let outer = envMax;
    for (let i = 0; i < 64; i++) outer = Math.max(outer, radiusAt(i / 64 * TAU));
    for (const b of this.bands) b.on = false;
    // Bands shrink away smoothly as wobble approaches zero (a calm, round opening).
    const presence = smoothstep(0, .35, amp);
    if (presence > 1e-4) {
      const { period, duty, weights, salt } = style.peel;
      const clock = seconds / period + phase * .37;
      const cycle = Math.floor(clock), c = clock - cycle;
      let pick = -1;
      if (hash01(cycle, salt) < duty) {
        let roll = hash01(cycle, salt + 1);
        pick = 0;
        while (pick < weights.length - 1 && (roll -= weights[pick]) >= 0) pick++;
      }
      style.arms.forEach((_, i) => this.arm(this.bands[i], i, i === pick ? c : 0, cycle, amp, presence, radiusAt));
      if (style.shed && style.shed.arm === pick) this.shed(this.bands[style.arms.length], c, cycle, amp, presence, radiusAt);
      for (const b of this.bands) if (b.on) outer = Math.max(outer, b.maxR);
    }
    this.outer = outer + .3;
  }

  // Peel timeline, shared by an arm and its shed fragment. `c` in [0, 1); 0 is resting.
  private peelGap(cycle: number, amp: number): number {
    const peel = this.style.peel;
    return peel.gap * (.85 + .3 * hash01(cycle, peel.salt + 2)) * (.6 + .4 * Math.min(amp, 1.6));
  }
  private peelLag(cycle: number): number {
    const peel = this.style.peel;
    return peel.lag * (.8 + .4 * hash01(cycle, peel.salt + 3));
  }
  /** Lag builds while the arm lifts and floats. */
  private lagIn(c: number): number {
    const { lift, zip } = this.style.peel;
    return smoothstep(lift[0] + .05, zip[0] - .05, c);
  }
  private liftFront(c: number): number {
    const [a, b] = this.style.peel.lift;
    return 1.3 - 1.9 * smoothstep(a, b, c);
  }
  /** Where an arm starts, in the pattern frame: on its shoulder's trailing flank
   * (the crest leans with the shear), so the arm continues the outline backwards. */
  private armRoot(index: number): number {
    return this.style.shoulders[this.style.arms[index].shoulder].at - this.shear * (3.1 - SHEAR_RADIUS) - .22;
  }
  private static detach(front: number, u: number): number { return smoothstep(front - .28, front + .28, u); }

  /** Fills a band from root angle ψ0 (pattern frame) along `span`; `profile(u)`
   * returns [half-width, attached 0..1, detached gap] at u ∈ [0, 1]. */
  private fill(b: Band, psi0: number, span: number, tip: number, rest: number, blend: number,
    radiusAt: (angle: number) => number, profile: (u: number) => [number, number, number]): void {
    b.on = true; b.root = this.pattern + DIR * psi0; b.span = span; b.tip = tip;
    b.blend = blend; b.reach = smoothUnionReach(blend);
    let minR = Infinity, maxR = 0;
    for (let i = 0; i <= ARC; i++) {
      const u = i / ARC;
      const body = this.bodyAt(psi0 - u * span, radiusAt);
      const [width, attached, gap] = profile(u);
      let inner = body + mix(gap, -(2 - rest) * width - .02, attached), half = width;
      // Near the window edge, thin the band rather than closing its gap.
      if (inner + 2 * half > CAP) half = Math.max(tip, (CAP - inner) / 2);
      inner = Math.min(inner, CAP - 2 * half);
      b.rc[i] = inner + half; b.w[i] = half;
      minR = Math.min(minR, inner); maxR = Math.max(maxR, inner + 2 * half);
    }
    const end = b.root - DIR * span;
    b.ax = Math.cos(b.root) * b.rc[0]; b.ay = Math.sin(b.root) * b.rc[0];
    b.bx = Math.cos(end) * b.rc[ARC]; b.by = Math.sin(end) * b.rc[ARC];
    b.minR = minR; b.maxR = maxR;
  }

  private arm(b: Band, index: number, c: number, cycle: number, amp: number, presence: number,
    radiusAt: (angle: number) => number): void {
    const def = this.style.arms[index], { zip } = this.style.peel;
    const thick = def.thickness * Math.sqrt(Math.min(amp, 1.6)) * presence ** .6;
    const gap = this.peelGap(cycle, amp), tip = TIP * presence;
    // Lag returns as the arm zips back on.
    const lag = this.peelLag(cycle) * (this.lagIn(c) - smoothstep(zip[0] + .02, Math.min(.95, zip[1] + .11), c));
    // Peel front runs from the free tail (u = 1) to the root (u = 0); the arm floats;
    // then it zips back on root-first. The attached part is always a prefix of the
    // arc, so the slit stays open at the tail and never encloses a hole.
    const front = Math.max(this.liftFront(c), -.6 + 1.9 * smoothstep(zip[0], zip[1], c));
    b.fade = HIDDEN * (1 - smoothstep(0, .4, presence));
    this.fill(b, this.armRoot(index) - lag, def.span, tip, def.rest, this.style.armBlend, radiusAt, u => [
      Math.max(thick * Math.sin(Math.PI * u ** .8) ** .55, tip),
      1 - WhirlpoolField.detach(front, u),
      gap * (.8 + .5 * u),
    ]);
  }

  /** The shed fragment covers the arm beyond `from`. It condenses there as the arm
   * peels and keeps the arm's peak lag, so when the arm zips home and slides forward
   * the fragment is left out (pinched off by the differential rotation). It drifts
   * further back, then zips back on head-first and melts into the rim. */
  private shed(b: Band, c: number, cycle: number, amp: number, presence: number,
    radiusAt: (angle: number) => number): void {
    const cfg = this.style.shed!, def = this.style.arms[cfg.arm], { lift, zip } = this.style.peel;
    const grow = smoothstep(lift[0], lift[1], c) * (1 - smoothstep(.9, 1, c));
    if (grow <= 1e-4) return;
    const thick = cfg.thickness * Math.sqrt(Math.min(amp, 1.6)) * presence ** .6 * grow;
    const tip = TIP * presence * Math.min(1, grow * 3);
    const gap = this.peelGap(cycle, amp), drift = .1 * smoothstep(zip[0], .75, c);
    // As the arm zips home under it, lift clear of the arm's resting protrusion too.
    const armThick = def.thickness * Math.sqrt(Math.min(amp, 1.6)) * presence ** .6;
    const clear = def.rest * smoothstep(zip[0], zip[0] + .08, c);
    const lag = this.peelLag(cycle) * this.lagIn(c) + cfg.lag * smoothstep(zip[0] - .02, .8, c);
    const lifted = this.liftFront(c), home = -.6 + 1.9 * smoothstep(.76, .92, c);
    const span = def.span * (1 - cfg.from);
    // Until the arm starts home the fragment *is* its tail: same width, hard union,
    // so it adds nothing (a smooth union would thicken the arm inwards and could
    // pinch its slit). Then it blends normally and swells into its own crescent.
    const own = smoothstep(zip[0] - .02, zip[0] + .1, c);
    b.fade = HIDDEN * (1 - smoothstep(0, .4, presence * grow));
    this.fill(b, this.armRoot(cfg.arm) - lag - cfg.from * def.span, span, tip, def.rest, this.style.armBlend * own, radiusAt, u => {
      const along = cfg.from + (1 - cfg.from) * u; // position along the parent arm
      const armWidth = Math.max(armThick * Math.sin(Math.PI * along ** .8) ** .55, tip);
      return [
        Math.max(mix(Math.min(armWidth, thick * Math.sin(Math.PI * u ** .85) ** .6), thick * Math.sin(Math.PI * u ** .85) ** .6, own), tip),
        Math.max(1 - WhirlpoolField.detach(lifted, along), 1 - WhirlpoolField.detach(home, u)),
        gap * (.8 + .5 * along) + drift + clear * armThick * Math.sin(Math.PI * along ** .8) ** .55,
      ];
    });
  }

  sample(x: number, y: number, baseDistance: number): number {
    const r = Math.sqrt(x * x + y * y);
    // Nothing reaches inside the core, and nothing reaches past `outer`.
    if (r < CORE - .2) return Math.min(baseDistance, r - CORE);
    if (r > this.outer) return Math.min(baseDistance, r - this.outer + .3);
    const theta = fastAtan2(y, x);
    let field = baseDistance;
    if (r < this.envelopeOuter + this.bodyReach + .05) {
      const psi = DIR * (theta - this.pattern) + this.shear * (r - SHEAR_RADIUS);
      const t = (wrapAngle(psi) + Math.PI) / TAU * TABLE;
      const i = Math.min(Math.floor(t), TABLE - 1), f = t - i;
      const radius = this.env[i] + (this.env[i + 1] - this.env[i]) * f;
      const slope = this.slope[i] + (this.slope[i + 1] - this.slope[i]) * f;
      // Radial offset → approximate Euclidean distance (keeps blend widths honest).
      const a = 1 - this.shear * slope, b = slope / r;
      field = smoothUnion(field, (r - radius) / Math.sqrt(a * a + b * b), this.style.bodyBlend);
    } else field = Math.min(field, r - this.envelopeOuter);
    for (const b of this.bands) {
      if (!b.on || Math.max(b.minR - r, r - b.maxR) + b.fade - field >= b.reach) continue; // exact skip
      const u = -wrapAngle(DIR * (theta - b.root)) / b.span;
      let d: number;
      if (u >= 0 && u <= 1) {
        const t = u * ARC, i = Math.min(Math.floor(t), ARC - 1), f = t - i;
        d = Math.abs(r - (b.rc[i] + (b.rc[i + 1] - b.rc[i]) * f)) - (b.w[i] + (b.w[i + 1] - b.w[i]) * f);
      } else {
        const ax = x - b.ax, ay = y - b.ay, bx = x - b.bx, by = y - b.by;
        d = Math.sqrt(Math.min(ax * ax + ay * ay, bx * bx + by * by)) - b.tip;
      }
      field = smoothUnion(field, d + b.fade, b.blend);
    }
    return Math.min(field, r - CORE);
  }
}
