import type { PortalShapeField, PortalShapePose } from '../types';
import {
  bridsonRamp,
  bridsonRampDeriv,
  createTaperedArc,
  sampleTaperedArc,
  setTaperedArc,
  smaxCubic,
  sminCubic,
  softCap,
  type TaperedArcData,
} from './sdfHelpers';

/**
 * Variant 1: "Gemini · Curl eddies"
 *
 * Divergence-free 2D curl-noise domain warp (Bridson, Houriham & Nordenstam,
 * SIGGRAPH 2007) combining low-frequency harmonic streamfunction modes with
 * two counter-rotating regularized Gaussian (Lamb-Oseen-like) vortex eddies,
 * modulated by a wide-plateau C2 quintic radial window W(r) BEFORE taking the
 * analytic curl:
 *   - W(r) = 0 inside r <= 2.00 (solid core untouched),
 *   - W(r) = 1 with W'(r) = 0 across the active eddy halo r in [2.75, 4.10]
 *     (zero boundary-shear distortion across droplets or crescent caps),
 *   - W(r) -> 0 smoothly across [4.10, 4.82] (gentle tangential containment).
 *
 * Inside the curl-advected domain, one sweeping asymmetric crescent eddy and
 * three unequal, streamline-curved liquid teardrops (Hermite-capped tapered
 * spiral arcs with plump leading heads and inward-trailing tails) orbit calmly
 * and breathe across generous C2 cubic smooth unions (Inigo Quilez), producing
 * smooth comma droplets, dark coves, catenoid necks, and clean calving.
 */

const CORE_RADIUS = 2.51;
const OUTER_LIMIT = 4.56;
const OUTER_CUSHION = 0.26;
const FAST_OUTSIDE_R = 4.63;
const FAST_OUTSIDE_R2 = FAST_OUTSIDE_R * FAST_OUTSIDE_R;

// Wide gentle outer ramp keeps |W'(r) * psi| modest everywhere while preserving
// exact divergence-free curl(W(r) * psi) and W'(r) = 0 across [2.75, 4.10].
const WIN_IN0 = 2.00;
const WIN_IN1 = 2.75;
const WIN_INV_IN = 1 / (WIN_IN1 - WIN_IN0);
const WIN_OUT0 = 4.10;
const WIN_OUT1 = 4.82;
const WIN_INV_OUT = 1 / (WIN_OUT1 - WIN_OUT0);

const M0_KX = 0.58;
const M0_KY = 0.34;
const M0_AMP = 0.135;
const M0_AKX = M0_AMP * M0_KX;
const M0_AKY = M0_AMP * M0_KY;

const M1_KX = -0.64;
const M1_KY = 0.60;
const M1_AMP = 0.098;
const M1_AKX = M1_AMP * M1_KX;
const M1_AKY = M1_AMP * M1_KY;

interface CurvedBody {
  arc: TaperedArcData;
  minLx: number;
  maxLy: number;
}

function createBody(): CurvedBody {
  return { arc: createTaperedArc(), minLx: -5, maxLy: 5 };
}

function setBodyBounds(body: CurvedBody, pad: number): void {
  const { arc } = body;
  const maxThick = Math.max(arc.rHead, arc.rTail, arc.rBase + arc.rBelly) + pad;
  const rLow = Math.min(arc.r0 + arc.pitch, arc.r0 - arc.pitch);
  const rHigh = Math.max(arc.r0 + arc.pitch, arc.r0 - arc.pitch);
  body.minLx = rLow * arc.cosHalf - maxThick;
  body.maxLy = (arc.alpha >= Math.PI * 0.5 ? rHigh : rHigh * arc.sinHalf) + maxThick;
}

