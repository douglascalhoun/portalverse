/**
 * The Singing Dunes' ground, on the CPU: the same heightfield shaders/dunes.wgsl draws, term for term, so a player
 * stands exactly on the sand they see. Keep the two together: every constant, every noise offset, the same order.
 *
 * The land, from the middle out:
 *   - a playa (a dry lakebed, flat at y = 0) round the two portals, its edge ragged, the dunes shrinking toward it as
 *     their sand runs out;
 *   - transverse dunes (λ 128 m, up to 22 m): a long concave stoss climbing upwind to a sharp brink, then a straight
 *     slip face at the angle of repose (31°) down to the next trough. Their crests run across the wind, sinuous where
 *     a slow warp bends them, broken into crescents where their height fades, and the small ones run ahead downwind
 *     (a dune's speed goes as one over its height), so the broken crests' horns trail downwind as barchans' do;
 *   - a weaker oblique set (λ 58 m) from a second wind, smooth-maxed in: where both stand, star-like junctions;
 *   - draa (mega-dunes): a ridged network a kilometre across, 5 to 90 m high, the dunes riding over them;
 *   - far off (past 2.3 km), sandstone buttes: flat tops on sheer walls, sand banked against them.
 *
 * Every term fades with `lod` (the spacing the surface is sampled at, m): a coarse ring of the terrain mesh gets the
 * dune's mean height where its waves would alias, and its brinks rounded to its spacing, so the mesh never shimmers.
 */

