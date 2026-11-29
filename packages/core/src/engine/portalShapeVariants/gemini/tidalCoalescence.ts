import type { PortalShapeField, PortalShapePose } from '../types';
import { bridsonRamp, smaxCubic, sminCubic, softCap } from './sdfHelpers';

/**
 * Variant 2: "Gemini · Tidal coalescence"
 *
 * A genuinely capsule-free, pill-free continuous implicit liquid field built from
 * Inigo Quilez's two-stage nested domain warping (p -> p1(p) -> p2(p1)) using
 * divergence-free low-frequency rotational waves, sculpting a C-infinity polar
 * tidal wave potential:
 *
 *   d_tide(q) = sqrt((|q| - r_ring(theta_q))^2 + (s * softplus(tau - M(theta_q)))^2) - w
 *
 * Because the angular modulation M(theta) enters quadratically inside the radial
 * norm via a smooth softplus, every crest naturally rounds off into plump liquid
 * caps (zero straight ovals, zero sharp tips, zero segmented capsules). As M and
 * r_ring drift asynchronously through the two-stage rotational warp, sweeping
 * curved lagoons emerge, arch across dark channels, bridge into broad shoulders
 * or momentary enclosed dark eyes, and pinch off cleanly into drifting pools.
 *
 * All angular harmonics (n = 1, 2, 3) are evaluated via Chebyshev / multiple-
 * angle identities from (qx / qr, qy / qr) with precomputed pose trig constants:
 * zero atan2 and zero harmonic sin/cos calls in the ~13k-sample hot loop.
 */

const CORE_RADIUS = 2.51;
const OUTER_LIMIT = 4.56;
const OUTER_CUSHION = 0.26;
const FAST_OUTSIDE_R = 4.63;
const FAST_OUTSIDE_R2 = FAST_OUTSIDE_R * FAST_OUTSIDE_R;

const WIN_IN0 = 2.20;
const WIN_IN1 = 3.04;
const WIN_INV_IN = 1 / (WIN_IN1 - WIN_IN0);
const WIN_OUT0 = 3.82;
const WIN_OUT1 = 4.58;
const WIN_INV_OUT = 1 / (WIN_OUT1 - WIN_OUT0);

// Pre-scaled Stage 1 and Stage 2 divergence-free rotational wave coefficients
// (amp * kx and amp * ky) to save multiplications inside the 13k hot loop.
const S1_KX0 = 0.56, S1_KY0 = 0.32, S1_A0 = 0.33;
const S1_KX1 = -0.44, S1_KY1 = 0.68, S1_A1 = 0.25;
const S1_AKX0 = S1_A0 * S1_KX0, S1_AKY0 = S1_A0 * S1_KY0;
const S1_AKX1 = S1_A1 * S1_KX1, S1_AKY1 = S1_A1 * S1_KY1;

const S2_KX0 = 0.74, S2_KY0 = -0.40, S2_A0 = 0.18;
const S2_KX1 = -0.46, S2_KY1 = 0.82, S2_A1 = 0.14;
const S2_AKX0 = S2_A0 * S2_KX0, S2_AKY0 = S2_A0 * S2_KY0;
const S2_AKX1 = S2_A1 * S2_KX1, S2_AKY1 = S2_A1 * S2_KY1;

