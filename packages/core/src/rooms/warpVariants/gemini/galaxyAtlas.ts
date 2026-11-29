import * as THREE from 'three/webgpu';

export const GALAXY_ATLAS_SIZE = 512;

export interface GalaxyAtlasPixels {
  size: number;
  /**
   * RGBA8 linear data for luminous stellar strata:
   * - R: Flocculent grand-design spiral arms + feathered spurs + organic outer wisps
   * - G: Warm barred starburst bulge + circumnuclear ring + inner pseudo-ring
   * - B: Clustered young blue-white OB-starburst associations along arm crests
   * - A: Sparse vivid rose-magenta HII ionized-hydrogen starburst blossoms
   */
  disk: Uint8Array;
  /**
   * RGBA8 linear data for interstellar dust & fine granulation:
   * - R: Primary concave spiral mahogany dust canyons
   * - G: Tight curling central starburst dust tendrils around the warm nucleus
   * - B: Feathery cross-arm inter-arm dust spurs + outer halo haze
   * - A: Fine organic star-cloud / filament granulation
   */
  dust: Uint8Array;
}

export interface GalaxyAtlasTextures {
  diskTexture: THREE.DataTexture;
  dustTexture: THREE.DataTexture;
  dispose(): void;
}

let cachedAtlasPromise: Promise<GalaxyAtlasPixels> | null = null;
let cachedAtlasPixels: GalaxyAtlasPixels | null = null;

/** Fast deterministic PRNG (Mulberry32) so generated strata are identical across runs. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministic 2D gradient/value noise with smooth quintic interpolation. */
function createNoise2D(seed: number) {
  const rng = mulberry32(seed);
  const perm = new Uint8Array(512);
  const vals = new Float32Array(256);
  const base = new Uint8Array(256);
  for (let i = 0; i < 256; i++) {
    base[i] = i;
    vals[i] = rng() * 2 - 1;
  }
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = base[i];
    base[i] = base[j];
    base[j] = tmp;
  }
  for (let i = 0; i < 512; i++) perm[i] = base[i & 255];

  const sample = (x: number, y: number): number => {
    const xi = Math.floor(x) & 255;
    const yi = Math.floor(y) & 255;
    const xf = x - Math.floor(x);
    const yf = y - Math.floor(y);
    const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10);
    const v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
    const aa = perm[perm[xi] + yi];
    const ba = perm[perm[xi + 1] + yi];
    const ab = perm[perm[xi] + yi + 1];
    const bb = perm[perm[xi + 1] + yi + 1];
    const x1 = vals[aa] + u * (vals[ba] - vals[aa]);
    const x2 = vals[ab] + u * (vals[bb] - vals[ab]);
    return x1 + v * (x2 - x1);
  };

  const fbm = (x: number, y: number, octaves: number): number => {
    let sum = 0;
    let amp = 0.5;
    let freq = 1;
    let norm = 0;
    for (let o = 0; o < octaves; o++) {
      sum += sample(x * freq, y * freq) * amp;
      norm += amp;
      freq *= 2.04;
      amp *= 0.5;
    }
    return sum / norm;
  };

  const ridged = (x: number, y: number, octaves: number): number => {
    let sum = 0;
    let amp = 0.55;
    let freq = 1;
    let norm = 0;
    for (let o = 0; o < octaves; o++) {
      const n = 1 - Math.abs(sample(x * freq, y * freq));
      sum += n * n * amp;
      norm += amp;
      freq *= 2.08;
      amp *= 0.5;
    }
    return sum / norm;
  };

  return { sample, fbm, ridged };
}

const clamp01 = (v: number): number => (v <= 0 ? 0 : v >= 1 ? 1 : v);
const smooth = (edge0: number, edge1: number, x: number): number => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

interface KnotSpec {
  x: number;
  y: number;
  sigma: number;
  intensity: number;
}