export const LAM1 = 128;
export const LAM2 = 58;
/** the angle of repose of dry sand: the slip faces stand at it */
export const REPOSE_DEG = 31;
export const TAN_REPOSE = Math.tan((REPOSE_DEG * Math.PI) / 180);
/** which way the prevailing wind blows (toward): the slip faces face this way */
export const WIND_DIR: [number, number] = (() => { const l = Math.hypot(0.34, 0.94); return [0.34 / l, 0.94 / l]; })();
/** the second wind's way, 58° round from the first */
export const WIND2_DIR: [number, number] = (() => {
  const a = (-58 * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return [WIND_DIR[0] * c - WIND_DIR[1] * s, WIND_DIR[0] * s + WIND_DIR[1] * c];
})();
/** the playa: flat for sure inside this (m, on its ellipse), dunes at full height past the outer edge */
export const PLAYA_IN = 62;
export const PLAYA_OUT = 165;
/** the spacing the CPU samples at: the terrain mesh's finest ring (renderer.ts S0) */
export const LOD_NEAR = 0.25;

// ---------------------------------------------------------------- hashing and noise (as dunes.wgsl)

/** PCG's output hash on a u32 */
export function pcg(x: number): number {
  const s = (Math.imul(x >>> 0, 747796405) + 2891336453) >>> 0;
  const w = Math.imul(((s >>> ((s >>> 28) + 4)) ^ s) >>> 0, 277803737) >>> 0;
  return ((w >>> 22) ^ w) >>> 0;
}
/** a lattice point's hash (its integer coordinates as i32, wrapped to u32 as WGSL's bitcast does) */
export function hash2(ix: number, iy: number): number { return pcg(((ix | 0) >>> 0) + pcg((iy | 0) >>> 0)); }
const unit = (h: number) => (h & 0xffffff) / 16777215;
const GX = [1, -1, 0, 0, 0.70710678, -0.70710678, 0.70710678, -0.70710678];
const GY = [0, 0, 1, -1, 0.70710678, 0.70710678, -0.70710678, -0.70710678];

const quint = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
export const smoothstep = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const fract = (x: number) => x - Math.floor(x);

/** value noise, 0..1 */
export function vnoise(x: number, y: number): number {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = quint(fx), uy = quint(fy);
  const a = unit(hash2(ix, iy)), b = unit(hash2(ix + 1, iy)), c = unit(hash2(ix, iy + 1)), d = unit(hash2(ix + 1, iy + 1));
  return mix(mix(a, b, ux), mix(c, d, ux), uy);
}
/** gradient noise, about -1..1 */
export function gnoise(x: number, y: number): number {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = quint(fx), uy = quint(fy);
  const g = (cx: number, cy: number, dx: number, dy: number) => { const k = hash2(cx, cy) & 7; return GX[k] * dx + GY[k] * dy; };
  const a = g(ix, iy, fx, fy), b = g(ix + 1, iy, fx - 1, fy), c = g(ix, iy + 1, fx, fy - 1), d = g(ix + 1, iy + 1, fx - 1, fy - 1);
  return 1.41421356 * mix(mix(a, b, ux), mix(c, d, ux), uy);
}
export function smin(a: number, b: number, k: number): number {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}
export const smax = (a: number, b: number, k: number) => -smin(-a, -b, k);

// ---------------------------------------------------------------- the dunes

/** one transverse dune's profile: `f` its place in the wave (0 the trough, the brink at 1 − the slip face's share),
 *  `H` its height, `lam` its wavelength, `k` the brink's rounding: [height, how near the brink (0..1)] */
export function duneProfile(f: number, H: number, lam: number, k: number): [number, number] {
  const l = H / (TAN_REPOSE * lam);
  const fc = 1 - l;
  const s = f / Math.max(fc, 1e-4);
  const sc = Math.min(1, Math.max(0, s));
  // the stoss: concave from the trough, still ~3° at the brink, and carried on past it for the smoothing
  const hs = s > 1 ? H * (1 + (s - 1) * 0.45) : H * mix(sc * sc * (3 - 2 * sc), sc, 0.45);
  // the slip face: straight at the angle of repose
  const hl = H - (f - fc) * lam * TAN_REPOSE;
  const h = Math.max(smin(hs, hl, k), 0);
  const e = ((f - fc) * lam) / 5;
  return [h, Math.exp(-e * e) * Math.min(1, H / 4)];
}

/** how much of the playa is here (1 its flat floor .. 0 the open erg) */
export function playaAt(x: number, z: number): number {
  const r = Math.hypot(x, z * 0.8);
  return 1 - smoothstep(PLAYA_IN, PLAYA_OUT, r + 45 * (vnoise(x / 170 + 11, z / 170 + 4) - 0.5));
}

export interface DuneSample {
  /** the ground's height (m) */
  h: number;
  /** how near a dune's brink (0..1): where sand streams off the crest */
  crest: number;
  /** how much of the ground is a butte's rock (0..1) */
  rock: number;
  /** how much of the ground is the playa's floor (0..1) */
  playa: number;
}

/** the ground at (x, z) sampled at spacing `lod` (m) */
export function duneSample(x: number, z: number, lod = LOD_NEAR): DuneSample {
  const playa = playaAt(x, z);
  const supply = 1 - playa;
  const r = Math.hypot(x, z * 0.8);
  const k = 0.6 + lod;
  let h = 0;
  let crest = 0;
  if (supply > 0) {
    // the transverse dunes, in the wind's frame (u downwind, v across)
    const [wx, wz] = WIND_DIR;
    const u = x * wx + z * wz, v = -x * wz + z * wx;
    const A = smoothstep(0.2, 0.8, vnoise(u / 640 + 3.1, v / 310 + 7.7));
    const H1 = 22 * A * supply;
    const warp = 0.62 * gnoise(v / 470 + 1.3, u / 1100 + 0.4) + 0.2 * gnoise(v / 140 + 4.2, u / 330 + 2.6);
    const ph = u / LAM1 + warp - 0.42 * (1 - A);
    const d1 = duneProfile(fract(ph), H1, LAM1, k);
    const fade1 = 1 - smoothstep(LAM1 / 8, LAM1 / 3, lod);
    const h1 = mix(0.5 * H1, d1[0], fade1);
    // the oblique set, from the second wind
    const [w2x, w2z] = WIND2_DIR;
    const u2 = x * w2x + z * w2z, v2 = -x * w2z + z * w2x;
    const A2 = smoothstep(0.35, 0.85, vnoise(x / 380 + 8.2, z / 380 + 1.9));
    const H2 = 5.5 * A2 * supply;
    const ph2 = u2 / LAM2 + 0.5 * gnoise(v2 / 260 + 6.1, u2 / 500 + 3.3);
    const d2 = duneProfile(fract(ph2), H2, LAM2, k);
    const fade2 = 1 - smoothstep(LAM2 / 8, LAM2 / 3, lod);
    const h2 = mix(0.5 * H2, d2[0], fade2);
    h = smax(h1, h2, 1.2);
    crest = Math.max(d1[1] * fade1, d2[1] * fade2 * 0.6);
  }
  // the draa: a ridged network a kilometre across, the dunes riding over it
  const supplyD = smoothstep(60, 620, r);
  if (supplyD > 0) {
    const qx = x + 240 * gnoise(x / 1700 + 2, z / 1700 + 9), qz = z + 240 * gnoise(x / 1700 + 7, z / 1700 + 1);
    const n1 = gnoise(qx / 1150, qz / 1150);
    const r1 = 1 - Math.sqrt(n1 * n1 + 0.004);
    const n2 = gnoise(qx / 470 + 5.3, qz / 470 + 1.1);
    const r2 = 1 - Math.sqrt(n2 * n2 + 0.004);
    const mD = 0.45 + 0.55 * smoothstep(0.2, 0.8, vnoise(x / 2600 + 1, z / 2600 + 3));
    h += supplyD * mD * (74 * r1 * r1 + 26 * r2 * r2 * r1);
  }
  // the buttes, far off
  let rock = 0;
  const far = smoothstep(2300, 3300, Math.hypot(x, z));
  if (far > 0) {
    const b = buttes(x, z);
    h += far * b[0];
    rock = far * b[1];
  }
  return { h, crest, rock, playa };
}

/** the ground's height (m) at (x, z) sampled at spacing `lod` */
export const duneHeight = (x: number, z: number, lod = LOD_NEAR) => duneSample(x, z, lod).h;

/** the sandstone buttes: [height, rock share] — in cells 2.1 km across, about half with one: a flat top on a sheer
 *  wall, the scree and sand banked against its foot */
export function buttes(x: number, z: number): [number, number] {
  const CELL = 2100;
  const gx = Math.floor(x / CELL - 0.5), gz = Math.floor(z / CELL - 0.5);
  let hb = 0, rock = 0;
  for (let i = 0; i < 4; i++) {
    const cx = gx + (i & 1), cz = gz + (i >> 1);
    if ((hash2(cx + 913, cz + 17) & 255) > 115) continue;
    const rx = unit(hash2(cx + 31, cz + 7)), rz = unit(hash2(cx + 5, cz + 61));
    const rr = unit(hash2(cx + 77, cz + 29)), rh = unit(hash2(cx + 13, cz + 97));
    const ox = (cx + 0.5 + (rx - 0.5) * 0.4) * CELL, oz = (cz + 0.5 + (rz - 0.5) * 0.4) * CELL;
    const R = 150 + 230 * rr, Ht = 120 + 230 * rh;
    const d = Math.hypot(x - ox, z - oz) + 45 * gnoise(x / 110 + cx * 3.7, z / 110 + cz * 1.9);
    const top = Ht * smoothstep(R + 30, R - 10, d);
    const t = smoothstep(R + 300, R + 10, d);
    const talus = Ht * 0.34 * Math.pow(t, 2.2);
    hb = Math.max(hb, Math.max(top, talus));
    rock = Math.max(rock, smoothstep(R + 60, R + 10, d));
  }
  return [hb, rock];
}

/** the slope (rise over run) at (x, z), by central differences `e` apart */
export function duneSlope(x: number, z: number, e = 0.25): number {
  const gx = (duneHeight(x + e, z) - duneHeight(x - e, z)) / (2 * e);
  const gz = (duneHeight(x, z + e) - duneHeight(x, z - e)) / (2 * e);
  return Math.hypot(gx, gz);
}