export function createCurlEddiesField(): PortalShapeField {
  const crescent = createBody();
  const drop0 = createBody();
  const drop1 = createBody();
  const drop2 = createBody();

  let m0Phase = 0;
  let m1Phase = 0;
  let v0x = 0, v0y = 0, v0s = 0, v0InvSig2 = 1;
  let v1x = 0, v1y = 0, v1s = 0, v1InvSig2 = 1;

  let warpGain = 0;
  let radPad = 0.35;
  let tangPad = 0.5;
  let kArc = 0.82;
  let kDrop = 0.82;
  let kPair = 0.68;
  let maxBodyR = 4.55;

  return {
    update(pose: PortalShapePose): void {
      const t = Number.isFinite(pose.seconds) ? pose.seconds : 0;
      const phase = Number.isFinite(pose.phase) ? pose.phase : 0;
      const wobble = Math.max(0, Math.min(2.5, Number.isFinite(pose.wobble) ? pose.wobble : 1));
      const { radiusAt } = pose;

      // Softly saturating warp gain keeps ||grad u|| < 0.7 even at wobble = 2.5.
      const wobbleSmooth = wobble / (1 + 0.32 * wobble);
      warpGain = wobbleSmooth * 1.48;
      // The boundary-ramp term W'(r)*psi*(y,-x)/r is purely tangential, so radial shift
      // is bounded strictly by |grad psi| * warpGain while tangential bounds use tangPad.
      radPad = 0.16 + warpGain * 0.50;
      tangPad = 0.35 + warpGain * 0.90;

      m0Phase = t * 0.16 + phase + 0.4;
      m1Phase = -t * 0.21 + phase * 1.63 + 1.67;

      // Two wide, counter-rotating regularized Gaussian eddies gently curving the flow.
      const v0Angle = phase * 0.85 + 0.72 + t * 0.056;
      const v0R = 3.36 + 0.18 * Math.sin(t * 0.17 + phase);
      v0x = Math.cos(v0Angle) * v0R;
      v0y = Math.sin(v0Angle) * v0R;
      v0s = 0.22 + 0.045 * Math.sin(t * 0.13 + phase * 1.3);
      v0InvSig2 = 1 / (1.54 * 1.54);

      const v1Angle = phase * 1.25 + 3.65 - t * 0.046;
      const v1R = 3.42 + 0.16 * Math.cos(t * 0.15 + phase * 1.9);
      v1x = Math.cos(v1Angle) * v1R;
      v1y = Math.sin(v1Angle) * v1R;
      v1s = -(0.20 + 0.045 * Math.cos(t * 0.16 + phase * 0.7));
      v1InvSig2 = 1 / (1.42 * 1.42);

      kArc = 0.82 + 0.08 * wobbleSmooth;
      kDrop = 0.82 + 0.08 * wobbleSmooth;
      kPair = 0.68;

      // 1. Primary sweeping crescent eddy: arches broadly along one flank, alternating
      // between a dramatic sweeping shoulder + curved dark bay and a full detached crescent.
      const arcAngle = phase + 2.45 + t * 0.048 + 0.14 * Math.sin(t * 0.11 + phase * 0.5);
      const arcBreathPhase = t * 0.22 + phase * 1.1 + 0.35;
      const arcBreath = Math.sin(arcBreathPhase);
      const arcEdge = radiusAt(arcAngle);
      const arcR0 = softCap(arcEdge + 0.70 + 0.27 * arcBreath, 3.84, 0.30);
      const arcHalf = 0.74 + 0.13 * Math.sin(t * 0.14 + phase * 1.7) + 0.07 * wobbleSmooth;
      const arcPitch = (0.24 + 0.08 * wobbleSmooth) * Math.sin(t * 0.17 + phase * 0.9 + 1.15);
      const arcHead = 0.33 + 0.04 * Math.sin(t * 0.19 + phase);
      const arcMid = 0.37 + 0.04 * Math.cos(t * 0.16 + phase * 1.4);
      const arcTail = 0.23 + 0.03 * Math.sin(t * 0.23 + phase * 2.1);
      setTaperedArc(crescent.arc, arcAngle, arcHalf, arcR0, arcPitch, arcHead, arcTail, arcMid, kArc + 0.24);
      setBodyBounds(crescent, kArc + tangPad + 0.24);

      // 2. Three unequal, streamline-curved comma teardrops (Hermite-capped tapered arcs).
      // As each drop breathes inward, it subsides gracefully into a broad shoulder swell;
      // as it breathes outward, it swells plumply, draws a catenoid neck, and calves cleanly.
      const dropSpecs = [
        {
          body: drop0,
          angle: phase * 1.12 - 0.55 - t * 0.062 + 0.12 * Math.sin(t * 0.12 + phase),
          breath: Math.sin(arcBreathPhase + Math.PI * 0.95 + t * 0.05),
          baseOffset: 0.62,
          ampOffset: 0.45,
          maxR: 3.92,
          halfAngle: 0.16 + 0.07 * wobbleSmooth + 0.025 * Math.sin(t * 0.19 + phase),
          pitch: -(0.11 + 0.04 * wobbleSmooth),
          rHead: 0.22,
          rMid: 0.35 + 0.035 * Math.sin(t * 0.18 + phase * 1.2),
          rTail: 0.38 + 0.035 * Math.cos(t * 0.21 + phase),
        },
        {
          body: drop1,
          angle: phase * 0.76 + 0.88 + t * 0.076,
          breath: Math.sin(arcBreathPhase + 2.30 + t * 0.08),
          baseOffset: 0.64,
          ampOffset: 0.44,
          maxR: 3.94,
          halfAngle: 0.13 + 0.06 * wobbleSmooth + 0.02 * Math.cos(t * 0.22 + phase),
          pitch: +(0.10 + 0.035 * wobbleSmooth),
          rHead: 0.34 + 0.035 * Math.cos(t * 0.17 + phase * 1.6),
          rMid: 0.30 + 0.03 * Math.sin(t * 0.20 + phase),
          rTail: 0.19,
        },
        {
          body: drop2,
          angle: phase * 1.41 + 4.35 - t * 0.049,
          breath: Math.sin(arcBreathPhase + 4.40 - t * 0.03),
          baseOffset: 0.66,
          ampOffset: 0.42,
          maxR: 3.96,
          halfAngle: 0.095 + 0.045 * wobbleSmooth + 0.015 * Math.sin(t * 0.17 + phase * 2.1),
          pitch: -(0.07 + 0.025 * wobbleSmooth),
          rHead: 0.18,
          rMid: 0.27 + 0.03 * Math.sin(t * 0.23 + phase * 0.6),
          rTail: 0.30 + 0.03 * Math.cos(t * 0.18 + phase * 1.8),
        },
      ];

      let bodyBound = crescent.arc.rMaxBound + radPad;
      for (let i = 0; i < 3; i++) {
        const sp = dropSpecs[i];
        const edge = radiusAt(sp.angle);
        const r0 = softCap(edge + sp.baseOffset + sp.ampOffset * sp.breath, sp.maxR, 0.30);
        // Smooth volume swell when budding/detached vs calm subsidence when fully absorbed.
        const swell = 0.84 + 0.16 * (0.5 + 0.5 * sp.breath);
        const pitchEff = sp.pitch * (0.70 - 0.25 * sp.breath);
        setTaperedArc(
          sp.body.arc,
          sp.angle,
          sp.halfAngle,
          r0,
          pitchEff,
          sp.rHead * swell,
          sp.rTail * swell,
          sp.rMid * swell,
          kDrop + 0.24,
        );
        setBodyBounds(sp.body, kDrop + tangPad + 0.24);
        const reach = sp.body.arc.rMaxBound + radPad;
        if (reach > bodyBound) bodyBound = reach;
      }
      maxBodyR = Math.min(bodyBound, FAST_OUTSIDE_R);
    },

    sample(x: number, y: number, baseDistance: number): number {
      const r2 = x * x + y * y;
      if (r2 >= FAST_OUTSIDE_R2) {
        return Math.sqrt(r2) - OUTER_LIMIT;
      }
      // Deep inside the retained base opening: strictly negative and >= 3 grid cells
      // from any possible zero crossing, so skip curl and body evaluation.
      if (baseDistance < -0.25 && r2 < 15.0) {
        return baseDistance;
      }

      const r = Math.sqrt(r2);
      const coreBase = sminCubic(baseDistance, r - CORE_RADIUS, 0.12);
      if (r > maxBodyR) {
        return smaxCubic(coreBase, r - OUTER_LIMIT, OUTER_CUSHION);
      }

      // Generously padded proximity culling: skips curl-noise trig/exp on empty space
      // while never clipping a curl-advected point.
      const cArc = crescent.arc;
      const inC =
        r >= cArc.rMinBound - radPad &&
        r <= cArc.rMaxBound + radPad &&
        x * cArc.cosA + y * cArc.sinA >= crescent.minLx &&
        Math.abs(-x * cArc.sinA + y * cArc.cosA) <= crescent.maxLy;

      const d0Arc = drop0.arc;
      const in0 =
        r >= d0Arc.rMinBound - radPad &&
        r <= d0Arc.rMaxBound + radPad &&
        x * d0Arc.cosA + y * d0Arc.sinA >= drop0.minLx &&
        Math.abs(-x * d0Arc.sinA + y * d0Arc.cosA) <= drop0.maxLy;

      const d1Arc = drop1.arc;
      const in1 =
        r >= d1Arc.rMinBound - radPad &&
        r <= d1Arc.rMaxBound + radPad &&
        x * d1Arc.cosA + y * d1Arc.sinA >= drop1.minLx &&
        Math.abs(-x * d1Arc.sinA + y * d1Arc.cosA) <= drop1.maxLy;

      const d2Arc = drop2.arc;
      const in2 =
        r >= d2Arc.rMinBound - radPad &&
        r <= d2Arc.rMaxBound + radPad &&
        x * d2Arc.cosA + y * d2Arc.sinA >= drop2.minLx &&
        Math.abs(-x * d2Arc.sinA + y * d2Arc.cosA) <= drop2.maxLy;

      if (!inC && !in0 && !in1 && !in2) {
        return smaxCubic(coreBase, r - OUTER_LIMIT, OUTER_CUSHION);
      }

      // Exact divergence-free Bridson curl-noise displacement u = curl(W(r) * psi).
      let qx = x;
      let qy = y;
      let qr = r;
      if (warpGain > 1e-5 && r > WIN_IN0 && r < WIN_OUT1) {
        let w = 1;
        let dw = 0;
        if (r < WIN_IN1) {
          const s = (r - WIN_IN0) * WIN_INV_IN;
          w = bridsonRamp(s);
          dw = bridsonRampDeriv(s) * WIN_INV_IN;
        } else if (r > WIN_OUT0) {
          const s = (r - WIN_OUT0) * WIN_INV_OUT;
          w = 1 - bridsonRamp(s);
          dw = -bridsonRampDeriv(s) * WIN_INV_OUT;
        }

        const arg0 = M0_KX * x + M0_KY * y + m0Phase;
        const arg1 = M1_KX * x + M1_KY * y + m1Phase;
        const c0 = Math.cos(arg0);
        const c1 = Math.cos(arg1);
        let dPsiDx = c0 * M0_AKX + c1 * M1_AKX;
        let dPsiDy = c0 * M0_AKY + c1 * M1_AKY;
        let psi = dw !== 0 ? M0_AMP * Math.sin(arg0) + M1_AMP * Math.sin(arg1) : 0;

        const dx0 = x - v0x;
        const dy0 = y - v0y;
        const d02 = dx0 * dx0 + dy0 * dy0;
        if (d02 < 10.5) {
          const g0 = v0s * Math.exp(-d02 * v0InvSig2);
          const f0 = -2 * v0InvSig2 * g0;
          if (dw !== 0) psi += g0;
          dPsiDx += f0 * dx0;
          dPsiDy += f0 * dy0;
        }

        const dx1 = x - v1x;
        const dy1 = y - v1y;
        const d12 = dx1 * dx1 + dy1 * dy1;
        if (d12 < 9.0) {
          const g1 = v1s * Math.exp(-d12 * v1InvSig2);
          const f1 = -2 * v1InvSig2 * g1;
          if (dw !== 0) psi += g1;
          dPsiDx += f1 * dx1;
          dPsiDy += f1 * dy1;
        }

        const tang = dw !== 0 ? (dw * psi) / r : 0;
        qx = x - warpGain * (w * dPsiDy + tang * y);
        qy = y - warpGain * (-w * dPsiDx - tang * x);
        qr = Math.sqrt(qx * qx + qy * qy);
      }

      let dEddies = 10;
      if (inC && qr >= cArc.rMinBound && qr <= cArc.rMaxBound) {
        dEddies = sampleTaperedArc(qx, qy, qr, cArc);
      }

      let dDrops = 10;
      if (in0 && qr >= d0Arc.rMinBound && qr <= d0Arc.rMaxBound) {
        dDrops = sampleTaperedArc(qx, qy, qr, d0Arc);
      }
      if (in1 && qr >= d1Arc.rMinBound && qr <= d1Arc.rMaxBound) {
        const dd1 = sampleTaperedArc(qx, qy, qr, d1Arc);
        dDrops = dDrops > 9 ? dd1 : sminCubic(dDrops, dd1, kPair);
      }
      if (in2 && qr >= d2Arc.rMinBound && qr <= d2Arc.rMaxBound) {
        const dd2 = sampleTaperedArc(qx, qy, qr, d2Arc);
        dDrops = dDrops > 9 ? dd2 : sminCubic(dDrops, dd2, kPair);
      }

      let d = coreBase;
      if (dEddies < 9) d = sminCubic(d, dEddies, kArc);
      if (dDrops < 9) d = sminCubic(d, dDrops, kDrop);

      return smaxCubic(d, r - OUTER_LIMIT, OUTER_CUSHION);
    },
  };
}