/**
 * Computes logarithmic spiral phase for NGC 4536:
 * two grand-design arms emerging from a modest bar, pitched ~18 degrees.
 */
function spiralPhase(x: number, y: number, r: number, pitch: number, warp: number): number {
  const theta = Math.atan2(y, x);
  return theta * 2 - Math.log(r + 0.032) * (2 * pitch) + warp;
}

/**
 * Generates and caches the NGC 4536 procedural multi-channel strata atlas.
 * Yields via `breathe()` every 32 scanlines so mount never stalls active frames.
 */
export async function getGalaxyAtlasPixels(
  breathe: () => Promise<void>,
): Promise<GalaxyAtlasPixels> {
  if (cachedAtlasPixels) return cachedAtlasPixels;
  if (cachedAtlasPromise) return cachedAtlasPromise;

  cachedAtlasPromise = (async () => {
    const size = GALAXY_ATLAS_SIZE;
    const disk = new Uint8Array(size * size * 4);
    const dust = new Uint8Array(size * size * 4);
    const obAccum = new Float32Array(size * size);
    const hiiAccum = new Float32Array(size * size);

    const nArm = createNoise2D(45361);
    const nDust = createNoise2D(45362);
    const nFine = createNoise2D(45363);
    const rng = mulberry32(453609);

    const pitch = 3.05;
    const barCos = Math.cos(-0.28);
    const barSin = Math.sin(-0.28);

    // 1. Pre-scatter organic clustered OB star-cloud bursts & sparse pink HII starburst knots
    //    strictly along spiral arm crests, feathered spurs, and the circumnuclear ring.
    const obKnots: KnotSpec[] = [];
    const hiiKnots: KnotSpec[] = [];

    const trySeedKnots = (
      target: KnotSpec[],
      count: number,
      minR: number,
      maxR: number,
      sigmaMin: number,
      sigmaMax: number,
      ringBias: number,
      armSharpness: number,
    ) => {
      let guard = 0;
      while (target.length < count && guard < count * 28) {
        guard++;
        const isRing = rng() < ringBias;
        let x: number;
        let y: number;
        let r: number;
        let weight: number;
        if (isRing) {
          // Circumnuclear starburst ring around the golden core.
          const ang = rng() * Math.PI * 2;
          r = 0.055 + (rng() - 0.5) * 0.042;
          x = Math.cos(ang) * r;
          y = Math.sin(ang) * r;
          weight = 0.85;
        } else {
          const u = rng();
          r = minR + Math.pow(u, 0.86) * (maxR - minR);
          const ang = rng() * Math.PI * 2;
          x = Math.cos(ang) * r;
          y = Math.sin(ang) * r;
          const warp = nArm.fbm(x * 2.5, y * 2.5, 3) * 1.15 + nArm.fbm(x * 6.2, y * 6.2, 2) * 0.35;
          const phase = spiralPhase(x, y, r, pitch, warp);
          const mainArm = Math.pow(0.5 + 0.5 * Math.cos(phase - 0.25), armSharpness);
          const spurPhase = Math.atan2(y, x) * 4 - Math.log(r + 0.04) * (3.6 * pitch) + warp * 1.4;
          const spur = Math.pow(0.5 + 0.5 * Math.cos(spurPhase), armSharpness + 1.2) * 0.48;
          const clump = 0.5 + 0.5 * nFine.fbm(x * 7.5 + 3.1, y * 7.5 - 2.4, 3);
          const envelope = smooth(minR, minR + 0.1, r) * smooth(maxR, maxR * 0.52, r);
          weight = Math.min(1, (mainArm + spur) * clump * envelope * 1.65);
        }
        if (rng() > weight) continue;

        // Place a tight mini-cluster of 1..4 companion knots for realistic star-forming chains.
        const clusterMembers = isRing ? 1 : 1 + Math.floor(rng() * rng() * 4);
        const baseSigma = sigmaMin + Math.pow(rng(), 2.0) * (sigmaMax - sigmaMin);
        const baseInt = 0.34 + Math.pow(rng(), 1.55) * 0.78;
        for (let m = 0; m < clusterMembers && target.length < count; m++) {
          const spread = m === 0 ? 0 : baseSigma * (1.4 + rng() * 2.6);
          const a = rng() * Math.PI * 2;
          target.push({
            x: x + Math.cos(a) * spread,
            y: y + Math.sin(a) * spread,
            sigma: baseSigma * (m === 0 ? 1 : 0.52 + rng() * 0.55),
            intensity: baseInt * (m === 0 ? 1 : 0.42 + rng() * 0.48),
          });
        }
      }
    };

    trySeedKnots(obKnots, 1850, 0.11, 0.96, 0.0020, 0.0082, 0.08, 2.3);
    trySeedKnots(hiiKnots, 145, 0.075, 0.86, 0.0030, 0.0110, 0.20, 2.9);

    const splatKnots = (knots: KnotSpec[], out: Float32Array) => {
      for (let k = 0; k < knots.length; k++) {
        const knot = knots[k];
        const cx = (knot.x * 0.5 + 0.5) * size;
        const cy = (knot.y * 0.5 + 0.5) * size;
        const sigmaPx = knot.sigma * 0.5 * size;
        const radPx = Math.ceil(sigmaPx * 3.1);
        const x0 = Math.max(0, Math.floor(cx - radPx));
        const x1 = Math.min(size - 1, Math.ceil(cx + radPx));
        const y0 = Math.max(0, Math.floor(cy - radPx));
        const y1 = Math.min(size - 1, Math.ceil(cy + radPx));
        const inv2Sig2 = 1 / (2 * sigmaPx * sigmaPx);
        for (let py = y0; py <= y1; py++) {
          const dy = py + 0.5 - cy;
          const row = py * size;
          for (let px = x0; px <= x1; px++) {
            const dx = px + 0.5 - cx;
            const g = Math.exp(-(dx * dx + dy * dy) * inv2Sig2);
            // Sharp hot core + soft nebular bloom halo.
            const core = Math.exp(-(dx * dx + dy * dy) * inv2Sig2 * 3.8);
            out[row + px] += knot.intensity * (g * 0.65 + core * 0.55);
          }
        }
      }
    };

    splatKnots(obKnots, obAccum);
    await breathe();
    splatKnots(hiiKnots, hiiAccum);
    await breathe();

    // 2. Synthesize continuous multi-octave spiral arms, starburst bar/ring, and mahogany dust canyons.
    const stripRows = 32;
    for (let yStart = 0; yStart < size; yStart += stripRows) {
      const yEnd = Math.min(size, yStart + stripRows);
      for (let py = yStart; py < yEnd; py++) {
        const y = ((py + 0.5) / size) * 2 - 1;
        const rowOffset = py * size;
        for (let px = 0; px < size; px++) {
          const x = ((px + 0.5) / size) * 2 - 1;
          const r = Math.hypot(x, y);
          const idx = (rowOffset + px) * 4;

          if (r > 1.06) {
            disk[idx] = 0;
            disk[idx + 1] = 0;
            disk[idx + 2] = 0;
            disk[idx + 3] = 0;
            dust[idx] = 0;
            dust[idx + 1] = 0;
            dust[idx + 2] = 0;
            dust[idx + 3] = 128;
            continue;
          }

          // Organic irregular outer boundary so arms dissolve into wispy filaments (never a hard disc).
          const edgeWarp = nArm.fbm(x * 2.9 + 5.1, y * 2.9 - 3.7, 3) * 0.16
            + nFine.fbm(x * 7.4 - 2.2, y * 7.4 + 4.4, 2) * 0.055;
          const rOrganic = r + edgeWarp * smooth(0.28, 0.78, r);
          const outerFade = smooth(1.0, 0.56, rOrganic) * smooth(1.03, 0.90, r);

          // Domain-warped spiral coordinates.
          const wx = nArm.fbm(x * 2.4 + 1.3, y * 2.4 - 0.8, 3);
          const wy = nArm.fbm(x * 2.4 - 2.7, y * 2.4 + 3.1, 3);
          const warpAngle = wx * 1.12 + nArm.fbm(x * 5.8 + wx, y * 5.8 + wy, 2) * 0.36;

          const phase = spiralPhase(x, y, r, pitch, warpAngle);
          // Asymmetric arm profile: steeper leading rise, softer trailing fleece.
          const armWave = 0.5 + 0.5 * Math.cos(phase + 0.24 * Math.sin(phase));
          const mainArm = Math.pow(armWave, 1.85);

          // Secondary feathered flocculent spurs (4-arm and 5-arm broken filaments).
          const theta = Math.atan2(y, x);
          const spur4 = Math.pow(
            0.5 + 0.5 * Math.cos(theta * 4 - Math.log(r + 0.04) * (3.55 * pitch) + warpAngle * 1.35),
            2.6,
          );
          const spur5 = Math.pow(
            0.5 + 0.5 * Math.cos(theta * 5 - Math.log(r + 0.05) * (4.1 * pitch) - warpAngle * 1.15),
            3.0,
          );

          // Fleecy multi-scale starlight cloudiness (filled & luminous, richly textured).
          const fleece = 0.5 + 0.5 * nArm.fbm((x + wx * 0.12) * 7.2, (y + wy * 0.12) * 7.2, 4);
          const fineCloud = 0.5 + 0.5 * nFine.fbm(x * 21.0 + wx * 1.6, y * 21.0 + wy * 1.6, 3);
          const clumpy = Math.pow(fleece, 1.35) * 0.88 + fineCloud * 0.36;

          const armZone = smooth(0.08, 0.23, r) * outerFade;
          const armsCombined = (mainArm * 0.92 + spur4 * 0.36 + spur5 * 0.22)
            * armZone
            * Math.exp(-r * 1.15)
            * (0.34 + clumpy * 1.02);
          const interArm = (1 - mainArm) * armZone * Math.exp(-r * 1.85) * fleece * 0.18;
          const armDensity = clamp01((armsCombined + interArm) * 1.18);

          // Warm barred starburst core, inner pseudo-ring, and circumnuclear star-forming ring.
          const bx = x * barCos - y * barSin;
          const by = x * barSin + y * barCos;
          const barR = Math.hypot(bx * 0.72, by * 1.62);
          const barGlow = Math.exp(-barR * 8.4) * 0.58 * (0.68 + fleece * 0.42);
          const bulgeGlow = Math.exp(-r * 6.8) * 0.82 + Math.exp(-r * 2.8) * 0.26 * outerFade;
          const circRing = Math.exp(-Math.pow((r - 0.068) / 0.023, 2)) * (0.50 + fleece * 0.65) * 0.42;
          const pseudoRing = Math.exp(-Math.pow((r - 0.21) / 0.072, 2)) * (0.42 + fleece * 0.62) * 0.24;
          const warmCore = clamp01((bulgeGlow + barGlow + circRing + pseudoRing) * smooth(1.0, 0.72, r));

          // OB blue-white star clusters + HII rose-pink blossoms.
          const obRaw = obAccum[rowOffset + px] * outerFade;
          const obVal = clamp01(1 - Math.exp(-obRaw * 0.92));
          const hiiRaw = hiiAccum[rowOffset + px] * smooth(0.95, 0.68, r);
          const hiiVal = clamp01(1 - Math.exp(-hiiRaw * 1.15));

          // Primary concave spiral dust canyons (sharp dark braided filaments hugging inner arm edges).
          const dwx = nDust.fbm(x * 3.1 - 1.4, y * 3.1 + 2.2, 3);
          const dwy = nDust.fbm(x * 3.1 + 2.6, y * 3.1 - 1.9, 3);
          const dWarp = dwx * 1.08 + nDust.fbm(x * 7.8 + dwx, y * 7.8 + dwy, 2) * 0.40;
          const dustPhase = spiralPhase(x, y, r, pitch, dWarp) + 0.86;
          const laneBand = Math.pow(0.5 + 0.5 * Math.cos(dustPhase + fleece * 0.85), 2.4);
          const laneRidge = Math.pow(nDust.ridged((x + dwx * 0.08) * 9.0, (y + dwy * 0.08) * 9.0, 4), 1.35);
          const primaryDust = clamp01(
            (laneBand * 0.92 + 0.14)
              * (0.28 + laneRidge * 1.35)
              * smooth(0.055, 0.20, r)
              * smooth(0.95, 0.34, rOrganic)
              * 1.28,
          );

          // Tight curling mahogany starburst dust tendrils right around the cream-peach nucleus!
          const innerSpiral = theta * 3 - Math.log(r + 0.016) * (4.5 * pitch) + dWarp * 1.5;
          const innerLane = Math.pow(0.5 + 0.5 * Math.cos(innerSpiral), 2.1);
          const innerFilaments = Math.pow(nDust.ridged(x * 17.0 + dwx * 1.3, y * 17.0 + dwy * 1.3, 3), 1.3);
          const coreDust = clamp01(
            (innerLane * 0.78 + 0.26)
              * innerFilaments
              * smooth(0.016, 0.048, r)
              * Math.exp(-Math.max(0, r - 0.055) * 4.1)
              * 1.65,
          );

          // Feathery inter-arm dark dust spurs & subtle fine granulation.
          const featherPhase = theta * 6 - Math.log(r + 0.05) * (2.6 * pitch) - dWarp * 1.6;
          const feather = Math.pow(0.5 + 0.5 * Math.cos(featherPhase), 3.0)
            * nDust.ridged(x * 11.5 - dwy, y * 11.5 + dwx, 3)
            * smooth(0.14, 0.34, r)
            * outerFade;
          const featherDust = clamp01(feather * 1.25);

          const microGrain = clamp01(0.5 + 0.5 * nFine.fbm(x * 26.0, y * 26.0, 3));

          disk[idx] = Math.round(armDensity * 255);
          disk[idx + 1] = Math.round(warmCore * 255);
          disk[idx + 2] = Math.round(obVal * 255);
          disk[idx + 3] = Math.round(hiiVal * 255);

          dust[idx] = Math.round(primaryDust * 255);
          dust[idx + 1] = Math.round(coreDust * 255);
          dust[idx + 2] = Math.round(featherDust * 255);
          dust[idx + 3] = Math.round(microGrain * 255);
        }
      }
      await breathe();
    }

    cachedAtlasPixels = { size, disk, dust };
    return cachedAtlasPixels;
  })();

  return cachedAtlasPromise;
}

/**
 * Wraps the cached procedural atlas buffers in fresh per-instance `THREE.DataTexture`s
 * so each mounted room owns and disposes its GPU textures independently.
 */
export async function createGalaxyAtlasTextures(
  breathe: () => Promise<void>,
): Promise<GalaxyAtlasTextures> {
  const pixels = await getGalaxyAtlasPixels(breathe);

  const makeTexture = (data: Uint8Array, name: string): THREE.DataTexture => {
    const tex = new THREE.DataTexture(data, pixels.size, pixels.size, THREE.RGBAFormat, THREE.UnsignedByteType);
    tex.name = name;
    tex.colorSpace = THREE.NoColorSpace;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    return tex;
  };

  const diskTexture = makeTexture(pixels.disk, 'Gemini NGC 4536 disk atlas');
  const dustTexture = makeTexture(pixels.dust, 'Gemini NGC 4536 dust atlas');

  return {
    diskTexture,
    dustTexture,
    dispose() {
      diskTexture.dispose();
      dustTexture.dispose();
    },
  };
}
