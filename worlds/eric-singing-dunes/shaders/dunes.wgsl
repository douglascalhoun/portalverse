// The Singing Dunes' ground on the GPU: the same heightfield ../dunes.ts gives the CPU (where the players stand), term
// for term. Keep the two together: every constant, every noise offset, the same order. ../dunes.ts says what each
// part of the land is; `lod` is the spacing the surface is sampled at (m): a coarse ring of the mesh gets each dune's
// mean where its waves would alias, its brinks rounded to its spacing.

const LAM1 = 128.0;
const LAM2 = 58.0;
const TAN_REPOSE = 0.60086062;          // tan(31°)
const WIND_DIR = vec2f(0.34013608, 0.94037623); // normalize(0.34, 0.94): the prevailing wind blows toward this
const WIND2_DIR = vec2f(0.97772893, 0.20987172); // the second wind, 58° round from the first
const PLAYA_IN = 62.0;
const PLAYA_OUT = 165.0;

// ---------------------------------------------------------------- hashing and noise (as dunes.ts)
fn pcg(x: u32) -> u32 {
  let s = x * 747796405u + 2891336453u;
  let w = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u;
  return (w >> 22u) ^ w;
}
fn hash2i(c: vec2i) -> u32 { return pcg(bitcast<u32>(c.x) + pcg(bitcast<u32>(c.y))); }
fn unitOf(h: u32) -> f32 { return f32(h & 0xffffffu) / 16777215.0; }
fn sstep(a: f32, b: f32, x: f32) -> f32 { let t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
fn quint2(t: vec2f) -> vec2f { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }

fn vnoise(p: vec2f) -> f32 {
  let fi = floor(p);
  let i = vec2i(fi);
  let f = p - fi;
  let u = quint2(f);
  let a = unitOf(hash2i(i));
  let b = unitOf(hash2i(i + vec2i(1, 0)));
  let c = unitOf(hash2i(i + vec2i(0, 1)));
  let d = unitOf(hash2i(i + vec2i(1, 1)));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
fn gradAt(i: vec2i, d: vec2f) -> f32 {
  let k = hash2i(i) & 7u;
  var g = vec2f(0.70710678, 0.70710678);
  switch k {
    case 0u: { g = vec2f(1.0, 0.0); }
    case 1u: { g = vec2f(-1.0, 0.0); }
    case 2u: { g = vec2f(0.0, 1.0); }
    case 3u: { g = vec2f(0.0, -1.0); }
    case 4u: { g = vec2f(0.70710678, 0.70710678); }
    case 5u: { g = vec2f(-0.70710678, 0.70710678); }
    case 6u: { g = vec2f(0.70710678, -0.70710678); }
    default: { g = vec2f(-0.70710678, -0.70710678); }
  }
  return dot(g, d);
}
fn gnoise(p: vec2f) -> f32 {
  let fi = floor(p);
  let i = vec2i(fi);
  let f = p - fi;
  let u = quint2(f);
  let a = gradAt(i, f);
  let b = gradAt(i + vec2i(1, 0), f - vec2f(1.0, 0.0));
  let c = gradAt(i + vec2i(0, 1), f - vec2f(0.0, 1.0));
  let d = gradAt(i + vec2i(1, 1), f - vec2f(1.0, 1.0));
  return 1.41421356 * mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
fn smin(a: f32, b: f32, k: f32) -> f32 {
  let h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}
fn smax(a: f32, b: f32, k: f32) -> f32 { return -smin(-a, -b, k); }

// ---------------------------------------------------------------- the dunes

// one transverse dune's profile at its place `f` in the wave: (height, how near the brink 0..1)
fn duneProfile(f: f32, H: f32, lam: f32, k: f32) -> vec2f {
  let l = H / (TAN_REPOSE * lam);
  let fc = 1.0 - l;
  let s = f / max(fc, 1e-4);
  let sc = clamp(s, 0.0, 1.0);
  var hs = H * mix(sc * sc * (3.0 - 2.0 * sc), sc, 0.45);
  if (s > 1.0) { hs = H * (1.0 + (s - 1.0) * 0.45); }
  let hl = H - (f - fc) * lam * TAN_REPOSE;
  let h = max(smin(hs, hl, k), 0.0);
  let e = (f - fc) * lam / 5.0;
  return vec2f(h, exp(-e * e) * min(1.0, H / 4.0));
}

fn playaAt(p: vec2f) -> f32 {
  let r = length(vec2f(p.x, p.y * 0.8));
  return 1.0 - sstep(PLAYA_IN, PLAYA_OUT, r + 45.0 * (vnoise(p / 170.0 + vec2f(11.0, 4.0)) - 0.5));
}

fn buttes(p: vec2f) -> vec2f {
  let CELL = 2100.0;
  let g = vec2i(floor(p / CELL - 0.5));
  var hb = 0.0;
  var rock = 0.0;
  for (var i = 0; i < 4; i++) {
    let c = g + vec2i(i & 1, i >> 1u);
    if ((hash2i(c + vec2i(913, 17)) & 255u) > 115u) { continue; }
    let rx = unitOf(hash2i(c + vec2i(31, 7)));
    let rz = unitOf(hash2i(c + vec2i(5, 61)));
    let rr = unitOf(hash2i(c + vec2i(77, 29)));
    let rh = unitOf(hash2i(c + vec2i(13, 97)));
    let o = (vec2f(c) + 0.5 + (vec2f(rx, rz) - 0.5) * 0.4) * CELL;
    let R = 150.0 + 230.0 * rr;
    let Ht = 120.0 + 230.0 * rh;
    let d = length(p - o) + 45.0 * gnoise(p / 110.0 + vec2f(f32(c.x) * 3.7, f32(c.y) * 1.9));
    let top = Ht * sstep(R + 30.0, R - 10.0, d);
    let t = sstep(R + 300.0, R + 10.0, d);
    let talus = Ht * 0.34 * pow(t, 2.2);
    hb = max(hb, max(top, talus));
    rock = max(rock, sstep(R + 60.0, R + 10.0, d));
  }
  return vec2f(hb, rock);
}

// the ground at p sampled at spacing lod: (height, crest 0..1, rock 0..1, playa 0..1)
fn duneSample(p: vec2f, lod: f32) -> vec4f {
  let playa = playaAt(p);
  let supply = 1.0 - playa;
  let r = length(vec2f(p.x, p.y * 0.8));
  let k = 0.6 + lod;
  var h = 0.0;
  var crest = 0.0;
  if (supply > 0.0) {
    let u = dot(p, WIND_DIR);
    let v = -p.x * WIND_DIR.y + p.y * WIND_DIR.x;
    let A = sstep(0.2, 0.8, vnoise(vec2f(u / 640.0 + 3.1, v / 310.0 + 7.7)));
    let H1 = 22.0 * A * supply;
    let warp = 0.62 * gnoise(vec2f(v / 470.0 + 1.3, u / 1100.0 + 0.4)) + 0.2 * gnoise(vec2f(v / 140.0 + 4.2, u / 330.0 + 2.6));
    let ph = u / LAM1 + warp - 0.42 * (1.0 - A);
    let d1 = duneProfile(fract(ph), H1, LAM1, k);
    let fade1 = 1.0 - sstep(LAM1 / 8.0, LAM1 / 3.0, lod);
    let h1 = mix(0.5 * H1, d1.x, fade1);
    let u2 = dot(p, WIND2_DIR);
    let v2 = -p.x * WIND2_DIR.y + p.y * WIND2_DIR.x;
    let A2 = sstep(0.35, 0.85, vnoise(p / 380.0 + vec2f(8.2, 1.9)));
    let H2 = 5.5 * A2 * supply;
    let ph2 = u2 / LAM2 + 0.5 * gnoise(vec2f(v2 / 260.0 + 6.1, u2 / 500.0 + 3.3));
    let d2 = duneProfile(fract(ph2), H2, LAM2, k);
    let fade2 = 1.0 - sstep(LAM2 / 8.0, LAM2 / 3.0, lod);
    let h2 = mix(0.5 * H2, d2.x, fade2);
    h = smax(h1, h2, 1.2);
    crest = max(d1.y * fade1, d2.y * fade2 * 0.6);
  }
  let supplyD = sstep(60.0, 620.0, r);
  if (supplyD > 0.0) {
    let q = p + 240.0 * vec2f(gnoise(p / 1700.0 + vec2f(2.0, 9.0)), gnoise(p / 1700.0 + vec2f(7.0, 1.0)));
    let n1 = gnoise(q / 1150.0);
    let r1 = 1.0 - sqrt(n1 * n1 + 0.004);
    let n2 = gnoise(q / 470.0 + vec2f(5.3, 1.1));
    let r2 = 1.0 - sqrt(n2 * n2 + 0.004);
    let mD = 0.45 + 0.55 * sstep(0.2, 0.8, vnoise(p / 2600.0 + vec2f(1.0, 3.0)));
    h += supplyD * mD * (74.0 * r1 * r1 + 26.0 * r2 * r2 * r1);
  }
  var rock = 0.0;
  let far = sstep(2300.0, 3300.0, length(p));
  if (far > 0.0) {
    let b = buttes(p);
    h += far * b.x;
    rock = far * b.y;
  }
  return vec4f(h, crest, rock, playa);
}

fn duneHeight(p: vec2f, lod: f32) -> f32 { return duneSample(p, lod).x; }