export function createTidalCoalescenceField(): PortalShapeField {
  let s1p0 = 0, s1p1 = 0;
  let s2p0 = 0, s2p1 = 0;

  let m1c = 1, m1s = 0;
  let m2c = 1, m2s = 0;
  let m3c = 1, m3s = 0;
  let r1c = 1, r1s = 0;
  let r2c = 1, r2s = 0;

  let warp1Gain = 0;
  let warp2Gain = 0;
  let kPortal = 0.84;
  let bandHalfWidth = 0.37;
  let tau = 0.28;
  let pinchScale = 0.88;
  let meanOffset = 0.68;

  return {
    update(pose: PortalShapePose): void {
      const t = Number.isFinite(pose.seconds) ? pose.seconds : 0;
      const phase = Number.isFinite(pose.phase) ? pose.phase : 0;
      const wobble = Math.max(0, Math.min(2.5, Number.isFinite(pose.wobble) ? pose.wobble : 1));

      const wobbleSmooth = wobble / (1 + 0.24 * wobble);
      warp1Gain = wobbleSmooth * 1.15;
      warp2Gain = wobbleSmooth * 0.92;

      s1p0 = t * 0.14 + phase;
      s1p1 = -t * 0.18 + phase * 1.71 + 1.45;
      s2p0 = -t * 0.17 + phase * 1.35 + 0.75;
      s2p1 = t * 0.15 + phase * 1.98 + 2.90;

      // Presence wave M(theta, t): 2-3 broad unequal sweeping crests drifting calmly.
      const aM1 = -(t * 0.055 + phase * 0.95 + 0.6);
      const aM2 = t * 0.082 + phase * 1.55 + 2.1;
      const aM3 = -(t * 0.115 + phase * 2.15 + 4.0);
      m1c = Math.cos(aM1); m1s = Math.sin(aM1);
      m2c = Math.cos(aM2); m2s = Math.sin(aM2);
      m3c = Math.cos(aM3); m3s = Math.sin(aM3);

      // Radial undulation rRing(theta, t): ~20-30s breathing rhythm drives continuous
      // bridging, sweeping dark bays, momentary enclosed eyes, and clean detachment.
      const aR1 = t * 0.21 + phase * 1.15 + 1.1;
      const aR2 = -(t * 0.28 + phase * 1.75 + 2.8);
      r1c = Math.cos(aR1); r1s = Math.sin(aR1);
      r2c = Math.cos(aR2); r2s = Math.sin(aR2);

      // Generous C2 cubic meniscus (k ~ 0.84-0.92 -> bridge threshold ~0.28-0.31 m)
      // plus steeper pinchScale (0.88) so dissolving arcs round off cleanly without specks.
      kPortal = 0.84 + 0.08 * wobbleSmooth;
      bandHalfWidth = 0.37 + 0.035 * wobbleSmooth;
      tau = 0.27 - 0.025 * Math.sin(t * 0.13 + phase);
      pinchScale = 0.88;
      meanOffset = 0.68;
    },

    sample(x: number, y: number, baseDistance: number): number {
      const r2 = x * x + y * y;
      if (r2 >= FAST_OUTSIDE_R2) {
        return Math.sqrt(r2) - OUTER_LIMIT;
      }
      // Deep inside the retained base opening: strictly negative and >= 3 grid cells
      // away from any zero crossing, so skip domain warp and tidal wave evaluation.
      if (baseDistance < -0.25 && r2 < 15.0) {
        return baseDistance;
      }

      const r = Math.sqrt(r2);
      const coreBase = sminCubic(baseDistance, r - CORE_RADIUS, 0.12);
      const localPortalR = Math.max(2.55, Math.min(3.15, r - baseDistance));

      let qx = x;
      let qy = y;
      let qr = r;

      if (warp1Gain > 1e-5 && r > WIN_IN0 && r < WIN_OUT1) {
        let w = 1;
        if (r < WIN_IN1) {
          w = bridsonRamp((r - WIN_IN0) * WIN_INV_IN);
        } else if (r > WIN_OUT0) {
          w = 1 - bridsonRamp((r - WIN_OUT0) * WIN_INV_OUT);
        }

        // Stage 1 divergence-free rotational wave warp u1 = curl(psi1(p)).
        const c10 = Math.cos(S1_KX0 * x + S1_KY0 * y + s1p0);
        const c11 = Math.cos(S1_KX1 * x + S1_KY1 * y + s1p1);
        const u1x = c10 * S1_AKY0 + c11 * S1_AKY1;
        const u1y = -(c10 * S1_AKX0 + c11 * S1_AKX1);

        const scale1 = w * warp1Gain;
        const p1x = x - scale1 * u1x;
        const p1y = y - scale1 * u1y;

        // Stage 2 nested rotational warp evaluated at p1.
        const c20 = Math.cos(S2_KX0 * p1x + S2_KY0 * p1y + s2p0);
        const c21 = Math.cos(S2_KX1 * p1x + S2_KY1 * p1y + s2p1);
        const u2x = c20 * S2_AKY0 + c21 * S2_AKY1;
        const u2y = -(c20 * S2_AKX0 + c21 * S2_AKX1);

        const scale2 = w * warp2Gain;
        qx = x - 0.60 * scale1 * u1x - scale2 * u2x;
        qy = y - 0.60 * scale1 * u1y - scale2 * u2y;
        qr = Math.sqrt(qx * qx + qy * qy);
      }

      // Chebyshev / multiple-angle evaluation of all 5 azimuthal harmonics: zero atan2/trig.
      const invQr = 1 / Math.max(qr, 1e-6);
      const c1 = qx * invQr;
      const s1 = qy * invQr;
      const c2 = c1 * c1 - s1 * s1;
      const s2 = 2 * s1 * c1;
      const c3 = c2 * c1 - s2 * s1;
      const s3 = s2 * c1 + c2 * s1;

      const mVal =
        0.47 * (c1 * m1c - s1 * m1s) +
        0.41 * (c2 * m2c - s2 * m2s) +
        0.19 * (c3 * m3c - s3 * m3s);

      const rWave =
        0.37 * (s1 * r1c + c1 * r1s) +
        0.25 * (s2 * r2c + c2 * r2s);
      const rRing = softCap(localPortalR + meanOffset + rWave, 3.88, 0.34);

      const rawDef = tau - mVal;
      const def = 0.5 * (rawDef + Math.sqrt(rawDef * rawDef + 0.04));
      const pinch = def * pinchScale;
      const dr = qr - rRing;
      const dTide = Math.sqrt(dr * dr + pinch * pinch) - bandHalfWidth;

      const d = sminCubic(coreBase, dTide, kPortal);
      return smaxCubic(d, r - OUTER_LIMIT, OUTER_CUSHION);
    },
  };
}
