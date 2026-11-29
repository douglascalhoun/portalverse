const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/ruinsMesh-DDK7sQa9.js","assets/index-C5bsSa7U.js","assets/index-Dt0hVnYn.js","assets/index-hJnuW77h.css","assets/defineRoom-ho1G5xyy.js"])))=>i.map(i=>d[i]);
import{cm as Ye,_ as Ke,aN as ge}from"./index-Dt0hVnYn.js";import{d as N,_ as q,a as Se,b as je,c as Ae,R as G,C as Qe,W as Xe}from"./weft-CqVi-hud.js";import{_ as Le}from"./0134ebe961d6-BPyIYE5E.js";import{_ as Ze}from"./6aae23f91e28-CVkBQaCI.js";import{w as xe,T as _,R as $,S as D,s as Je,g as en,d as nn,C as Y,a as K,b as j,c as we}from"./index-C5bsSa7U.js";import{M as Q,p as tn,W as sn,S as rn,a as X}from"./store-DkvTCc1T.js";import"./defineRoom-ho1G5xyy.js";const V={name:"DuneSet",size:112,align:16,fields:[{name:"dir",offset:0,size:8,type:"vec2f"},{name:"lam",offset:8,size:4,type:"f32"},{name:"height",offset:12,size:4,type:"f32"},{name:"ampScale",offset:16,size:8,type:"vec2f"},{name:"ampEdge",offset:24,size:8,type:"vec2f"},{name:"ampSeed",offset:32,size:8,type:"vec2f"},{name:"warp1",offset:48,size:12,type:"vec3f"},{name:"warpSeed1",offset:64,size:8,type:"vec2f"},{name:"warp2",offset:80,size:12,type:"vec3f"},{name:"warpSeed2",offset:96,size:8,type:"vec2f"},{name:"run",offset:104,size:4,type:"f32"}]},M={name:"DraaSet",size:32,align:8,fields:[{name:"heights",offset:0,size:8,type:"vec2f"},{name:"scales",offset:8,size:8,type:"vec2f"},{name:"warp",offset:16,size:8,type:"vec2f"},{name:"seed",offset:24,size:8,type:"vec2f"}]},O={name:"Globals",size:560,align:16,fields:[{name:"sunDir",offset:0,size:16,type:"vec4f"},{name:"sunColor",offset:16,size:16,type:"vec4f"},{name:"skyFill",offset:32,size:16,type:"vec4f"},{name:"wind",offset:48,size:16,type:"vec4f"},{name:"windT",offset:64,size:16,type:"vec4f"},{name:"clip",offset:80,size:16,type:"vec4f"},{name:"centers",offset:96,size:224,type:"array",array:{count:14,stride:16,elem:"vec4f"}},{name:"quality",offset:320,size:16,type:"vec4f"},{name:"aim",offset:336,size:16,type:"vec4f"},{name:"aimInfo",offset:352,size:16,type:"vec4f"},{name:"bendWin",offset:368,size:16,type:"vec4f"},{name:"vp",offset:384,size:16,type:"vec4f"},{name:"waves",offset:400,size:64,type:"array",array:{count:4,stride:16,elem:"vec4f"}},{name:"eye",offset:464,size:16,type:"vec4f"},{name:"ruinVP",offset:480,size:64,type:"mat4x4f"},{name:"ruinInfo",offset:544,size:16,type:"vec4f"}]},Te={name:"SandView",size:48,align:16,fields:[{name:"l0",offset:0,size:16,type:"vec4f"},{name:"l1",offset:16,size:16,type:"vec4f"},{name:"now",offset:32,size:16,type:"vec4f"}]},an={name:"TOut",size:32,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"wp",offset:16,size:12,type:"vec3f"},{name:"lod",offset:28,size:4,type:"f32"}]},Re=`struct Frame {
  _p0: mat4x4f,
  _p1: mat4x4f,
  _p2: mat4x4f,
  _p3: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f, _p8: f32,
  _p9: vec3f, _p10: f32,
  _p11: vec3f, _p12: f32,
  _p13: vec3f, _p14: u32,
  res: vec2f, _p16: vec2f,
  _p17: vec2f, fovY: f32, _p19: f32,
  _p20: vec4f,
  _p21: vec4f,
  viewProjRel: mat4x4f,
  _p23: mat4x4f,
  _p24: mat4x4f,
  camLo: vec3f,
}`,U=`fn sandPcg(x: u32) -> u32 {
  let s = x * 747796405u + 2891336453u;
  let w = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u;
  return (w >> 22u) ^ w;
}`,P="fn sandStep(a: f32, b: f32, x: f32) -> f32 { let t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }",B=`fn sandVnoise(p: vec2f) -> f32 {
  let fi = floor(p);
  let i = vec2i(fi);
  let u = sandQuint(p - fi);
  let a = sandUnit(sandHash(i));
  let b = sandUnit(sandHash(i + vec2i(1, 0)));
  let c = sandUnit(sandHash(i + vec2i(0, 1)));
  let d = sandUnit(sandHash(i + vec2i(1, 1)));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}`,E=`fn sandGrad(i: vec2i, d: vec2f) -> f32 {
  let k = sandHash(i) & 7u;
  var g = vec2f(-0.70710678, -0.70710678);
  switch k {
    case 0u: { g = vec2f(1.0, 0.0); }
    case 1u: { g = vec2f(-1.0, 0.0); }
    case 2u: { g = vec2f(0.0, 1.0); }
    case 3u: { g = vec2f(0.0, -1.0); }
    case 4u: { g = vec2f(0.70710678, 0.70710678); }
    case 5u: { g = vec2f(-0.70710678, 0.70710678); }
    case 6u: { g = vec2f(0.70710678, -0.70710678); }
    default: {}
  }
  return dot(g, d);
}`,W=`fn sandGnoise(p: vec2f) -> f32 {
  let fi = floor(p);
  let i = vec2i(fi);
  let f = p - fi;
  let u = sandQuint(f);
  let a = sandGrad(i, f);
  let b = sandGrad(i + vec2i(1, 0), f - vec2f(1.0, 0.0));
  let c = sandGrad(i + vec2i(0, 1), f - vec2f(0.0, 1.0));
  let d = sandGrad(i + vec2i(1, 1), f - vec2f(1.0, 1.0));
  return 1.41421356 * mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}`,ee=`fn sandSmin(a: f32, b: f32, k: f32) -> f32 {
  let h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}`,ne=`struct DuneSet {
  dir: vec2f,
  lam: f32,
  height: f32,
  ampScale: vec2f,
  ampEdge: vec2f,
  ampSeed: vec2f,
  warp1: vec3f,
  warpSeed1: vec2f,
  warp2: vec3f,
  warpSeed2: vec2f,
  run: f32,
}`,te=`fn duneProfile(f: f32, H: f32, lam: f32, k: f32) -> vec2f {
  let l = H / (SAND_TAN_REPOSE * lam);
  let fc = 1.0 - l;
  let s = f / max(fc, 1e-4);
  let sc = clamp(s, 0.0, 1.0);
  var hs = H * mix(sc * sc * (3.0 - 2.0 * sc), sc, 0.45);
  if (s > 1.0) { hs = H * (1.0 + (s - 1.0) * 0.45); }
  let hl = H - (f - fc) * lam * SAND_TAN_REPOSE;
  let h = max(sandSmin(hs, hl, k), 0.0);
  let e = (f - fc) * lam / 5.0;
  return vec2f(h, exp(-e * e) * min(1.0, H / 4.0));
}`,se=`fn transverseDunes(p: vec2f, s: DuneSet, supply: f32, lod: f32) -> vec2f {
  let u = dot(p, s.dir);
  let v = -p.x * s.dir.y + p.y * s.dir.x;
  let A = sandStep(s.ampEdge.x, s.ampEdge.y, sandVnoise(vec2f(u / s.ampScale.x, v / s.ampScale.y) + s.ampSeed));
  let H = s.height * A * supply;
  let fade = 1.0 - sandStep(s.lam / 8.0, s.lam / 3.0, lod);
  if (fade <= 0.0 || H <= 1e-4) { return vec2f(0.5 * H, 0.0); }
  var warp = s.warp1.x * sandGnoise(vec2f(v / s.warp1.y, u / s.warp1.z) + s.warpSeed1);
  if (s.warp2.x != 0.0) { warp += s.warp2.x * sandGnoise(vec2f(v / s.warp2.y, u / s.warp2.z) + s.warpSeed2); }
  let ph = u / s.lam + warp - s.run * (1.0 - A);
  let d = duneProfile(fract(ph), H, s.lam, 0.6 + lod);
  return vec2f(mix(0.5 * H, d.x, fade), d.y * fade);
}`,ie=`fn draa(p: vec2f, s: DraaSet) -> f32 {
  let q = p + s.warp.x * vec2f(sandGnoise(p / s.warp.y + s.seed + vec2f(2.0, 9.0)), sandGnoise(p / s.warp.y + s.seed + vec2f(7.0, 1.0)));
  let n1 = sandGnoise(q / s.scales.x + s.seed);
  let r1 = 1.0 - sqrt(n1 * n1 + 0.004);
  let n2 = sandGnoise(q / s.scales.y + s.seed + vec2f(5.3, 1.1));
  let r2 = 1.0 - sqrt(n2 * n2 + 0.004);
  return s.heights.x * r1 * r1 + s.heights.y * r2 * r2 * r1;
}`,re=`const DUNES1 = DuneSet(WIND_DIR, LAM1, 22.0, vec2f(640.0, 310.0), vec2f(0.2, 0.8), vec2f(3.1, 7.7),
  vec3f(0.62, 470.0, 1100.0), vec2f(1.3, 0.4), vec3f(0.2, 140.0, 330.0), vec2f(4.2, 2.6), 0.42);`,ae=`const DUNES2 = DuneSet(WIND2_DIR, LAM2, 5.5, vec2f(380.0, 380.0), vec2f(0.35, 0.85), vec2f(8.2, 1.9),
  vec3f(0.5, 260.0, 500.0), vec2f(6.1, 3.3), vec3f(0.0, 1.0, 1.0), vec2f(0.0, 0.0), 0.0);`,oe="fn sdBox2(p: vec2f, h: vec2f) -> f32 { let d = abs(p) - h; return length(max(d, vec2f(0.0))) + min(max(d.x, d.y), 0.0); }",le=`fn ruinPad(p: vec2f) -> vec3f {
  let l = p - RUIN_C;
  let d = sdBox2(l, RUIN_HALF);
  if (d > 70.0) { return vec3f(0.0, 0.0, d); }
  let w = 1.0 - sstep(6.0, 60.0, d);
  var drift = 0.0;
  if (d > 0.0) { drift = 2.2 * exp(-d / 7.0) * (0.75 + 0.25 * sin(l.x * 0.21 + l.y * 0.13)); }
  else { drift = 0.85 * exp(d / 1.4); }
  return vec3f(w, drift, d);
}`,fe=`fn playaAt(p: vec2f) -> f32 {
  let r = length(vec2f(p.x, p.y * 0.8));
  return 1.0 - sstep(PLAYA_IN, PLAYA_OUT, r + 45.0 * (vnoise(p / 170.0 + vec2f(11.0, 4.0)) - 0.5));
}`,de=`fn buttes(p: vec2f) -> vec2f {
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
}`,ce=`fn duneSample(p: vec2f, lod: f32) -> vec4f {
  let playa = playaAt(p);
  let supply = 1.0 - playa;
  let r = length(vec2f(p.x, p.y * 0.8));
  var h = 0.0;
  var crest = 0.0;
  if (supply > 0.0) {
    let d1 = transverseDunes(p, DUNES1, supply, lod);
    let d2 = transverseDunes(p, DUNES2, supply, lod);
    h = smax(d1.x, d2.x, 1.2);
    crest = max(d1.y, d2.y * 0.6);
  }
  let supplyD = sstep(60.0, 620.0, r);
  if (supplyD > 0.0) {
    let mD = 0.45 + 0.55 * sstep(0.2, 0.8, vnoise(p / 2600.0 + vec2f(1.0, 3.0)));
    h += supplyD * mD * draa(p, DRAA);
  }
  let rp = ruinPad(p);
  if (rp.x > 0.0) {
    h = mix(h, RUIN_FLOOR, rp.x) + rp.y * rp.x;
    crest *= 1.0 - rp.x;
  }
  var rock = 0.0;
  let far = sstep(2300.0, 3300.0, length(p));
  if (far > 0.0) {
    let b = buttes(p);
    h += far * b.x;
    rock = far * b.y;
  }
  return vec4f(h, crest, rock, playa);
}`,Ne=`fn sandGust(p: vec2f, dir: vec2f, travel: f32, t: f32, scale: f32) -> f32 {
  let q = (p - dir * travel) / scale + vec2f(t * 0.011, -t * 0.0077);
  let f = 0.55 * sandVnoise(q) + 0.3 * sandVnoise(q * 2.03 + vec2f(5.2, 1.3)) + 0.15 * sandVnoise(q * 4.1 + vec2f(9.7, 3.1));
  return 0.35 + 1.3 * f;
}`,De=`fn sandSaltation(v: f32) -> f32 {
  if (v <= SAND_SALTATION_V) { return 0.0; }
  return min(1.5, (v * v - SAND_SALTATION_V * SAND_SALTATION_V) * v / 2744.0);
}`,on=`struct Globals {
  sunDir: vec4f,
  sunColor: vec4f,
  skyFill: vec4f,
  wind: vec4f,
  windT: vec4f,
  clip: vec4f,
  centers: array<vec4f, 14>,
  quality: vec4f,
  aim: vec4f,
  aimInfo: vec4f,
  bendWin: vec4f,
  _p11: vec4f,
  waves: array<vec4f, 4>,
  eye: vec4f,
  ruinVP: mat4x4f,
  ruinInfo: vec4f,
}`,C=`fn hgPhase(mu: f32, g: f32) -> f32 {
  let g2 = g * g;
  return (1.0 - g2) / (12.566371 * pow(max(1.0 + g2 - 2.0 * g * mu, 1e-4), 1.5));
}`,F=`fn skyAirMass(y: f32, h: f32) -> f32 {
  let cy = max(y, 0.0);
  let num = sqrt(cy * cy + 2.0 * h + h * h) - cy;
  let den = sqrt(1.0 + 2.0 * h + h * h) - 1.0;
  return num / den;
}`,ue=`fn skyExpIntegral(h0: f32, h1: f32, dist: f32, H: f32) -> f32 {
  let e0 = exp(-h0 / H);
  let x = (h1 - h0) / H;
  if (abs(x) < 1e-3) {
    return e0 * dist * (1.0 - 0.5 * x + x * x * 0.1666667);
  }
  let e1 = exp(-h1 / H);
  return dist * (e0 - e1) / x;
}`,H=`fn skyRadiance(d0: vec3f) -> vec3f {
  let d = normalize(vec3f(d0.x, max(d0.y, -0.025), d0.z));
  let L = G.sunDir.xyz;
  let mu = dot(d, L);
  let up = max(d.y, 0.0);
  let storm = sat(G.windT.w);
  let dust = sat(0.26 + 0.74 * storm);
  let mR = skyAirMass(up, 0.0085);
  let mO = skyAirMass(up, 0.015);
  let mM = skyAirMass(up, 0.0020);
  let tauR = SKY_TAU_R * mR;
  let tauO = SKY_TAU_O3 * mO;
  let tauM = SKY_TAU_M_BASE * (0.65 + 2.35 * dust) * mM;
  let tauTot = tauR + tauO + tauM;
  let Tv = exp(-tauTot);
  let scatterFrac = vec3f(1.0) - Tv;
  let phaseR = 0.75 * (1.0 + mu * mu);
  let phaseM = hgPhase(mu, 0.58) * 0.56 + hgPhase(mu, 0.84) * 0.34 + hgPhase(mu, 0.945) * 0.10;
  let sun = G.sunColor.rgb;
  let sunLum = max(luma(sun), 0.1);
  let sunUnit = sun / sunLum;
  let sunScale = sunLum / 4.45;
  let lowSun = 1.0 - sat(L.y * 2.8);
  let horizMask = pow(1.0 - up, mix(5.0, 2.6, dust));
  let horizBlueAtten = mix(vec3f(1.0), vec3f(1.06, 0.86, 0.48), horizMask * (0.72 + 0.22 * dust));
  let sunTop = mix(vec3f(0.84, 0.96, 1.10), sunUnit, 0.10 + 0.45 * storm);
  let sunLow = mix(sunUnit * vec3f(1.18, 0.76, 0.36), SKY_DUST_TINT, 0.42);
  let rayleighWeight = tauR / max(tauTot, vec3f(1e-4));
  let rayleighLight = mix(sunTop, sunLow, horizMask * 0.68) * horizBlueAtten;
  var col = rayleighLight * rayleighWeight * scatterFrac * phaseR * (0.86 * sunScale);
  let mieWeight = tauM / max(tauTot, vec3f(1e-4));
  let mieCol = mix(SKY_DUST_TINT, vec3f(1.0, 0.68, 0.34), 0.35);
  col += sun * mieCol * mieWeight * scatterFrac * (0.042 + phaseM * (0.14 + 0.24 * dust)) * (0.26 + 0.74 * horizMask);
  let sunSide = sat(mu * 0.5 + 0.5);
  let beltBand = sstep(0.0, 0.08, up) * (1.0 - sstep(0.07, 0.24, up)) * lowSun * (1.0 - storm * 0.7);
  let antiHorizon = mix(vec3f(0.46, 0.37, 0.32), SKY_BELT_TINT, beltBand);
  let warmHorizon = mix(vec3f(0.86, 0.48, 0.20), vec3f(0.95, 0.52, 0.18), dust);
  let multiTint = mix(antiHorizon, warmHorizon, pow(sunSide, 1.35));
  let multiStrength = (0.035 + 0.56 * horizMask) * (0.90 + 0.35 * storm);
  col += multiTint * scatterFrac * multiStrength * sunScale;
  let apron = pow(sat(mu), 4.0) * pow(1.0 - up, mix(5.8, 3.0, dust)) * lowSun;
  col += sun * vec3f(0.15, 0.060, 0.010) * apron * (0.95 + 0.5 * dust);
  let aureole = hgPhase(mu, 0.74) * 0.016 + hgPhase(mu, 0.935) * 0.0055;
  col += sun * SKY_DUST_TINT * aureole * (0.88 + 0.72 * dust) * (0.55 + 0.45 * Tv.r);
  let zenithPure = pow(up, 1.3) * (1.0 - storm * 0.82);
  col = mix(col, col * vec3f(0.52, 0.84, 1.20), zenithPure * 0.68);
  return max(col, vec3f(0.0));
}`,pe=`fn skyAmbient(n: vec3f) -> vec3f {
  let L = G.sunDir.xyz;
  let storm = sat(G.windT.w);
  let up = sat(n.y * 0.5 + 0.5);
  let sunAz = normalize(L.xz + vec2f(1e-5, 0.0));
  let towardSun = sat(dot(n.xz, sunAz) * 0.5 + 0.5);
  let skyZenith = mix(G.skyFill.rgb * vec3f(0.36, 0.66, 1.18), vec3f(0.46, 0.36, 0.26), storm * 0.78);
  let horizAnti = mix(vec3f(0.12, 0.22, 0.48), vec3f(0.44, 0.36, 0.28), storm * 0.72);
  let horizSun = mix(vec3f(0.46, 0.30, 0.16), vec3f(0.56, 0.38, 0.22), storm * 0.5);
  let skyHoriz = mix(horizAnti, horizSun, towardSun);
  let dome = mix(skyHoriz, skyZenith, pow(sat(n.y), 0.62));
  let skyTerm = dome * (0.74 + 0.26 * towardSun) * up;
  let sunVis = sat(L.y * 2.4 + 0.2);
  let bounce = G.sunColor.rgb * SKY_SAND_ALBEDO * (0.062 * sunVis) * (0.68 + 0.55 * towardSun) * (1.0 - up * 0.88);
  return skyTerm + bounce;
}`,me=`fn aerial(col: vec3f, wp: vec3f) -> vec3f {
  let eye = frame.camPos;
  let ray = wp - eye;
  let dist = length(ray);
  let d = ray / max(dist, 1e-4);
  let L = G.sunDir.xyz;
  let mu = dot(d, L);
  let r2 = dot(ray.xz, ray.xz);
  let dCurved = normalize(vec3f(ray.x, ray.y - r2 / 12742000.0, ray.z));
  let h0 = max(eye.y, -50.0);
  let h1 = max(wp.y, -50.0);
  let dens = G.skyFill.w;
  let blow = G.windT.y;
  let storm = sat(G.windT.w);
  let optDust = skyExpIntegral(h0, h1, dist, 900.0);
  let tauDust = dens * optDust + storm * 0.00042 * dist;
  let optAir = skyExpIntegral(h0, h1, dist, 7500.0);
  let tauAir = 1.6e-5 * optAir;
  var tauBlow = 0.0;
  if (blow > 0.001) {
    let blowDist = min(dist, 900.0);
    let bh0 = max(eye.y - G.eye.w, 0.0);
    let bh1 = max(eye.y + d.y * blowDist - G.eye.w, 0.0);
    let optBlow = skyExpIntegral(bh0, bh1, blowDist, 3.8);
    tauBlow = blow * 0.0046 * optBlow;
  }
  let ext = tauDust * vec3f(0.84, 0.94, 1.12)
          + tauAir * vec3f(0.45, 0.95, 2.25)
          + tauBlow * vec3f(0.82, 0.96, 1.18);
  let T = exp(-ext);
  let far = skyRadiance(dCurved);
  let sun = G.sunColor.rgb;
  let dustPhase = hgPhase(mu, 0.68) * 0.72 + hgPhase(mu, 0.90) * 0.28;
  let forwardGlow = sun * SKY_DUST_TINT * dustPhase * (0.14 + 0.34 * blow + 0.24 * storm);
  let blowWeight = sat(tauBlow / max(tauDust + tauAir + tauBlow, 1e-4));
  let blowScatter = (sun * 0.11 + G.skyFill.rgb * 0.28) * SKY_SAND_ALBEDO * 1.35;
  let baseScatter = mix(far, blowScatter, blowWeight * 0.58);
  let edge = smoothstep(11000.0, 15500.0, dist);
  let inscatter = mix(baseScatter + forwardGlow * (0.28 + 0.26 * blowWeight), far, edge);
  return mix(col * T + inscatter * (vec3f(1.0) - T), far, edge);
}`,ln=`fn rnd4(h: u32) -> vec4f {
  let a = pcg(h);
  let b = pcg(a);
  return vec4f(f32(a & 0xffffu), f32(a >> 16u), f32(b & 0xffffu), f32(b >> 16u)) / 65535.0;
}`,ve=`fn bendTexel(c: vec2i) -> vec2f {
  let n = i32(G.bendWin.w);
  let d = c - vec2i(G.bendWin.xy);
  if (any(d < vec2i(0)) || any(d >= vec2i(n))) { return vec2f(0.0); }
  let s = ((c % vec2i(n)) + vec2i(n)) % vec2i(n);
  return textureLoad(bendTex, s, 0).xy;
}`,he=`fn bendAt(xz: vec2f) -> vec2f {
  if (G.quality.z < 0.5) { return vec2f(0.0); }
  let q = xz / G.bendWin.z - 0.5;
  let fi = floor(q);
  let i = vec2i(fi);
  let f = q - fi;
  let a = bendTexel(i);
  let b = bendTexel(i + vec2i(1, 0));
  let c = bendTexel(i + vec2i(0, 1));
  let d = bendTexel(i + vec2i(1, 1));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}`,Ge=`fn wavesAt(xz: vec2f) -> f32 {
  var h = 0.0;
  for (var i = 0; i < 4; i++) {
    let w = G.waves[i];
    if (w.w <= 0.0) { continue; }
    let d = length(xz - w.xy) - w.z;
    h += w.w * exp(-d * d / 1.8) * sat(1.0 - d * 0.15);
  }
  return h;
}`,Ie=`fn orenNayar(n: vec3f, L: vec3f, V: vec3f, sigma: f32) -> f32 {
  let NoL = dot(n, L);
  let NoV = max(dot(n, V), 1e-3);
  if (NoL <= 0.0) { return 0.0; }
  let s2 = sigma * sigma;
  let A = 1.0 - 0.5 * s2 / (s2 + 0.33);
  let B = 0.45 * s2 / (s2 + 0.09);
  let lp = normalize(L - n * NoL + vec3f(1e-5, 0.0, 0.0));
  let vp = normalize(V - n * NoV + vec3f(1e-5, 0.0, 0.0));
  let cphi = max(dot(lp, vp), 0.0);
  let ti = acos(clamp(NoL, -1.0, 1.0));
  let tr = acos(clamp(NoV, -1.0, 1.0));
  let alpha = max(ti, tr);
  let beta = min(ti, tr);
  return NoL * (A + B * cphi * sin(alpha) * tan(beta));
}`,qe=`fn ggxSpec(n: vec3f, V: vec3f, L: vec3f, rough: f32, f0: f32) -> f32 {
  let H = normalize(V + L);
  let NoH = max(dot(n, H), 0.0);
  let NoL = max(dot(n, L), 0.0);
  let NoV = max(dot(n, V), 1e-3);
  let a2 = rough * rough * rough * rough;
  let dd = NoH * NoH * (a2 - 1.0) + 1.0;
  let D = a2 / (3.14159265 * dd * dd);
  let k = rough * rough * 0.5;
  let Gv = NoV / (NoV * (1.0 - k) + k);
  let Gl = NoL / (NoL * (1.0 - k) + k);
  let F = f0 + (1.0 - f0) * pow(1.0 - max(dot(H, V), 0.0), 5.0);
  return D * Gv * Gl * F * NoL / (4.0 * NoV * max(NoL, 1e-3));
}`,Ve=`fn sunShadow(p: vec3f, foot: f32) -> f32 {
  if (length(p.xz - frame.camPos.xz) > 3200.0) { return 1.0; }
  let L = G.sunDir.xyz;
  let lxz = length(L.xz);
  if (lxz < 1e-3) { return 1.0; }
  let dir = L.xz / lxz;
  let tanE = L.y / lxz;
  let steps = i32(G.quality.x);
  var t = max(0.3, foot * 2.0);
  let grow = pow(700.0 / t, 1.0 / max(f32(steps), 1.0));
  let y0 = p.y + 0.03 + foot * 0.3;
  var res = 1.0;
  for (var k = 0; k < 40; k++) {
    if (k >= steps) { break; }
    let hr = y0 + t * tanE;
    if (hr > 480.0) { break; }
    let hg = groundAt(p.xz + dir * t, t * 0.08);
    res = min(res, sat(0.5 + (hr - hg) / (t * 0.03)));
    if (res < 0.005) { break; }
    t *= grow;
  }
  return res * res * (3.0 - 2.0 * res);
}`,Me=`fn ruinShadowAt(p: vec3f, n: vec3f) -> f32 {
  if (G.ruinInfo.x < 0.5) { return 1.0; }
  let c = G.ruinVP * vec4f(p + n * 0.04 + G.sunDir.xyz * 0.03, 1.0);
  let ndc = c.xyz / c.w;
  let uv = ndc.xy * vec2f(0.5, -0.5) + 0.5;
  if (any(uv < vec2f(0.0)) || any(uv > vec2f(1.0))) { return 1.0; }
  let cmp = ndc.z * 1.0004 + 1e-5;
  let texel = 1.0 / vec2f(textureDimensions(ruinShadow));
  var s = 0.0;
  for (var j = -1; j <= 1; j++) {
    for (var i = -1; i <= 1; i++) {
      let w = (2.0 - f32(abs(i))) * (2.0 - f32(abs(j))) / 16.0;
      s += textureSampleCompareLevel(ruinShadow, samp_shadow, uv + texel * vec2f(f32(i), f32(j)), cmp) * w;
    }
  }
  return s;
}`,Oe=`fn ruinShadow1(p: vec3f) -> f32 {
  let c = G.ruinVP * vec4f(p, 1.0);
  let ndc = c.xyz / c.w;
  let uv = ndc.xy * vec2f(0.5, -0.5) + 0.5;
  if (any(uv < vec2f(0.0)) || any(uv > vec2f(1.0))) { return 1.0; }
  return textureSampleCompareLevel(ruinShadow, samp_shadow, uv, ndc.z * 1.0004 + 1e-5);
}`,Ue=`fn ruinCover(p: vec3f) -> f32 {
  let l = p.xz - RUIN_C;
  let y = p.y - RUIN_FLOOR;
  if (abs(l.x) > 21.0 || abs(l.y) > 25.0 || y > 17.0) { return 0.0; }
  var c = 0.0;
  if (y < 6.0 && l.x > 11.0 && l.x < 17.3 && ((l.y > -8.0 && l.y < -0.2) || (l.y > 3.8 && l.y < 8.0) || (l.y > 12.0 && l.y < 20.0))) { c = 1.0; }
  if (y < 8.0 && l.x > -17.3 && l.x < -11.0 && ((l.y > -4.4 && l.y < 2.6) || (l.y > 6.8 && l.y < 18.0))) { c = max(c, 0.9); }
  let dr = length(l - vec2f(0.0, -13.6));
  if (dr < 7.2 && y < 9.5 + sqrt(max(51.84 - dr * dr, 0.0)) - 0.6) { c = max(c, select(1.0, 0.75, dr < 1.1)); }
  if (length(l - vec2f(13.6, -17.6)) < 3.6 && y < 21.8) { c = 1.0; }
  return c;
}`,Pe=`fn ruinShafts(wp: vec3f, pix: vec2f) -> vec3f {
  if (G.ruinInfo.y <= 0.0) { return vec3f(0.0); }
  let eye = frame.camPos;
  let lo = vec3f(RUIN_C.x - 21.0, RUIN_FLOOR - 1.0, RUIN_C.y - 25.0);
  let hi = vec3f(RUIN_C.x + 21.0, RUIN_FLOOR + 17.0, RUIN_C.y + 25.0);
  let d = wp - eye;
  let len = length(d);
  let dir = d / max(len, 1e-4);
  let inv = 1.0 / select(dir, vec3f(1e-6), abs(dir) < vec3f(1e-6));
  let t0 = (lo - eye) * inv;
  let t1 = (hi - eye) * inv;
  let tmin = max(max(min(t0.x, t1.x), min(t0.y, t1.y)), max(min(t0.z, t1.z), 0.0));
  let tmax = min(min(max(t0.x, t1.x), max(t0.y, t1.y)), min(max(t0.z, t1.z), len));
  if (tmax <= tmin) { return vec3f(0.0); }
  let n = 20.0;
  let dt = (tmax - tmin) / n;
  let jit = fract(52.9829189 * fract(dot(pix, vec2f(0.06711056, 0.00583715))));
  var acc = 0.0;
  for (var i = 0; i < 20; i++) {
    let t = tmin + (f32(i) + jit) * dt;
    let q = eye + dir * t;
    let cover = ruinCover(q);
    let dens = mix(0.0025, 0.03, cover) * (0.6 + 0.8 * vnoise(q.xz * 0.35 + vec2f(q.y * 0.5, G.windT.z * 0.15)));
    acc += ruinShadow1(q) * dens * dt;
  }
  let mu = dot(dir, G.sunDir.xyz);
  return G.sunColor.rgb * vec3f(1.0, 0.78, 0.55) * acc * (hgPhase(mu, 0.6) * 3.0 + 0.08) * G.ruinInfo.y;
}`,Be=`fn sandTexel(L: u32, c: vec2i, n: i32) -> vec2f {
  let s = ((c % vec2i(n)) + vec2i(n)) % vec2i(n);
  if (L == 0u) { return unpack2x16float(textureLoad(sandL0, s, 0).r); }
  return unpack2x16float(textureLoad(sandL1, s, 0).r);
}`,Ee=`fn sandLevel(L: u32, xz: vec2f) -> vec2f {
  let W = sandWin(L);
  let n = i32(W.w);
  let q = xz / W.z - 0.5;
  let fi = floor(q);
  let i = vec2i(fi);
  let f = q - fi;
  let a = sandTexel(L, i, n);
  let b = sandTexel(L, i + vec2i(1, 0), n);
  let c = sandTexel(L, i + vec2i(0, 1), n);
  let d = sandTexel(L, i + vec2i(1, 1), n);
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}`,We=`fn sandInside(L: u32, xz: vec2f) -> f32 {
  let W = sandWin(L);
  if (W.w <= 0.0) { return 0.0; }
  let q = (xz - W.xy) / (W.z * W.w);
  let e = min(min(q.x, 1.0 - q.x), min(q.y, 1.0 - q.y));
  return smoothstep(0.02, 0.1, e);
}`,Ce=`fn sandAt(xz: vec2f) -> vec3f {
  let k0 = sandInside(0u, xz);
  let k1 = sandInside(1u, xz);
  var v = vec2f(0.0);
  var w = 0.0;
  if (k1 > 0.0) { v = sandLevel(1u, xz); w = k1; }
  if (k0 > 0.0) { v = mix(v, sandLevel(0u, xz), k0); w = max(w, k0); }
  return vec3f(v, w);
}`,Fe=`fn sandParallax(p: vec3f, v: vec3f, dist: f32) -> vec2f {
  if (SV.now.w < 0.5 || dist > 12.0 || v.y < 0.08) { return p.xz; }
  let top = 0.03;
  let bottom = -0.06;
  let run = -v.xz / v.y;
  let reach = length(run) * (top - bottom);
  let n = clamp(ceil(reach / (SV.l0.z * 0.5)), 4.0, 20.0);
  let dy = (top - bottom) / n;
  var xz = p.xz - run * top;
  var y = top;
  var gap = sandAt(xz).x - y;
  if (gap >= 0.0) { return xz; }
  for (var i = 0; i < 20; i++) {
    if (f32(i) >= n) { break; }
    let nxz = xz + run * dy;
    let ny = y - dy;
    let ngap = sandAt(nxz).x - ny;
    if (ngap >= 0.0) {
      let f = gap / (gap - ngap);
      return mix(xz, nxz, f);
    }
    xz = nxz;
    y = ny;
    gap = ngap;
  }
  return xz;
}`,He=`fn sandMarksAt(p: vec3f, v: vec3f, dist: f32, foot: f32) -> vec4f {
  if (SV.now.y < 0.5 || dist > 140.0) { return vec4f(0.0); }
  let xz = sandParallax(p, v, dist);
  let here = sandAt(xz);
  if (here.z <= 0.0) { return vec4f(0.0); }
  let e = sandTexelAt(xz);
  let hx = sandAt(xz + vec2f(e, 0.0)).x - sandAt(xz - vec2f(e, 0.0)).x;
  let hz = sandAt(xz + vec2f(0.0, e)).x - sandAt(xz - vec2f(0.0, e)).x;
  let fine = 1.0 - smoothstep(1.5, 4.0, foot / e);
  let grad = vec2f(hx, hz) / (2.0 * e) * here.z * mix(0.35, 1.0, fine);
  let fresh = select(0.0, 1.0 - smoothstep(0.0, 0.25, SV.now.x - here.y), here.y > 0.0);
  return vec4f(grad, fresh * here.z, clamp(-here.x / 0.04, 0.0, 1.0) * here.z);
}`,fn=`fn cornerOf(c: u32) -> vec2i {
  switch c {
    case 0u: { return vec2i(0, 0); }
    case 1u: { return vec2i(0, 1); }
    case 2u: { return vec2i(1, 0); }
    case 3u: { return vec2i(0, 1); }
    case 4u: { return vec2i(1, 1); }
    default: { return vec2i(1, 0); }
  }
}`,dn=`fn _weft_orig_vsTerrain(vi: u32, li: u32) -> TOut {
  var o: TOut;
  let N = u32(G.clip.y);
  let half = i32(N / 2u);
  let quarter = i32(N / 4u);
  let q = vi / 6u;
  let qi = vec2i(i32(q % N), i32(q / N)) - vec2i(half);
  let C = G.centers[li];
  if (f32(li) > G.clip.w + 0.5) {
    let d = vec2i(C.zw);
    if (all(qi >= d - vec2i(quarter)) && all(qi < d + vec2i(quarter))) {
      o.pos = vec4f(0.0, 0.0, -1.0, 1.0);
      o.wp = vec3f(0.0);
      o.lod = 1.0;
      return o;
    }
  }
  let s = G.clip.x * exp2(f32(li));
  let gf = vec2f(qi + cornerOf(vi % 6u));
  let edge = max(abs(gf.x), abs(gf.y)) / f32(half);
  let last = f32(li) >= G.clip.z - 1.5;
  let morph = select(sstep(0.74, 0.95, edge), 0.0, last);
  let odd = gf - 2.0 * floor(gf * 0.5);
  let xz = C.xy + (gf - odd * morph) * s;
  let lod = s * (1.0 + morph);
  let h = groundAt(xz, lod);
  o.wp = vec3f(xz.x, h, xz.y);
  let r = xz - frame.camPos.xz;
  o.pos = clipAt(vec3f(xz.x, h - dot(r, r) / 12742000.0, xz.y));
  o.lod = lod;
  return o;
}`,cn=`fn ripples(xz: vec2f, foot: f32) -> vec3f {
  let lam = 0.105;
  let fade = 1.0 - sstep(lam * 0.45, lam * 1.1, foot);
  if (fade <= 0.0) { return vec3f(0.0); }
  let u = dot(xz, WIND_DIR);
  let w0 = vnoise(xz / 1.25);
  let warp = 1.7 * w0 + 5.0 * vnoise(xz / 8.5 + vec2f(3.0, 1.0));
  let ph = u / lam + warp;
  let f = fract(ph);
  let k = 0.75;
  let a = 0.0062 * (0.6 + 0.7 * vnoise(xz / 3.0 + vec2f(9.0, 2.0)));
  var dr = select(-1.0 / (1.0 - k), 1.0 / k, f < k);
  let c = min(abs(f - k), min(f, 1.0 - f)) * 14.0;
  dr *= sat(c);
  let dhdu = a * dr / lam;
  let ew = 0.07;
  let wx = 1.7 * (vnoise((xz + vec2f(ew, 0.0)) / 1.25) - w0) / ew;
  let wz = 1.7 * (vnoise((xz + vec2f(0.0, ew)) / 1.25) - w0) / ew;
  let grad = (WIND_DIR + vec2f(wx, wz) * lam) * dhdu;
  return vec3f(grad * fade, fade);
}`,un=`fn megaRipples(xz: vec2f, foot: f32) -> vec2f {
  let lam = 0.6;
  let fade = 1.0 - sstep(lam * 0.4, lam * 1.0, foot);
  if (fade <= 0.0) { return vec2f(0.0); }
  let u = dot(xz, WIND_DIR);
  let ph = u / lam + 2.2 * gnoise(xz / 6.0 + vec2f(1.0, 7.0));
  let s = sin(ph * 6.2831853);
  let c = cos(ph * 6.2831853);
  let dr = (c + 0.35 * cos(ph * 12.566371)) * 6.2831853 / lam;
  return WIND_DIR * dr * 0.008 * fade * (0.6 + 0.4 * s * s);
}`,pn=`fn glitter(p: vec3f, n: vec3f, V: vec3f, L: vec3f, foot: f32) -> f32 {
  let Hh = normalize(L + V);
  let t1 = normalize(cross(n, vec3f(0.0, 0.0, 1.0)));
  let t2 = cross(n, t1);
  var g = 0.0;
  for (var lv = 0; lv < 2; lv++) {
    let cs = select(0.03, 0.0065, lv == 0);
    let k = foot / cs;
    if (k > 3.0) { continue; }
    let c = vec3i(floor(p / cs)) + vec3i(lv * 7919, 0, 0);
    let r = rnd4(hash3u(c));
    let a = r.x * 6.2831853;
    let m = normalize(n + (t1 * cos(a) + t2 * sin(a)) * sqrt(r.y) * 0.95);
    let d = dot(m, Hh);
    let glint = smoothstep(0.9975, 0.9996, d) * step(r.z, 0.3);
    g += glint * min(1.0, 1.0 / max(k * k, 1e-4)) * (1.0 - sstep(1.5, 3.0, k)) * (0.5 + r.w);
  }
  return g;
}`,mn=`fn cracks(xz: vec2f) -> vec2f {
  let q = xz / 0.75;
  let fi = floor(q);
  let i = vec2i(fi);
  let f = q - fi;
  var d1 = 9.0;
  var d2 = 9.0;
  var shade = 0.0;
  for (var y = -1; y <= 1; y++) {
    for (var x = -1; x <= 1; x++) {
      let c = i + vec2i(x, y);
      let r = rnd4(hash2i(c + vec2i(4441, 337)));
      let o = vec2f(f32(x), f32(y)) + r.xy * 0.8 + 0.1 - f;
      let d = dot(o, o);
      if (d < d1) { d2 = d1; d1 = d; shade = r.z; } else if (d < d2) { d2 = d; }
    }
  }
  return vec2f((sqrt(d2) - sqrt(d1)) * 0.75 * 0.5, shade);
}`,vn=`fn ruinPaving(xz: vec2f, foot: f32) -> vec3f {
  let rp = ruinPad(xz);
  if (rp.z > -0.6) { return vec3f(0.0); }
  let film = vnoise(xz * 0.7 + vec2f(3.0, 1.0)) * 0.12;
  let show = (1.0 - sstep(0.05, 0.3, rp.y + film)) * sstep(-0.6, -1.4, rp.z);
  if (show <= 0.0) { return vec3f(0.0); }
  let l = xz - RUIN_C;
  let row = floor(l.y / 0.9);
  let qx = l.x / 1.2 + row * 0.37;
  let cell = vec2f(floor(qx), row);
  let ju = min(fract(qx), 1.0 - fract(qx)) * 1.2;
  let jv = min(fract(l.y / 0.9), 1.0 - fract(l.y / 0.9)) * 0.9;
  let joint = 1.0 - smoothstep(0.0, 0.015 + foot * 0.6, min(ju, jv));
  let shade = unitOf(hash2i(vec2i(cell) + vec2i(71, 13)));
  return vec3f(show, shade, joint);
}`,hn=`fn aimRing(xz: vec2f) -> vec3f {
  if (G.aim.w <= 0.0) { return vec3f(0.0); }
  let d = length(xz - G.aim.xz);
  let r = G.aim.w;
  let rr = (d - r) / max(r * 0.025, 0.02);
  let ring = exp(-rr * rr);
  let fill = sat(1.0 - d / r) * 0.12;
  let pulse = 0.75 + 0.25 * sin(G.windT.z * 6.0);
  let held = G.aimInfo.y;
  return vec3f(1.0, 0.72, 0.38) * (ring * (0.35 + held) + fill * (0.25 + held)) * pulse * 0.7;
}`,gn=`@fragment fn fsTerrain(i: TOut) -> @location(0) vec4f {
  let p = i.wp;
  let toEye = frame.camPos - p;
  let dist = length(toEye);
  let V = toEye / dist;
  let pixAng = 2.0 * tan(frame.fovY * 0.5) / frame.res.y;
  let foot = dist * pixAng;
  let e = clamp(foot * 1.25, 0.03, 40.0);
  let lod = max(e, i.lod * 0.25);
  let s0 = duneSample(p.xz, lod);
  let b0 = bendAt(p.xz);
  let w0 = wavesAt(p.xz);
  let h0 = s0.x + b0.x + w0;
  let hx = duneHeight(p.xz + vec2f(e, 0.0), lod) + wavesAt(p.xz + vec2f(e, 0.0)) - s0.x - w0;
  let hz = duneHeight(p.xz + vec2f(0.0, e), lod) + wavesAt(p.xz + vec2f(0.0, e)) - s0.x - w0;
  var gradM = vec2f(hx, hz) / e;
  if (G.quality.z > 0.5) {
    let eb = max(e, 0.17);
    let bx = bendAt(p.xz + vec2f(eb, 0.0)).x - bendAt(p.xz - vec2f(eb, 0.0)).x;
    let bz = bendAt(p.xz + vec2f(0.0, eb)).x - bendAt(p.xz - vec2f(0.0, eb)).x;
    gradM += vec2f(bx, bz) / (2.0 * eb);
  }
  let slope = length(gradM);
  let nMacro = normalize(vec3f(-gradM.x, 1.0, -gradM.y));
  let crest = s0.y;
  let rock = s0.z;
  let playa = s0.w;
  let footG = foot / max(dot(nMacro, V), 0.12);
  var grad = gradM;
  let pave = ruinPaving(p.xz, foot);
  let sandShare = (1.0 - rock) * (1.0 - sstep(0.4, 0.9, playa)) * (1.0 - pave.x);
  let rippleMask = (1.0 - sstep(0.3, 0.48, slope)) * (1.0 - crest * 0.8) * sandShare * (1.0 - sat(b0.y));
  var rippleLeft = 0.0;
  if (rippleMask > 0.0) {
    let r = ripples(p.xz, footG);
    grad += r.xy * rippleMask;
    rippleLeft = (1.0 - r.z) * rippleMask;
    grad += megaRipples(p.xz, footG) * rippleMask * (1.0 - sstep(1.0, 8.0, h0)) ;
  }
  var albedo = vec3f(0.0);
  let tint = vnoise(p.xz / 900.0 + vec2f(2.0, 5.0));
  let sand = mix(vec3f(0.66, 0.37, 0.17), vec3f(0.72, 0.47, 0.25), tint) * (0.93 + 0.1 * sat(p.y / 70.0));
  albedo = sand;
  var rough = 0.42;
  if (playa > 0.0) {
    let crust = sstep(0.6, 0.76, vnoise(p.xz / 19.0 + vec2f(3.0, 8.0)) * 0.75 + vnoise(p.xz / 5.0) * 0.15 + playa * 0.12) * sstep(0.4, 0.9, playa)
      * (1.0 - sstep(0.02, 0.08, abs(b0.x))) * (1.0 - sstep(0.25, 0.5, slope));
    if (crust > 0.0) {
      let ck = cracks(p.xz);
      let crackFade = 1.0 - sstep(0.02, 0.09, foot);
      let line = (1.0 - sstep(0.0, max(0.012, foot * 0.7), ck.x)) * crackFade;
      let lip = sstep(0.0, 0.04, ck.x) * (1.0 - sstep(0.04, 0.1, ck.x)) * crackFade;
      let clay = mix(vec3f(0.5, 0.4, 0.31), vec3f(0.56, 0.45, 0.35), ck.y) * (1.0 - line * 0.5) * (1.0 + lip * 0.1);
      albedo = mix(albedo, clay, crust);
    }
    rough = mix(rough, 0.6, playa);
  }
  if (rock > 0.0) {
    let band = vnoise(vec2f(p.y / 7.0 + 2.0 * vnoise(p.xz / 160.0), 0.5));
    let strata = mix(vec3f(0.47, 0.22, 0.12), vec3f(0.66, 0.42, 0.26), band) * (0.85 + 0.25 * vnoise(vec2f(p.y / 1.6, 3.0)));
    albedo = mix(albedo, strata, sat(rock * sstep(0.35, 0.8, slope)));
  }
  if (pave.x > 0.0) {
    let stone = mix(vec3f(0.55, 0.38, 0.25), vec3f(0.66, 0.48, 0.32), pave.y) * (0.9 + 0.12 * vnoise(p.xz * 3.1));
    albedo = mix(albedo, mix(stone, sand * 0.95, pave.z * 0.8), pave.x);
    rough = mix(rough, 0.75, pave.x);
  }
  let bent = sstep(0.02, 0.2, abs(b0.x));
  if (bent > 0.0) {
    let layers = 0.94 + 0.06 * sin(p.y * 78.5 + 3.0 * vnoise(p.xz * 1.7)) * (1.0 - sstep(0.02, 0.06, foot));
    albedo = mix(albedo, sand * mix(1.0, 0.88, sat(b0.y)) * mix(1.0, layers, sstep(0.6, 1.2, slope)), bent);
  }
  let mk = sandMarksAt(p, V, dist, foot);
  grad += mk.xy;
  albedo *= 1.0 - 0.1 * mk.z - 0.16 * mk.w;
  var n = normalize(vec3f(-grad.x, 1.0, -grad.y));
  let wdir = G.wind.xy;
  let gust = gustAt(p.xz, G.wind.w, G.windT.x);
  let blow = saltation(G.wind.z * gust);
  var streak = 0.0;
  if (blow > 0.0 && dist < 260.0) {
    let uu = dot(p.xz, wdir);
    let vv = -p.x * wdir.y + p.z * wdir.x;
    let tt = G.wind.w * (0.8 + 0.4 * gust);
    let fil = vnoise(vec2f((uu - tt) / 12.0, vv / 0.09)) * vnoise(vec2f((uu - tt * 1.25) / 3.5, vv / 0.05 + 5.0));
    let sheet = vnoise(vec2f((uu - tt * 0.8) / 18.0, vv / 6.0 + 2.0));
    let aa = 1.0 - sstep(0.04, 0.3, foot);
    streak = sstep(0.2, 0.5, fil) * aa * sstep(0.35, 0.7, sheet) * sat(blow * 1.4) * (1.0 - sstep(0.35, 0.55, slope)) * sandShare * (1.0 - sstep(60.0, 250.0, dist));
  }
  let L = G.sunDir.xyz;
  let E = G.sunColor.rgb;
  let sh = select(sunShadow(p, foot) * ruinShadowAt(p, nMacro), 0.0, dot(nMacro, L) < -0.05);
  let cover = ruinCover(p + vec3f(0.0, 0.3, 0.0));
  let diffuse = orenNayar(n, L, V, 0.55);
  let back = 1.0 + 0.3 * exp(-(1.0 - dot(V, L)) * 30.0);
  let rippleShade = 1.0 - 0.14 * rippleLeft * sat(1.0 - L.y * 3.0);
  let occl = 0.82 + 0.18 * sat(1.0 - crest) * sat(0.5 + h0 / 30.0);
  var col = albedo * (E * diffuse * sh * back * rippleShade / 3.14159265 + skyAmbient(n) * occl * mix(1.0, 0.16, cover) + E * vec3f(0.07, 0.05, 0.03) * cover);
  col += E * ggxSpec(nMacro, V, L, 0.5, 0.04) * sh * 0.4 * sandShare;
  let rim = pow(1.0 - sat(dot(nMacro, V)), 5.0) * pow(sat(-dot(V.xz, normalize(L.xz + vec2f(1e-5)))), 2.0);
  col += E * albedo * rim * 0.45 * (0.4 + 0.6 * sh);
  if (G.quality.y > 0.5 && sh > 0.0 && dist < 60.0) {
    col += E * glitter(p, n, V, L, foot) * 14.0 * sh * sandShare * (1.0 - streak * 0.7);
  }
  col = mix(col, (E * 0.16 * sh + skyAmbient(vec3f(0.0, 1.0, 0.0))) * sand * 1.2, streak * 0.18);
  col += aimRing(p.xz);
  col += ruinShafts(p, i.pos.xy);
  col = aerial(col, p);
  return vec4f(col, 1.0);
}`,xn="@vertex fn vsTerrain(@builtin(vertex_index) vi: u32, @builtin(instance_index) li: u32) -> TOut { var _wo = _weft_orig_vsTerrain(vi, li); _wo.pos = _weft_ibias(_wo.pos, li); return _wo; }",be=N({id:"worlds/eric-singing-dunes/shaders/terrain.wgsl",label:"terrain",code:Re+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(5) var samp_shadow: sampler_comparison;
fn fromEye(p: vec3f) -> vec3f { return (p - frame.camPos) - frame.camLo; }
fn clipAt(p: vec3f) -> vec4f { return frame.viewProjRel * vec4f(fromEye(p), 1.0); }
`+U+`
fn sandHash(c: vec2i) -> u32 { return sandPcg(bitcast<u32>(c.x) + sandPcg(bitcast<u32>(c.y))); }
fn sandUnit(h: u32) -> f32 { return f32(h & 0xffffffu) / 16777215.0; }
`+P+`
fn sandQuint(t: vec2f) -> vec2f { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }
`+B+`
`+E+`
`+W+`
`+ee+`
fn sandSmax(a: f32, b: f32, k: f32) -> f32 { return -sandSmin(-a, -b, k); }
const SAND_TAN_REPOSE = 0.60086062;
`+ne+`
`+te+`
`+se+`
struct DraaSet {
  heights: vec2f,
  scales: vec2f,
  warp: vec2f,
  seed: vec2f,
}
`+ie+`
const LAM1 = 128.0;
const LAM2 = 58.0;
const WIND_DIR = vec2f(0.34013608, 0.94037623);
const WIND2_DIR = vec2f(0.97772893, 0.20987172);
const PLAYA_IN = 62.0;
const PLAYA_OUT = 165.0;
`+re+`
`+ae+`
const DRAA = DraaSet(vec2f(74.0, 26.0), vec2f(1150.0, 470.0), vec2f(240.0, 1700.0), vec2f(0.0, 0.0));
fn pcg(x: u32) -> u32 { return sandPcg(x); }
fn hash2i(c: vec2i) -> u32 { return sandHash(c); }
fn unitOf(h: u32) -> f32 { return sandUnit(h); }
fn sstep(a: f32, b: f32, x: f32) -> f32 { return sandStep(a, b, x); }
fn vnoise(p: vec2f) -> f32 { return sandVnoise(p); }
fn gnoise(p: vec2f) -> f32 { return sandGnoise(p); }
fn smax(a: f32, b: f32, k: f32) -> f32 { return sandSmax(a, b, k); }
const RUIN_C = vec2f(-90.0, -470.0);
const RUIN_FLOOR = 53.5;
const RUIN_HALF = vec2f(18.0, 22.0);
`+oe+`
`+le+`
`+fe+`
`+de+`
`+ce+`
fn duneHeight(p: vec2f, lod: f32) -> f32 { return duneSample(p, lod).x; }
`+Ne+`
const SAND_SALTATION_V = 6.2;
`+De+`
fn gustAt(p: vec2f, travel: f32, t: f32) -> f32 { return sandGust(p, WIND_DIR, travel, t, 190.0); }
fn saltation(v: f32) -> f32 { return sandSaltation(v); }
`+on+`
@group(1) @binding(0) var<uniform> G: Globals;
@group(1) @binding(1) var bendTex: texture_2d<f32>;
@group(1) @binding(2) var ruinShadow: texture_depth_2d;
const SKY_TAU_R = vec3f(0.050, 0.146, 0.420);
const SKY_TAU_O3 = vec3f(0.034, 0.040, 0.002);
const SKY_TAU_M_BASE = vec3f(0.018, 0.025, 0.040);
const SKY_DUST_TINT = vec3f(1.0, 0.58, 0.22);
const SKY_BELT_TINT = vec3f(0.56, 0.34, 0.38);
const SKY_SAND_ALBEDO = vec3f(0.66, 0.45, 0.27);
`+C+`
`+F+`
`+ue+`
`+H+`
`+pe+`
`+me+`
fn sat(x: f32) -> f32 { return clamp(x, 0.0, 1.0); }
fn luma(c: vec3f) -> f32 { return dot(c, vec3f(0.2126, 0.7152, 0.0722)); }
fn hash3u(p: vec3i) -> u32 { return pcg(bitcast<u32>(p.x) + pcg(bitcast<u32>(p.y) + pcg(bitcast<u32>(p.z)))); }
`+ln+`
`+ve+`
`+he+`
`+Ge+`
fn groundAt(xz: vec2f, lod: f32) -> f32 { return duneHeight(xz, lod) + bendAt(xz).x + wavesAt(xz); }
`+Ie+`
`+qe+`
`+Ve+`
`+Me+`
`+Oe+`
`+Ue+`
`+Pe+`
struct SandView { l0: vec4f, l1: vec4f, now: vec4f }
@group(3) @binding(0) var<uniform> SV: SandView;
@group(3) @binding(1) var sandL0: texture_2d<u32>;
@group(3) @binding(2) var sandL1: texture_2d<u32>;
`+Be+`
fn sandWin(L: u32) -> vec4f { return select(SV.l1, SV.l0, L == 0u); }
`+Ee+`
`+We+`
`+Ce+`
fn sandTexelAt(xz: vec2f) -> f32 { return select(SV.l1.z, SV.l0.z, sandInside(0u, xz) > 0.5); }
`+Fe+`
`+He+`
struct TOut {
  @builtin(position) pos: vec4f,
  @location(0) wp: vec3f,
  @location(1) lod: f32,
}
`+fn+`
`+dn+`
`+cn+`
`+un+`
`+pn+`
`+mn+`
`+vn+`
`+hn+`
`+gn+`
override WEFT_INST_BIAS: f32 = 0.0;
`+Le+`
`+xn,files:["worlds/eric-singing-dunes/shaders/terrain.wgsl","worlds/eric-singing-dunes/shaders/lighting.wgsl","worlds/eric-singing-dunes/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-singing-dunes/shaders/wind.wgsl","worlds/eric-singing-dunes/shaders/dunes.wgsl","node_modules/.pnpm/@ericrius1+loom@https+++codeload.github.com+ericrius1+weft+tar.gz+e35f1286947e202d1f690_decd5fff0c0ab054eaecaff398a60b15/node_modules/@ericrius1/loom/dist/shaders/sand_dunes.wgsl","node_modules/.pnpm/@ericrius1+loom@https+++codeload.github.com+ericrius1+weft+tar.gz+e35f1286947e202d1f690_decd5fff0c0ab054eaecaff398a60b15/node_modules/@ericrius1/loom/dist/shaders/sand_noise.wgsl","node_modules/.pnpm/@ericrius1+loom@https+++codeload.github.com+ericrius1+weft+tar.gz+e35f1286947e202d1f690_decd5fff0c0ab054eaecaff398a60b15/node_modules/@ericrius1/loom/dist/shaders/sand_aeolian.wgsl","worlds/eric-singing-dunes/shaders/sky.wgsl","node_modules/.pnpm/@ericrius1+loom@https+++codeload.github.com+ericrius1+weft+tar.gz+e35f1286947e202d1f690_decd5fff0c0ab054eaecaff398a60b15/node_modules/@ericrius1/loom/dist/shaders/sand_read.wgsl"],runs:[1,3,4,17,3,22,21,3,29,23,3,34,24,3,38,25,3,41,26,7,5,31,7,11,33,7,14,35,7,18,60,7,44,76,6,12,77,6,14,90,6,30,102,6,44,115,6,58,121,6,66,129,5,6,131,5,9,135,5,14,140,5,21,146,5,28,147,5,31,151,5,36,161,5,47,165,5,52,189,5,78,206,5,96,220,5,111,221,8,7,226,8,13,227,8,15,231,4,9,233,2,7,254,9,11,260,9,18,264,9,24,270,9,32,279,9,43,286,9,52,289,9,56,295,9,64,297,9,68,302,9,75,306,9,81,309,9,86,312,9,91,319,9,100,321,9,104,323,9,108,325,9,111,327,9,287,333,9,295,334,9,297,337,9,302,339,9,306,341,9,309,343,9,314,350,9,323,352,9,326,357,9,333,359,9,337,361,9,341,369,9,351,373,9,357,374,9,360,377,9,365,380,9,370,384,2,32,392,2,43,399,2,51,411,2,65,421,2,77,422,1,6,438,1,23,452,1,39,453,1,41,475,1,68,492,1,86,499,1,95,504,1,101,506,1,104,511,1,112,519,1,121,527,1,130,539,10,11,543,10,16,548,10,22,549,10,25,562,10,40,569,10,49,578,10,60,579,10,64,606,10,93,614,10,102,619,0,17,624,0,23,625,0,25,634,0,35,642,0,44,656,0,59,661,0,65,666,0,74,675,0,84,678,0,88,681,0,92,687,0,100,695,0,109,698,0,114,713,0,130,717,0,136,736,0,159,752,0,177,763,0,189,779,0,206,790,0,218,791,0,221,803,0,234,807,0,240,814,0,248,820,0,255,825,0,261,830,0,267,835,0,273,839,0,279,846,0,287,852,0,295,855,0,299,857,0,302,858,0,304,861,0,308,862,0,310,864,0,313,873,0,323],reflect:{structs:{Frame:q,DuneSet:V,DraaSet:M,Globals:O,SandView:Te,TOut:an},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},SV:{name:"SV",group:3,binding:0,kind:"uniform",type:"SandView",struct:"SandView"},bendTex:{name:"bendTex",group:1,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},ruinShadow:{name:"ruinShadow",group:1,binding:2,kind:"texture",type:"texture_depth_2d",texture:{dim:"2d",sample:"depth",multisampled:!1}},sandL0:{name:"sandL0",group:3,binding:1,kind:"texture",type:"texture_2d<u32>",texture:{dim:"2d",sample:"uint",multisampled:!1}},sandL1:{name:"sandL1",group:3,binding:2,kind:"texture",type:"texture_2d<u32>",texture:{dim:"2d",sample:"uint",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vsTerrain",stage:"vertex",resources:["G","bendTex","frame"],overrides:["WEFT_INST_BIAS"]},{name:"fsTerrain",stage:"fragment",resources:["frame","G","bendTex","SV","sandL0","sandL1","ruinShadow","samp_shadow"],overrides:[],targets:1,targetLocations:[0]}],overrides:{WEFT_INST_BIAS:{type:"f32"}}}}),wn=`fn skyCloudFbm(p: vec2f) -> f32 {
  var q = p;
  var acc = 0.0;
  var amp = 0.48;
  for (var i = 0; i < 5; i++) {
    acc += amp * vnoise(q);
    q = vec2f(q.x * 1.62 - q.y * 1.24, q.x * 1.24 + q.y * 1.62) + vec2f(5.7, 2.3);
    amp *= 0.50;
  }
  return acc;
}`,bn=`fn skyCirrus(d: vec3f, L: vec3f, mu: f32, storm: f32) -> vec4f {
  let horizFade = sstep(0.025, 0.14, d.y);
  if (horizFade <= 0.001) { return vec4f(0.0); }
  let Rc = 6371.0;
  let Hc = 9.5;
  let t = sqrt(Rc * Rc * d.y * d.y + 2.0 * Rc * Hc + Hc * Hc) - Rc * d.y;
  let p = d.xz * t;
  let wdir = normalize(G.wind.xy + vec2f(1e-5, 0.0));
  let wperp = vec2f(-wdir.y, wdir.x);
  let drift = G.windT.z * (0.020 + 0.003 * G.wind.z);
  let uv = vec2f(dot(p, wdir) - drift, dot(p, wperp));
  let coverNoise = vnoise(uv * vec2f(0.015, 0.024) + vec2f(4.1, -1.6)) * 0.72
                 + vnoise(uv * vec2f(0.036, 0.052) + vec2f(-2.8, 6.4)) * 0.28;
  let coverMask = sstep(0.38 - storm * 0.14, 0.74, coverNoise);
  let q1 = uv * vec2f(0.048, 0.112);
  let w1 = vec2f(
    gnoise(q1 * 0.42 + vec2f(2.1, 5.4)),
    gnoise(q1 * 0.42 + vec2f(-6.3, 1.9))
  );
  let w2 = vec2f(
    gnoise(q1 * 1.15 + w1 * 0.75 + vec2f(-3.2, 4.7)),
    gnoise(q1 * 1.15 + w1 * 0.75 + vec2f(7.1, -2.5))
  );
  let q1w = q1 + w1 * 1.15 + w2 * 0.38;
  let f1 = skyCloudFbm(q1w);
  let wispDetail = vnoise(q1w * vec2f(2.2, 4.0) + w2 * 1.4 + vec2f(3.7, 8.1));
  let cirrus = sstep(0.46, 0.78, f1 * 0.80 + wispDetail * 0.24) * coverMask;
  let q2 = uv * vec2f(0.024, 0.058) + vec2f(9.2, -4.8) + w1 * 0.65;
  let f2 = skyCloudFbm(q2);
  let altoBand = sstep(0.04, 0.20, d.y) * (1.0 - sstep(0.36, 0.72, d.y));
  let alto = sstep(0.52, 0.82, f2) * altoBand * 0.52;
  let dens = sat(cirrus * 0.78 + alto);
  if (dens <= 0.001) { return vec4f(0.0); }
  let sunStep = L.xz * 2.1;
  let uvS = vec2f(dot(p + sunStep, wdir) - drift, dot(p + sunStep, wperp));
  let f1S = skyCloudFbm(uvS * vec2f(0.048, 0.112) + w1 * 1.15 + w2 * 0.38);
  let litEdge = sat(0.48 + (f1 - f1S) * 3.0);
  let sun = G.sunColor.rgb;
  let forward = 0.24 + hgPhase(mu, 0.66) * 1.35 + hgPhase(mu, 0.88) * 0.42;
  let directCol = sun * mix(vec3f(1.0, 0.74, 0.46), vec3f(1.08, 0.88, 0.64), litEdge) * (0.105 + 0.090 * forward);
  let shadowCol = mix(vec3f(0.16, 0.24, 0.42), vec3f(0.42, 0.30, 0.26), 0.45 * (1.0 - d.y));
  let cloudCol = mix(shadowCol, directCol, sat(0.28 + 0.72 * litEdge));
  let distFade = exp(-t * 0.0045) * horizFade * (1.0 - storm * 0.65);
  return vec4f(cloudCol, sat(dens * 0.62 * distFade));
}`,yn=`fn skyMoon(d: vec3f, L: vec3f, storm: f32) -> vec3f {
  let moonDir = normalize(vec3f(0.54, 0.52, 0.66));
  let md = dot(d, moonDir);
  if (md < 0.9975) { return vec3f(0.0); }
  let moonR = 0.0135;
  let mt1 = normalize(cross(vec3f(0.0, 1.0, 0.0), moonDir));
  let mt2 = cross(moonDir, mt1);
  let delta = d - moonDir * md;
  let mx = dot(delta, mt1) / moonR;
  let my = dot(delta, mt2) / moonR;
  let r2 = mx * mx + my * my;
  if (r2 >= 1.0) { return vec3f(0.0); }
  let r = sqrt(r2);
  let mz = sqrt(max(1.0 - r2, 0.0));
  let mn = normalize(mt1 * mx + mt2 * my - moonDir * mz);
  let NoL = dot(mn, L);
  let phase = pow(sat(NoL + 0.03), 0.65) * sstep(-0.04, 0.14, NoL);
  let maria = 0.74 + 0.24 * vnoise(vec2f(mx, my) * 3.1 + vec2f(4.2, 1.7))
                   + 0.12 * vnoise(vec2f(mx, my) * 6.8 + vec2f(-1.3, 5.9));
  let edge = 1.0 - smoothstep(0.90, 1.0, r);
  let vis = sstep(0.08, 0.18, d.y) * (1.0 - storm * 0.88);
  return vec3f(0.36, 0.34, 0.30) * maria * phase * edge * vis;
}`,_n=`fn skyBackdrop(d0: vec3f) -> vec3f {
  let d = normalize(d0);
  let L = G.sunDir.xyz;
  let mu = dot(d, L);
  let storm = sat(G.windT.w);
  var col = skyRadiance(d);
  let aboveHorizon = sstep(0.015, 0.08, d.y);
  let clouds = skyCirrus(d, L, mu, storm);
  col += skyMoon(d, L, storm) * (1.0 - clouds.a * 0.82);
  col = mix(col, clouds.rgb, clouds.a);
  let sun = G.sunColor.rgb;
  let corona = pow(sat(mu), 340.0) * 0.90 + pow(sat(mu), 52.0) * 0.10;
  let glare = sun * vec3f(1.0, 0.68, 0.30) * corona * (1.0 - storm * 0.55) * aboveHorizon;
  let haloDist = (mu - 0.9272) / 0.013;
  let haloRing = exp(-haloDist * haloDist) * (0.016 + 0.075 * clouds.a) * (1.0 - storm) * aboveHorizon;
  let haloTint = mix(vec3f(1.0, 0.72, 0.38), vec3f(0.68, 0.84, 1.0), sat(0.5 + haloDist * 0.35));
  col += glare + sun * haloTint * haloRing * 0.18;
  return max(col, vec3f(0.0));
}`,zn=`fn sunDisk(d0: vec3f) -> vec3f {
  let d = normalize(d0);
  let L = G.sunDir.xyz;
  let mu = dot(d, L);
  if (mu <= 0.0) { return vec3f(0.0); }
  let r = G.sunDir.w;
  let x = sqrt(max(1.0 - mu * mu, 0.0)) / r;
  if (x > 1.25) { return vec3f(0.0); }
  let muLimb = sqrt(max(1.0 - min(x, 1.0) * min(x, 1.0), 0.0));
  let u = vec3f(0.52, 0.68, 0.84);
  let darkening = (vec3f(1.0) - u) + u * pow(muLimb, 0.85);
  let edge = 1.0 - smoothstep(0.93, 1.03, x);
  let storm = sat(G.windT.w);
  let horizAtten = sstep(-0.01, 0.03, d.y);
  let dustAtten = 1.0 - 0.78 * storm;
  return G.sunColor.rgb * darkening * edge * 1350.0 * dustAtten * horizAtten;
}`,kn=`@fragment fn fsSky(i: FullscreenOut) -> @location(0) vec4f {
  let d = viewRay(i.uv);
  return vec4f(skyBackdrop(d) + sunDisk(d), 1.0);
}`,Sn=N({id:"worlds/eric-singing-dunes/shaders/backdrop.wgsl",label:"backdrop",code:Ze+`
@group(0) @binding(0) var<uniform> frame: Frame;
`+je+`
`+U+`
fn sandHash(c: vec2i) -> u32 { return sandPcg(bitcast<u32>(c.x) + sandPcg(bitcast<u32>(c.y))); }
fn sandUnit(h: u32) -> f32 { return f32(h & 0xffffffu) / 16777215.0; }
`+P+`
fn sandQuint(t: vec2f) -> vec2f { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }
`+B+`
`+E+`
`+W+`
fn sstep(a: f32, b: f32, x: f32) -> f32 { return sandStep(a, b, x); }
fn vnoise(p: vec2f) -> f32 { return sandVnoise(p); }
fn gnoise(p: vec2f) -> f32 { return sandGnoise(p); }
struct Globals {
  sunDir: vec4f,
  sunColor: vec4f,
  _p2: vec4f,
  wind: vec4f,
  windT: vec4f,
}
@group(1) @binding(0) var<uniform> G: Globals;
const SKY_TAU_R = vec3f(0.050, 0.146, 0.420);
const SKY_TAU_O3 = vec3f(0.034, 0.040, 0.002);
const SKY_TAU_M_BASE = vec3f(0.018, 0.025, 0.040);
const SKY_DUST_TINT = vec3f(1.0, 0.58, 0.22);
const SKY_BELT_TINT = vec3f(0.56, 0.34, 0.38);
`+C+`
`+F+`
`+H+`
`+wn+`
`+bn+`
`+yn+`
`+_n+`
`+zn+`
fn sat(x: f32) -> f32 { return clamp(x, 0.0, 1.0); }
fn luma(c: vec3f) -> f32 { return dot(c, vec3f(0.2126, 0.7152, 0.0722)); }
struct FullscreenOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f }
`+Ae+`
`+kn,files:["worlds/eric-singing-dunes/shaders/backdrop.wgsl","worlds/eric-singing-dunes/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-singing-dunes/shaders/wind.wgsl","worlds/eric-singing-dunes/shaders/dunes.wgsl","node_modules/.pnpm/@ericrius1+loom@https+++codeload.github.com+ericrius1+weft+tar.gz+e35f1286947e202d1f690_decd5fff0c0ab054eaecaff398a60b15/node_modules/@ericrius1/loom/dist/shaders/sand_dunes.wgsl","node_modules/.pnpm/@ericrius1+loom@https+++codeload.github.com+ericrius1+weft+tar.gz+e35f1286947e202d1f690_decd5fff0c0ab054eaecaff398a60b15/node_modules/@ericrius1/loom/dist/shaders/sand_noise.wgsl","node_modules/.pnpm/@ericrius1+loom@https+++codeload.github.com+ericrius1+weft+tar.gz+e35f1286947e202d1f690_decd5fff0c0ab054eaecaff398a60b15/node_modules/@ericrius1/loom/dist/shaders/sand_aeolian.wgsl","worlds/eric-singing-dunes/shaders/sky.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/fullscreen.wgsl"],runs:[1,2,4,13,2,29,15,2,84,16,2,87,19,6,5,24,6,11,26,6,14,28,6,18,53,6,44,64,4,24,67,1,7,73,1,24,75,8,11,80,8,18,84,8,24,90,8,43,97,8,52,100,8,56,106,8,64,108,8,68,113,8,75,117,8,81,120,8,86,123,8,91,130,8,100,132,8,104,134,8,108,136,8,111,138,8,117,144,8,124,149,8,132,150,8,134,152,8,138,156,8,144,160,8,150,163,8,155,176,8,170,180,8,175,182,8,179,186,8,185,191,8,191,194,8,196,198,8,201,206,8,210,208,8,213,210,8,216,211,8,219,215,8,224,217,8,228,222,8,234,223,8,237,224,8,240,225,8,243,226,8,246,227,8,249,230,8,254,234,8,259,236,8,264,244,8,274,248,8,279,253,1,32,255,9,2,263,0,6],reflect:{structs:{Frame:q,DuneSet:V,DraaSet:M,Globals:O,FullscreenOut:Se},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},bendTex:{name:"bendTex",group:1,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},ruinShadow:{name:"ruinShadow",group:1,binding:2,kind:"texture",type:"texture_depth_2d",texture:{dim:"2d",sample:"depth",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs_fullscreen",stage:"vertex",resources:[],overrides:[]},{name:"fsSky",stage:"fragment",resources:["frame","G"],overrides:[],targets:1,targetLocations:[0]}],overrides:{}}}),An=`@fragment fn fsDepth(i: FullscreenOut) -> DepthOut {
  let c = vec2i(i.pos.xy);
  var d = 0.0;
  for (var s = 0; s < 4; s++) { d = max(d, textureLoad(msDepth, c, s)); }
  return DepthOut(d);
}`,Ln=N({id:"worlds/eric-singing-dunes/shaders/resolve.wgsl",label:"resolve",code:`struct FullscreenOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f }
`+Ae+`
@group(1) @binding(0) var msDepth: texture_depth_multisampled_2d;
struct DepthOut { @builtin(frag_depth) d: f32 }
`+An,files:["worlds/eric-singing-dunes/shaders/resolve.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/fullscreen.wgsl"],runs:[1,1,2,9,0,5,10,0,7,11,0,9],reflect:{structs:{FullscreenOut:Se,DepthOut:{name:"DepthOut",size:4,align:4,fields:[{name:"d",offset:0,size:4,type:"f32"}]}},bindings:{msDepth:{name:"msDepth",group:1,binding:0,kind:"texture",type:"texture_depth_multisampled_2d",texture:{dim:"2d",sample:"depth",multisampled:!0}}},entries:[{name:"vs_fullscreen",stage:"vertex",resources:[],overrides:[]},{name:"fsDepth",stage:"fragment",resources:["msDepth"],overrides:[],targets:0}],overrides:{}}}),Tn={name:"BlownGrain",size:32,align:16,fields:[{name:"pos",offset:0,size:12,type:"vec3f"},{name:"life",offset:12,size:4,type:"f32"},{name:"vel",offset:16,size:12,type:"vec3f"},{name:"size",offset:28,size:4,type:"f32"}]},Rn={name:"BlownU",size:64,align:16,fields:[{name:"counts",offset:0,size:16,type:"vec4u"},{name:"step",offset:16,size:16,type:"vec4f"},{name:"eye",offset:32,size:16,type:"vec4f"},{name:"look",offset:48,size:16,type:"vec4f"}]},Nn={name:"BlownOut",size:48,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"uv",offset:16,size:8,type:"vec2f"},{name:"col",offset:32,size:16,type:"vec4f"}]},Dn=`struct Globals {
  sunDir: vec4f,
  sunColor: vec4f,
  skyFill: vec4f,
  wind: vec4f,
  windT: vec4f,
  _p5: vec4f,
  _p6: array<vec4f, 14>,
  quality: vec4f,
  _p8: vec4f,
  _p9: vec4f,
  bendWin: vec4f,
  _p11: vec4f,
  _p12: array<vec4f, 4>,
  eye: vec4f,
}`,Gn=`fn blownWind(p: vec2f) -> vec3f {
  let v = G.wind.z * gustAt(p, G.wind.w, G.windT.x);
  return vec3f(G.wind.xy * v, saltation(v));
}`,In=`fn blownSource(p: vec2f, far: bool) -> vec3f {
  let s = duneSample(p, select(0.5, 4.0, far));
  return vec3f(s.x + bendAt(p).x, s.y, (1.0 - s.w) * (1.0 - s.z));
}`,qn=`fn blownLight(p: vec3f, toEye: vec3f, kind: u32) -> vec3f {
  let mu = dot(-toEye, G.sunDir.xyz);
  let phase = select(0.45 + 0.4 * sat(mu), hgPhase(mu, select(0.55, 0.72, kind == 2u)) * 4.0 + 0.25, kind > 0u);
  return vec3f(0.78, 0.55, 0.33) * (G.sunColor.rgb * phase * 0.32 + skyAmbient(vec3f(0.0, 1.0, 0.0)) * 0.8);
}`,Vn="fn blownRnd(i: u32, k: u32) -> f32 { return f32(sandPcg(i * 1664525u + k * 1013904223u + BU.counts.w * 69069u) & 0xffffu) / 65535.0; }",Mn=`fn blownEddy(p: vec3f, t: f32) -> vec3f {
  let q = p * 0.35 + vec3f(0.0, 0.0, t * 0.7);
  return vec3f(sandGnoise(q.xy + vec2f(q.z, 3.1)), sandGnoise(q.yz + vec2f(7.3, q.x)) * 0.6, sandGnoise(q.zx + vec2f(1.7, q.y)));
}`,On=`@compute @workgroup_size(64)
fn blownStep(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x;
  if (i >= BU.counts.x) { return; }
  var g = blownGrains[i];
  let dt = BU.step.x;
  let kind = blownKind(i);
  let eye = BU.eye.xyz;
  let far = kind == 2u;
  if (g.life <= 0.0) {
    if (blownRnd(i, 1u) > BU.step.y) { return; }
    let a = blownRnd(i, 2u) * 6.2831853;
    var r = 0.0;
    if (kind == 0u) { r = 1.0 + 40.0 * blownRnd(i, 3u) * blownRnd(i, 3u); }
    else if (kind == 1u) { r = 8.0 + 210.0 * sqrt(blownRnd(i, 3u)); }
    else { r = 160.0 + 740.0 * sqrt(blownRnd(i, 3u)); }
    let w0 = blownWind(eye.xz);
    let p = eye.xz + vec2f(cos(a), sin(a)) * r - normalize(w0.xy + vec2f(1e-4, 0.0)) * r * 0.15;
    let s = blownSource(p, far);
    let w = blownWind(p);
    var chance = w.z * s.z;
    if (kind > 0u) { chance *= sandStep(0.12, 0.55, s.y) * 1.5; }
    if (blownRnd(i, 4u) > chance * 1.6) { return; }
    let wv = vec3f(w.x, 0.0, w.y);
    if (kind == 0u) {
      g.pos = vec3f(p.x, s.x + 0.02, p.y);
      g.vel = wv * (0.45 + 0.35 * blownRnd(i, 5u)) + vec3f(0.0, 1.2 + 1.6 * blownRnd(i, 6u), 0.0);
      g.size = (0.012 + 0.02 * blownRnd(i, 7u)) * BU.look.w;
      g.life = 0.5 + 1.0 * blownRnd(i, 8u);
    } else if (kind == 1u) {
      g.pos = vec3f(p.x, s.x + 0.1 + 0.4 * blownRnd(i, 5u), p.y);
      g.vel = wv * (0.6 + 0.3 * blownRnd(i, 6u)) + vec3f(0.0, 0.6 + 1.4 * blownRnd(i, 7u), 0.0);
      g.size = 0.8 + 1.8 * blownRnd(i, 8u);
      g.life = 2.5 + 3.5 * blownRnd(i, 9u);
    } else {
      g.pos = vec3f(p.x, s.x + 0.5 + 2.0 * blownRnd(i, 5u), p.y);
      g.vel = wv * (0.7 + 0.3 * blownRnd(i, 6u)) + vec3f(0.0, 0.8 + 1.5 * blownRnd(i, 7u), 0.0);
      g.size = 3.5 + 6.5 * blownRnd(i, 8u);
      g.life = 5.0 + 5.0 * blownRnd(i, 9u);
    }
    blownGrains[i] = g;
    return;
  }
  g.life -= dt;
  let w = blownWind(g.pos.xz);
  let wv = vec3f(w.x, 0.0, w.y);
  if (kind == 0u) {
    g.vel += (wv - g.vel) * min(dt * 1.6, 1.0) + vec3f(0.0, -9.8 * dt, 0.0);
  } else {
    let e = blownEddy(g.pos, BU.step.z) * length(wv) * select(0.35, 0.55, far);
    g.vel += (wv + e - g.vel) * min(dt * 2.5, 1.0) + vec3f(0.0, -0.25 * dt, 0.0);
  }
  g.pos += g.vel * dt;
  let ground = blownGround(g.pos.xz, far);
  if (g.pos.y < ground) {
    if (kind == 0u) {
      if (w.z > 0.05 && g.vel.y < -0.5 && blownRnd(i, 11u) < 0.7) { g.pos.y = ground + 0.005; g.vel.y = abs(g.vel.y) * 0.45; }
      else { g.life = 0.0; }
    } else {
      g.pos.y = ground + 0.05;
      g.vel.y = abs(g.vel.y) * 0.2;
    }
  }
  let reach = select(select(950.0, 260.0, kind == 1u), 50.0, kind == 0u);
  if (length(g.pos.xz - eye.xz) > reach) { g.life = 0.0; }
  blownGrains[i] = g;
}`,Un=`fn _weft_orig_vsBlown(vi: u32, ii: u32) -> BlownOut {
  var o: BlownOut;
  let g = blownGrainsR[ii];
  if (g.life <= 0.0) { o.pos = vec4f(0.0, 0.0, -1.0, 1.0); return o; }
  let kind = blownKind(ii);
  let corner = vec2f(f32(vi & 1u), f32(vi >> 1u)) * 2.0 - 1.0;
  let toCam = frame.camPos - g.pos;
  let d = length(toCam);
  let f = toCam / d;
  var along = g.vel - f * dot(g.vel, f);
  let sp = length(along);
  along = select(normalize(cross(vec3f(0.0, 1.0, 0.0), f)), along / max(sp, 1e-4), sp > 0.05);
  let across = normalize(cross(f, along));
  let pixAng = 2.0 * tan(frame.fovY * 0.5) / frame.res.y;
  let s = max(g.size, d * pixAng * 0.8);
  var stretch = 1.0;
  if (kind == 0u) { stretch = 1.0 + min(sp * 0.035, 0.25) / s; }
  else { stretch = 1.0 + min(sp * select(0.3, 0.42, kind == 2u), select(3.5, 5.0, kind == 2u)); }
  let p = g.pos + along * corner.x * s * stretch + across * corner.y * s;
  o.pos = clipAt(p);
  o.uv = corner;
  var c = blownLight(g.pos, f, kind);
  let fadeLife = clamp(g.life * 2.0, 0.0, 1.0) * clamp((select(select(10.0, 6.0, kind == 1u), 1.6, kind == 0u) - g.life) * 3.0 + 0.2, 0.0, 1.0);
  var a = 0.0;
  if (kind == 0u) { a = 0.32 * pow(g.size / s, 0.7) * (1.0 - sandStep(25.0, 48.0, d)); }
  else if (kind == 1u) { a = 0.09 * (1.0 - sandStep(180.0, 250.0, d)); }
  else { a = 0.045 * (1.0 - sandStep(800.0, 940.0, d)) * sandStep(100.0, 220.0, d); }
  a *= fadeLife * select(select(BU.look.z, BU.look.y, kind == 1u), BU.look.x, kind == 0u);
  c = blownAir(c, g.pos);
  o.col = vec4f(c * a, a);
  return o;
}`,Pn=`@fragment fn fsBlown(i: BlownOut) -> @location(0) vec4f {
  let r2 = dot(i.uv, i.uv);
  if (r2 > 1.0) { discard; }
  return i.col * exp(-r2 * 2.2) * (1.0 - r2);
}`,Bn="@vertex fn vsBlown(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> BlownOut { var _wo = _weft_orig_vsBlown(vi, ii); _wo.pos = _weft_ibias(_wo.pos, ii); return _wo; }",En=N({id:"worlds/eric-singing-dunes/shaders/plumes.wgsl",label:"plumes",code:Re+`
@group(0) @binding(0) var<uniform> frame: Frame;
fn fromEye(p: vec3f) -> vec3f { return (p - frame.camPos) - frame.camLo; }
fn clipAt(p: vec3f) -> vec4f { return frame.viewProjRel * vec4f(fromEye(p), 1.0); }
`+U+`
fn sandHash(c: vec2i) -> u32 { return sandPcg(bitcast<u32>(c.x) + sandPcg(bitcast<u32>(c.y))); }
fn sandUnit(h: u32) -> f32 { return f32(h & 0xffffffu) / 16777215.0; }
`+P+`
fn sandQuint(t: vec2f) -> vec2f { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }
`+B+`
`+E+`
`+W+`
`+ee+`
fn sandSmax(a: f32, b: f32, k: f32) -> f32 { return -sandSmin(-a, -b, k); }
const SAND_TAN_REPOSE = 0.60086062;
`+ne+`
`+te+`
`+se+`
struct DraaSet {
  heights: vec2f,
  scales: vec2f,
  warp: vec2f,
  seed: vec2f,
}
`+ie+`
const LAM1 = 128.0;
const LAM2 = 58.0;
const WIND_DIR = vec2f(0.34013608, 0.94037623);
const WIND2_DIR = vec2f(0.97772893, 0.20987172);
const PLAYA_IN = 62.0;
const PLAYA_OUT = 165.0;
`+re+`
`+ae+`
const DRAA = DraaSet(vec2f(74.0, 26.0), vec2f(1150.0, 470.0), vec2f(240.0, 1700.0), vec2f(0.0, 0.0));
fn hash2i(c: vec2i) -> u32 { return sandHash(c); }
fn unitOf(h: u32) -> f32 { return sandUnit(h); }
fn sstep(a: f32, b: f32, x: f32) -> f32 { return sandStep(a, b, x); }
fn vnoise(p: vec2f) -> f32 { return sandVnoise(p); }
fn gnoise(p: vec2f) -> f32 { return sandGnoise(p); }
fn smax(a: f32, b: f32, k: f32) -> f32 { return sandSmax(a, b, k); }
const RUIN_C = vec2f(-90.0, -470.0);
const RUIN_FLOOR = 53.5;
const RUIN_HALF = vec2f(18.0, 22.0);
`+oe+`
`+le+`
`+fe+`
`+de+`
`+ce+`
fn duneHeight(p: vec2f, lod: f32) -> f32 { return duneSample(p, lod).x; }
`+Ne+`
const SAND_SALTATION_V = 6.2;
`+De+`
fn gustAt(p: vec2f, travel: f32, t: f32) -> f32 { return sandGust(p, WIND_DIR, travel, t, 190.0); }
fn saltation(v: f32) -> f32 { return sandSaltation(v); }
`+Dn+`
@group(1) @binding(0) var<uniform> G: Globals;
@group(1) @binding(1) var bendTex: texture_2d<f32>;
const SKY_TAU_R = vec3f(0.050, 0.146, 0.420);
const SKY_TAU_O3 = vec3f(0.034, 0.040, 0.002);
const SKY_TAU_M_BASE = vec3f(0.018, 0.025, 0.040);
const SKY_DUST_TINT = vec3f(1.0, 0.58, 0.22);
const SKY_BELT_TINT = vec3f(0.56, 0.34, 0.38);
const SKY_SAND_ALBEDO = vec3f(0.66, 0.45, 0.27);
`+C+`
`+F+`
`+ue+`
`+H+`
`+pe+`
`+me+`
fn sat(x: f32) -> f32 { return clamp(x, 0.0, 1.0); }
fn luma(c: vec3f) -> f32 { return dot(c, vec3f(0.2126, 0.7152, 0.0722)); }
`+ve+`
`+he+`
`+Gn+`
`+In+`
fn blownGround(p: vec2f, far: bool) -> f32 { return duneHeight(p, select(0.5, 4.0, far)) + bendAt(p).x; }
`+qn+`
fn blownAir(c: vec3f, p: vec3f) -> vec3f { return aerial(c, p); }
struct BlownGrain { pos: vec3f, life: f32, vel: vec3f, size: f32 }
struct BlownU {
  counts: vec4u,
  step: vec4f,
  eye: vec4f,
  look: vec4f,
}
@group(3) @binding(0) var<uniform> BU: BlownU;
@group(3) @binding(1) var<storage, read_write> blownGrains: array<BlownGrain>;
@group(3) @binding(2) var<storage, read> blownGrainsR: array<BlownGrain>;
`+Vn+`
fn blownKind(i: u32) -> u32 { return select(select(2u, 1u, i < BU.counts.z), 0u, i < BU.counts.y); }
`+Mn+`
`+On+`
struct BlownOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
  @location(1) col: vec4f,
}
`+Un+`
`+Pn+`
override WEFT_INST_BIAS: f32 = 0.0;
`+Le+`
`+Bn,files:["worlds/eric-singing-dunes/shaders/plumes.wgsl","worlds/eric-singing-dunes/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-singing-dunes/shaders/wind.wgsl","worlds/eric-singing-dunes/shaders/dunes.wgsl","node_modules/.pnpm/@ericrius1+loom@https+++codeload.github.com+ericrius1+weft+tar.gz+e35f1286947e202d1f690_decd5fff0c0ab054eaecaff398a60b15/node_modules/@ericrius1/loom/dist/shaders/sand_dunes.wgsl","node_modules/.pnpm/@ericrius1+loom@https+++codeload.github.com+ericrius1+weft+tar.gz+e35f1286947e202d1f690_decd5fff0c0ab054eaecaff398a60b15/node_modules/@ericrius1/loom/dist/shaders/sand_noise.wgsl","node_modules/.pnpm/@ericrius1+loom@https+++codeload.github.com+ericrius1+weft+tar.gz+e35f1286947e202d1f690_decd5fff0c0ab054eaecaff398a60b15/node_modules/@ericrius1/loom/dist/shaders/sand_aeolian.wgsl","worlds/eric-singing-dunes/shaders/sky.wgsl","node_modules/.pnpm/@ericrius1+loom@https+++codeload.github.com+ericrius1+weft+tar.gz+e35f1286947e202d1f690_decd5fff0c0ab054eaecaff398a60b15/node_modules/@ericrius1/loom/dist/shaders/sand_blown.wgsl"],runs:[1,2,4,17,2,22,21,2,29,23,2,38,24,2,41,25,6,5,30,6,11,32,6,14,34,6,18,59,6,44,75,5,12,76,5,14,89,5,30,101,5,44,114,5,58,120,5,66,128,4,6,130,4,9,134,4,14,139,4,22,144,4,28,145,4,31,149,4,36,159,4,47,163,4,52,187,4,78,204,4,96,218,4,111,219,7,7,224,7,13,225,7,15,229,3,9,231,1,7,246,1,24,249,8,11,255,8,18,259,8,24,265,8,32,274,8,43,281,8,52,284,8,56,290,8,64,292,8,68,297,8,75,301,8,81,304,8,86,307,8,91,314,8,100,316,8,104,318,8,108,320,8,111,322,8,287,328,8,295,329,8,297,332,8,302,334,8,306,336,8,309,338,8,314,345,8,323,347,8,326,352,8,333,354,8,337,356,8,341,364,8,351,368,8,357,369,8,360,372,8,365,375,8,370,379,1,32,381,1,43,388,1,51,400,0,7,404,0,14,408,0,19,409,0,23,414,0,29,415,9,22,425,9,33,427,9,37,431,9,42,441,9,53,448,9,61,474,9,88,478,9,93,480,9,96,487,9,104,498,9,116,503,9,122,512,9,132,520,9,141,525,9,147,535,9,158,538,9,162,540,0,33],reflect:{structs:{Frame:q,DuneSet:V,DraaSet:M,Globals:O,BlownGrain:Tn,BlownU:Rn,BlownOut:Nn},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},BU:{name:"BU",group:3,binding:0,kind:"uniform",type:"BlownU",struct:"BlownU"},blownGrains:{name:"blownGrains",group:3,binding:1,kind:"storage",type:"array<BlownGrain,0>",elemStruct:"BlownGrain",access:"read_write"},blownGrainsR:{name:"blownGrainsR",group:3,binding:2,kind:"storage",type:"array<BlownGrain,0>",elemStruct:"BlownGrain",access:"read"},bendTex:{name:"bendTex",group:1,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},ruinShadow:{name:"ruinShadow",group:1,binding:2,kind:"texture",type:"texture_depth_2d",texture:{dim:"2d",sample:"depth",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vsBlown",stage:"vertex",resources:["blownGrainsR","BU","frame","G"],overrides:["WEFT_INST_BIAS"]},{name:"fsBlown",stage:"fragment",resources:[],overrides:[],targets:1,targetLocations:[0]},{name:"blownStep",stage:"compute",resources:["BU","blownGrains","G","bendTex"],overrides:[],workgroupSize:[64,1,1]}],overrides:{WEFT_INST_BIAS:{type:"f32"}}}}),Wn={name:"RuinVertex",size:64,align:16,fields:[{name:"p",offset:0,size:12,type:"vec3f"},{name:"n",offset:16,size:12,type:"vec3f"},{name:"uv",offset:32,size:8,type:"vec2f"},{name:"size",offset:40,size:8,type:"vec2f"},{name:"mat",offset:48,size:4,type:"f32"},{name:"seed",offset:52,size:4,type:"f32"}]},Cn={name:"ROut",size:80,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"wp",offset:16,size:12,type:"vec3f"},{name:"n",offset:32,size:12,type:"vec3f"},{name:"uv",offset:48,size:8,type:"vec2f"},{name:"size",offset:56,size:8,type:"vec2f"},{name:"info",offset:64,size:8,type:"vec2f"}]},Fn=`struct Frame {
  viewProj: mat4x4f,
  _p1: mat4x4f,
  _p2: mat4x4f,
  _p3: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f, _p8: f32,
  _p9: vec3f, _p10: f32,
  _p11: vec3f, _p12: f32,
  _p13: vec3f, _p14: u32,
  res: vec2f, _p16: vec2f,
  _p17: vec2f, fovY: f32, _p19: f32,
  _p20: vec4f,
  _p21: vec4f,
  viewProjRel: mat4x4f,
  _p23: mat4x4f,
  _p24: mat4x4f,
  camLo: vec3f,
}`,Hn=`struct Globals {
  sunDir: vec4f,
  sunColor: vec4f,
  skyFill: vec4f,
  _p3: vec4f,
  windT: vec4f,
  _p5: vec4f,
  _p6: array<vec4f, 14>,
  quality: vec4f,
  _p8: vec4f,
  _p9: vec4f,
  bendWin: vec4f,
  _p11: vec4f,
  waves: array<vec4f, 4>,
  eye: vec4f,
  ruinVP: mat4x4f,
  ruinInfo: vec4f,
}`,$n=`fn ruinVertex(vi: u32) -> RuinVertex {
  let o = vi * 12u;
  var v: RuinVertex;
  v.p = vec3f(ruinVerts[o], ruinVerts[o + 1u], ruinVerts[o + 2u]);
  v.n = vec3f(ruinVerts[o + 3u], ruinVerts[o + 4u], ruinVerts[o + 5u]);
  v.uv = vec2f(ruinVerts[o + 6u], ruinVerts[o + 7u]);
  v.size = vec2f(ruinVerts[o + 8u], ruinVerts[o + 9u]);
  v.mat = ruinVerts[o + 10u];
  v.seed = ruinVerts[o + 11u];
  return v;
}`,Yn=`struct ROut {
  @builtin(position) pos: vec4f,
  @location(0) wp: vec3f,
  @location(1) n: vec3f,
  @location(2) uv: vec2f,
  @location(3) @interpolate(flat) size: vec2f,
  @location(4) @interpolate(flat) info: vec2f,
}`,Kn=`@vertex fn vsRuin(@builtin(vertex_index) vi: u32) -> ROut {
  let v = ruinVertex(vi);
  var o: ROut;
  o.wp = v.p;
  let r = v.p.xz - frame.camPos.xz;
  o.pos = clipAt(vec3f(v.p.x, v.p.y - dot(r, r) / 12742000.0, v.p.z));
  o.n = v.n;
  o.uv = v.uv;
  o.size = v.size;
  o.info = vec2f(v.mat, v.seed);
  return o;
}`,jn=`@vertex fn vsRuinShadow(@builtin(vertex_index) vi: u32) -> @builtin(position) vec4f {
  return frame.viewProj * vec4f(ruinVertex(vi).p, 1.0);
}`,Qn=`fn glyph(uv: vec2f, seed: f32) -> f32 {
  let cell = floor(uv.x / 0.5);
  let q = vec2f(fract(uv.x / 0.5) - 0.5, (uv.y - 0.25) / 0.5) * 0.5;
  let kind = rhash(seed + cell, 3.0);
  var d = 1.0;
  if (kind < 0.55) {
    let r = length(q);
    let a = atan2(q.y, q.x) / 6.2831853 + 0.5;
    let turns = r / 0.06 - a;
    d = abs(fract(turns) - 0.5) * 0.12 / max(r, 0.02) + step(0.2, r) * 2.0;
  } else {
    d = abs(q.y - 0.05 * sin(q.x * 25.0 + cell)) / 0.03 + step(0.2, abs(q.y)) * 2.0;
  }
  return 1.0 - smoothstep(0.3, 0.9, d);
}`,Xn=`@fragment fn fsRuin(i: ROut) -> @location(0) vec4f {
  let p = i.wp;
  let toEye = frame.camPos - p;
  let dist = length(toEye);
  let V = toEye / dist;
  let mat = u32(i.info.x + 0.5);
  let seed = i.info.y;
  var n = normalize(i.n);
  let dpx = dpdx(p);
  let dpy = dpdy(p);
  let duvx = dpdx(i.uv);
  let duvy = dpdy(i.uv);
  let det = duvx.x * duvy.y - duvx.y * duvy.x;
  var tu = normalize((dpx * duvy.y - dpy * duvx.y) * sign(det) + vec3f(1e-6, 0.0, 0.0));
  tu = normalize(tu - n * dot(n, tu));
  let tv = cross(n, tu) * select(1.0, -1.0, dot(cross(n, tu), dpy * duvx.x - dpx * duvy.x) * sign(det) < 0.0);
  let pixAng = 2.0 * tan(frame.fovY * 0.5) / frame.res.y;
  let foot = dist * pixAng;
  let tone = rhash(seed, 1.0);
  let kind = rhash(seed, 5.0);
  var albedo = mix(vec3f(0.55, 0.35, 0.21), vec3f(0.71, 0.51, 0.34), tone);
  if (kind < 0.18) { albedo = mix(albedo, vec3f(0.62, 0.3, 0.17), 0.6); }
  else if (kind > 0.9) { albedo *= vec3f(0.62, 0.58, 0.55); }
  else if (kind > 0.8) { albedo = mix(albedo, vec3f(0.8, 0.68, 0.52), 0.5); }
  albedo *= 0.9 + 0.14 * vnoise(i.uv * 2.3 + vec2f(seed * 0.37, 0.0));
  albedo *= 0.96 + 0.04 * sin(p.y * 9.0 + 2.0 * vnoise(p.xz * 0.3));
  if (mat == 4u) { albedo = mix(albedo, vec3f(0.74, 0.58, 0.42), 0.35); }
  let eu = min(i.uv.x, i.size.x - i.uv.x);
  let ev = min(i.uv.y, i.size.y - i.uv.y);
  let wear = 0.035 + 0.04 * rhash(seed, 2.0);
  let bu = 1.0 - smoothstep(0.0, wear, eu);
  let bv = 1.0 - smoothstep(0.0, wear, ev);
  let su = select(1.0, -1.0, i.uv.x < i.size.x * 0.5);
  let sv = select(1.0, -1.0, i.uv.y < i.size.y * 0.5);
  let fine = 1.0 - smoothstep(0.02, 0.08, foot);
  n = normalize(n + (tu * su * bu + tv * sv * bv) * 0.9 * fine);
  let joint = 1.0 - 0.35 * (1.0 - smoothstep(0.0, 0.012 + foot, min(eu, ev)));
  let windward = sat(dot(i.n, -vec3f(WIND_DIR.x, 0.0, WIND_DIR.y)) * 1.5);
  let pits = vnoise(i.uv * 9.0 + vec2f(seed * 1.7, 0.0)) * vnoise(i.uv * 23.0 + vec2f(0.0, seed));
  let flutes = sin(dot(p.xz, vec2f(-WIND_DIR.y, WIND_DIR.x)) * 14.0 + p.y * 3.0 + 3.0 * vnoise(p.xz * 2.0));
  n = normalize(n + (tu * (pits - 0.15) + tv * flutes * 0.15) * windward * 0.35 * fine);
  albedo *= 1.0 - 0.18 * pits * windward;
  if (mat == 1u && i.size.x < 0.4) {
    let x = i.uv.x / i.size.x;
    n = normalize(n + tu * cos(x * 3.14159265) * 0.45 * fine);
  }
  if (mat == 3u && abs(i.n.y) < 0.5) {
    let g = glyph(i.uv, seed);
    let e = 0.01;
    let gx = glyph(i.uv + vec2f(e, 0.0), seed) - g;
    let gy = glyph(i.uv + vec2f(0.0, e), seed) - g;
    n = normalize(n - (tu * gx + tv * gy) / e * 0.012 * fine);
    albedo *= 1.0 - 0.25 * g;
  }
  if (abs(i.n.y) < 0.6) {
    let along = dot(p.xz, vec2f(-i.n.z, i.n.x));
    let streak = sstep(0.55, 0.85, vnoise(vec2f(along * 2.6 + seed, p.y * 0.18))) * sstep(0.3, 0.7, vnoise(vec2f(along * 0.7, p.y * 0.5 + 3.0)));
    albedo *= 1.0 - 0.32 * streak;
    let salt = (1.0 - sstep(0.15, 0.9, p.y - RUIN_FLOOR)) * (0.6 + 0.4 * vnoise(p.xz * 2.0 + vec2f(p.y * 3.0, 0.0)));
    albedo = mix(albedo, vec3f(0.8, 0.74, 0.64), salt * 0.35);
    if (rhash(seed, 6.0) < 0.35) {
      let q = i.uv * 4.5 + vec2f(seed * 0.61, seed * 0.23);
      let hole = vnoise(q) * 0.55 + vnoise(q * 2.7 + vec2f(5.0, 1.0)) * 0.3 + vnoise(q * 7.3 + vec2f(2.0, 9.0)) * 0.15;
      let lim = mix(0.66, 0.56, rhash(seed, 7.0));
      let pit = sstep(lim, lim + 0.1, hole) * fine * (1.0 - sstep(0.0, 0.25, -(eu - 0.08)) );
      let e = 0.02;
      let gx = vnoise((i.uv + vec2f(e, 0.0)) * 4.5 + vec2f(seed * 0.61, seed * 0.23)) - vnoise(q);
      let gy = vnoise((i.uv + vec2f(0.0, e)) * 4.5 + vec2f(seed * 0.61, seed * 0.23)) - vnoise(q);
      albedo *= 1.0 - 0.28 * pit;
      n = normalize(n + (tu * gx + tv * gy) / e * 0.05 * pit);
    }
    if (rhash(seed, 8.0) < 0.12) {
      let cu = i.uv.x / max(i.size.x, 0.01);
      let line = abs(i.uv.y - i.size.y * (0.3 + 0.4 * rhash(seed, 9.0)) - (cu - 0.5) * 0.25 - 0.03 * sin(cu * 19.0 + seed));
      albedo *= 1.0 - 0.55 * (1.0 - sstep(0.0, 0.006 + foot * 0.5, line)) * fine;
    }
  }
  let rp = ruinPad(p.xz);
  let ground = RUIN_FLOOR + rp.y;
  let banked = 1.0 - smoothstep(0.0, 0.5 + 0.4 * vnoise(p.xz * 1.3), p.y - ground);
  let ledge = smoothstep(0.55, 0.85, i.n.y) * (0.55 + 0.45 * vnoise(p.xz * 3.0 + vec2f(seed, 0.0)));
  let sandy = sat(max(banked, ledge * select(0.8, 0.5, mat == 5u)));
  albedo = mix(albedo, vec3f(0.69, 0.47, 0.27), sandy);
  n = normalize(mix(n, i.n, sandy * 0.7));
  let L = G.sunDir.xyz;
  let E = G.sunColor.rgb;
  let sh = ruinShadowAt(p, i.n) * select(sunShadow(p, foot), 1.0, dist < 2.0);
  let cover = ruinCover(p + i.n * 0.3);
  let diffuse = orenNayar(n, L, V, 0.45);
  let ao = mix(0.6, 1.0, sat((p.y - ground) / 1.2)) * joint;
  let bounce = E * vec3f(0.69, 0.47, 0.27) * 0.1 * sat(0.6 - n.y * 0.5);
  var col = albedo * (E * diffuse * sh / 3.14159265 + (skyAmbient(n) * mix(1.0, 0.16, cover) + bounce * mix(1.0, 0.7, cover)) * ao);
  col += E * ggxSpec(n, V, L, 0.6, 0.035) * sh * 0.25;
  col += ruinShafts(p, i.pos.xy);
  col = aerial(col, p);
  return vec4f(col, 1.0);
}`,ye=N({id:"worlds/eric-singing-dunes/shaders/ruins.wgsl",label:"ruins",code:Fn+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(5) var samp_shadow: sampler_comparison;
fn fromEye(p: vec3f) -> vec3f { return (p - frame.camPos) - frame.camLo; }
fn clipAt(p: vec3f) -> vec4f { return frame.viewProjRel * vec4f(fromEye(p), 1.0); }
`+U+`
fn sandHash(c: vec2i) -> u32 { return sandPcg(bitcast<u32>(c.x) + sandPcg(bitcast<u32>(c.y))); }
fn sandUnit(h: u32) -> f32 { return f32(h & 0xffffffu) / 16777215.0; }
`+P+`
fn sandQuint(t: vec2f) -> vec2f { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }
`+B+`
`+E+`
`+W+`
`+ee+`
fn sandSmax(a: f32, b: f32, k: f32) -> f32 { return -sandSmin(-a, -b, k); }
const SAND_TAN_REPOSE = 0.60086062;
`+ne+`
`+te+`
`+se+`
struct DraaSet {
  heights: vec2f,
  scales: vec2f,
  warp: vec2f,
  seed: vec2f,
}
`+ie+`
const LAM1 = 128.0;
const LAM2 = 58.0;
const WIND_DIR = vec2f(0.34013608, 0.94037623);
const WIND2_DIR = vec2f(0.97772893, 0.20987172);
const PLAYA_IN = 62.0;
const PLAYA_OUT = 165.0;
`+re+`
`+ae+`
const DRAA = DraaSet(vec2f(74.0, 26.0), vec2f(1150.0, 470.0), vec2f(240.0, 1700.0), vec2f(0.0, 0.0));
fn pcg(x: u32) -> u32 { return sandPcg(x); }
fn hash2i(c: vec2i) -> u32 { return sandHash(c); }
fn unitOf(h: u32) -> f32 { return sandUnit(h); }
fn sstep(a: f32, b: f32, x: f32) -> f32 { return sandStep(a, b, x); }
fn vnoise(p: vec2f) -> f32 { return sandVnoise(p); }
fn gnoise(p: vec2f) -> f32 { return sandGnoise(p); }
fn smax(a: f32, b: f32, k: f32) -> f32 { return sandSmax(a, b, k); }
const RUIN_C = vec2f(-90.0, -470.0);
const RUIN_FLOOR = 53.5;
const RUIN_HALF = vec2f(18.0, 22.0);
`+oe+`
`+le+`
`+fe+`
`+de+`
`+ce+`
fn duneHeight(p: vec2f, lod: f32) -> f32 { return duneSample(p, lod).x; }
`+Hn+`
@group(1) @binding(0) var<uniform> G: Globals;
@group(1) @binding(1) var bendTex: texture_2d<f32>;
@group(1) @binding(2) var ruinShadow: texture_depth_2d;
const SKY_TAU_R = vec3f(0.050, 0.146, 0.420);
const SKY_TAU_O3 = vec3f(0.034, 0.040, 0.002);
const SKY_TAU_M_BASE = vec3f(0.018, 0.025, 0.040);
const SKY_DUST_TINT = vec3f(1.0, 0.58, 0.22);
const SKY_BELT_TINT = vec3f(0.56, 0.34, 0.38);
const SKY_SAND_ALBEDO = vec3f(0.66, 0.45, 0.27);
`+C+`
`+F+`
`+ue+`
`+H+`
`+pe+`
`+me+`
fn sat(x: f32) -> f32 { return clamp(x, 0.0, 1.0); }
fn luma(c: vec3f) -> f32 { return dot(c, vec3f(0.2126, 0.7152, 0.0722)); }
`+ve+`
`+he+`
`+Ge+`
fn groundAt(xz: vec2f, lod: f32) -> f32 { return duneHeight(xz, lod) + bendAt(xz).x + wavesAt(xz); }
`+Ie+`
`+qe+`
`+Ve+`
`+Me+`
`+Oe+`
`+Ue+`
`+Pe+`
@group(2) @binding(0) var<storage, read> ruinVerts: array<f32>;
struct RuinVertex { p: vec3f, n: vec3f, uv: vec2f, size: vec2f, mat: f32, seed: f32 }
`+$n+`
`+Yn+`
`+Kn+`
`+jn+`
fn rhash(s: f32, k: f32) -> f32 { return unitOf(pcg(u32(s) * 747796405u + u32(k) * 2891336453u)); }
`+Qn+`
`+Xn,files:["worlds/eric-singing-dunes/shaders/ruins.wgsl","worlds/eric-singing-dunes/shaders/lighting.wgsl","worlds/eric-singing-dunes/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-singing-dunes/shaders/wind.wgsl","worlds/eric-singing-dunes/shaders/dunes.wgsl","node_modules/.pnpm/@ericrius1+loom@https+++codeload.github.com+ericrius1+weft+tar.gz+e35f1286947e202d1f690_decd5fff0c0ab054eaecaff398a60b15/node_modules/@ericrius1/loom/dist/shaders/sand_dunes.wgsl","node_modules/.pnpm/@ericrius1+loom@https+++codeload.github.com+ericrius1+weft+tar.gz+e35f1286947e202d1f690_decd5fff0c0ab054eaecaff398a60b15/node_modules/@ericrius1/loom/dist/shaders/sand_noise.wgsl","node_modules/.pnpm/@ericrius1+loom@https+++codeload.github.com+ericrius1+weft+tar.gz+e35f1286947e202d1f690_decd5fff0c0ab054eaecaff398a60b15/node_modules/@ericrius1/loom/dist/shaders/sand_aeolian.wgsl","worlds/eric-singing-dunes/shaders/sky.wgsl"],runs:[1,3,4,17,3,22,21,3,29,23,3,34,24,3,38,25,3,41,26,7,5,31,7,11,33,7,14,35,7,18,60,7,44,76,6,12,77,6,14,90,6,30,102,6,44,115,6,58,121,6,66,129,5,6,131,5,9,135,5,14,140,5,21,146,5,28,147,5,31,151,5,36,161,5,47,165,5,52,189,5,78,206,5,96,220,5,111,221,2,7,242,9,11,248,9,18,252,9,24,258,9,32,267,9,43,274,9,52,277,9,56,283,9,64,285,9,68,290,9,75,294,9,81,297,9,86,300,9,91,307,9,100,309,9,104,311,9,108,313,9,111,315,9,287,321,9,295,322,9,297,325,9,302,327,9,306,329,9,309,331,9,314,338,9,323,340,9,326,345,9,333,347,9,337,349,9,341,357,9,351,361,9,357,362,9,360,365,9,365,368,9,370,372,2,32,374,2,43,381,2,51,393,2,65,403,2,77,404,1,6,420,1,23,434,1,39,435,1,41,457,1,68,474,1,86,481,1,95,486,1,101,488,1,104,493,1,112,501,1,121,509,1,130,521,0,13,534,0,27,542,0,36,554,0,49,557,0,53,558,0,56,564,0,63,569,0,69,573,0,74,581,0,83,591,0,96,600,0,106,610,0,117,615,0,123,619,0,128,627,0,138,634,0,146,645,0,158,650,0,164,657,0,173,662,0,179],reflect:{structs:{Frame:q,DuneSet:V,DraaSet:M,Globals:O,RuinVertex:Wn,ROut:Cn},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},ruinVerts:{name:"ruinVerts",group:2,binding:0,kind:"storage",type:"array<f32,0>",elem:"f32",access:"read"},bendTex:{name:"bendTex",group:1,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},ruinShadow:{name:"ruinShadow",group:1,binding:2,kind:"texture",type:"texture_depth_2d",texture:{dim:"2d",sample:"depth",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vsRuin",stage:"vertex",resources:["ruinVerts","frame"],overrides:[]},{name:"vsRuinShadow",stage:"vertex",resources:["frame","ruinVerts"],overrides:[]},{name:"fsRuin",stage:"fragment",resources:["frame","G","ruinShadow","samp_shadow","bendTex"],overrides:[],targets:1,targetLocations:[0]}],overrides:{}}}),Zn=N({id:"node_modules/.pnpm/@ericrius1+loom@https+++codeload.github.com+ericrius1+weft+tar.gz+e35f1286947e202d1f690_decd5fff0c0ab054eaecaff398a60b15/node_modules/@ericrius1/loom/dist/shaders/sand_read.wgsl",label:"sand_read",code:`struct SandView { l0: vec4f, l1: vec4f, now: vec4f }
@group(3) @binding(0) var<uniform> SV: SandView;
@group(3) @binding(1) var sandL0: texture_2d<u32>;
@group(3) @binding(2) var sandL1: texture_2d<u32>;
`+Be+`
fn sandWin(L: u32) -> vec4f { return select(SV.l1, SV.l0, L == 0u); }
`+Ee+`
`+We+`
`+Ce+`
fn sandTexelAt(xz: vec2f) -> f32 { return select(SV.l1.z, SV.l0.z, sandInside(0u, xz) > 0.5); }
`+Fe+`
`+He,files:["node_modules/.pnpm/@ericrius1+loom@https+++codeload.github.com+ericrius1+weft+tar.gz+e35f1286947e202d1f690_decd5fff0c0ab054eaecaff398a60b15/node_modules/@ericrius1/loom/dist/shaders/sand_read.wgsl"],runs:[1,0,11,5,0,16,10,0,22,11,0,25,24,0,40,31,0,49,40,0,60,41,0,64,68,0,93,76,0,102],reflect:{structs:{SandView:Te},bindings:{SV:{name:"SV",group:3,binding:0,kind:"uniform",type:"SandView",struct:"SandView"},sandL0:{name:"sandL0",group:3,binding:1,kind:"texture",type:"texture_2d<u32>",texture:{dim:"2d",sample:"uint",multisampled:!1}},sandL1:{name:"sandL1",group:3,binding:2,kind:"texture",type:"texture_2d<u32>",texture:{dim:"2d",sample:"uint",multisampled:!1}}},entries:[],overrides:{}}}),Jn={name:"SandU",size:64,align:16,fields:[{name:"win",offset:0,size:16,type:"vec4f"},{name:"grid",offset:16,size:16,type:"vec4f"},{name:"sim",offset:32,size:16,type:"vec4f"},{name:"look",offset:48,size:16,type:"vec4f"}]},et={name:"Mark",size:48,align:8,fields:[{name:"a",offset:0,size:8,type:"vec2f"},{name:"b",offset:8,size:8,type:"vec2f"},{name:"w",offset:16,size:4,type:"f32"},{name:"depth",offset:20,size:4,type:"f32"},{name:"kind",offset:24,size:4,type:"f32"},{name:"t",offset:28,size:4,type:"f32"},{name:"n",offset:32,size:4,type:"f32"},{name:"p0",offset:36,size:4,type:"f32"},{name:"p1",offset:40,size:4,type:"f32"},{name:"p2",offset:44,size:4,type:"f32"}]},nt=`fn markReach(m: Mark) -> f32 {
  let k = u32(m.kind);
  if (k == 6u) { return m.w * 0.5 + m.n + 0.3; }
  return m.w * 0.5 + max(m.w * 0.6, 0.06);
}`,tt=`fn markAt(p: vec2f, m: Mark) -> vec4f {
  let k = u32(m.kind);
  let ab = m.b - m.a;
  let L = length(ab);
  let along = select(vec2f(1.0, 0.0), ab / max(L, 1e-5), L > 1e-5);
  let d = p - m.a;
  let u = dot(d, along);
  let v = dot(d, vec2f(-along.y, along.x));
  let hw = m.w * 0.5;
  var r = vec4f(1e3, -1e3, 0.0, 0.0);
  if (k <= 2u || k == 8u) {
    let s = clamp(u / max(L, 1e-4), 0.0, 1.0);
    var half = hw;
    if (k == 0u) { half = hw * mix(mix(0.72, 0.55, smoothstep(0.15, 0.45, s)), 1.0, smoothstep(0.45, 0.72, s)); }
    else if (k == 1u) { half = hw * mix(0.85, 1.0, smoothstep(0.3, 0.7, s)); }
    let cu = clamp(u, 0.0, L);
    let dd = length(vec2f(u - cu, v)) - half;
    let edge = max(m.w * 0.12, 0.012);
    let toe = select(1.0, 0.85 + 0.25 * smoothstep(0.55, 0.85, s), k == 0u);
    let inside = 1.0 - smoothstep(-edge, 0.0, dd);
    if (inside > 0.0) { r.x = -m.depth * toe * mix(0.35, 1.0, inside); }
    let rimW = max(m.w * 0.45, 0.04);
    if (dd > -edge && dd < rimW) { r.y = m.depth * 0.42 * (1.0 - smoothstep(0.0, rimW, dd)) * smoothstep(-edge, 0.0, dd); }
    r.z = select(0.0, 1.0, dd < rimW * 0.7 && k != 8u);
    return r;
  }
  let cu = clamp(u, 0.0, L);
  let off = abs(v);
  let endD = abs(u - cu);
  if (k == 3u) {
    if (off > hw + 0.04 || endD > 0.05) { return r; }
    let n = max(m.n, 1.0);
    let q = (v + hw) / (2.0 * hw) * n;
    let f = abs(fract(q) - 0.5) * 2.0;
    let tineW = 0.45;
    if (off < hw) {
      r.x = -m.depth * (1.0 - smoothstep(0.0, tineW, f)) + m.depth * 0.25 * smoothstep(tineW, 1.0, f);
      r.y = m.depth * 0.25 * smoothstep(tineW, 1.0, f) * (1.0 - smoothstep(0.0, 0.03, endD));
      r.z = 1.0;
      r.w = 1.0 - smoothstep(hw * 0.9, hw, off);
    }
    return r;
  }
  if (k == 4u || k == 10u) {
    let dd = length(vec2f(endD, max(off - hw, 0.0)));
    let soft = select(0.02, hw * 0.6, k == 10u);
    r.w = (1.0 - smoothstep(0.0, soft, dd)) * select(1.0, m.depth, k == 10u);
    return r;
  }
  if (k == 6u) {
    let rr = length(d) - hw;
    let band = max(m.n, 0.1);
    r.x = -m.depth * (1.0 - smoothstep(band * 0.5, band, abs(rr)));
    if (r.x > -1e-4) { r.x = 1e3; }
    if (rr > 0.0 && rr < band * 2.0) { r.y = m.depth * 0.5 * smoothstep(band * 0.5, band, rr) * (1.0 - smoothstep(band, band * 2.0, rr)); }
    r.z = select(0.0, 1.0, abs(rr) < band);
    return r;
  }
  let dd = length(vec2f(endD, off));
  if (dd < hw) {
    let x = dd / hw;
    var depth = m.depth * (1.0 - x * x);
    if (k == 7u) { depth = m.depth * (0.8 + 0.2 * step(0.5, fract(u * 6.0))) * (1.0 - smoothstep(0.8, 1.0, x)); }
    r.x = -depth;
    r.z = 1.0;
  }
  let rimW = max(hw * 0.7, 0.03);
  if (dd > hw * 0.8 && dd < hw + rimW) { r.y = m.depth * 0.35 * smoothstep(hw * 0.8, hw, dd) * (1.0 - smoothstep(hw, hw + rimW, dd)); }
  return r;
}`,st=`fn gather(lid: u32, wid: vec2u) {
  if (lid == 0u) { atomicStore(&nNear, 0u); }
  workgroupBarrier();
  let tex = S.grid.y;
  let t0 = (S.win.xy + vec2f(wid * 16u)) * tex;
  let t1 = t0 + 16.0 * tex;
  let n = u32(S.grid.z);
  for (var i = lid; i < n; i += 256u) {
    let m = marks[i];
    let r = markReach(m) + tex;
    let lo = min(m.a, m.b) - r;
    let hi = max(m.a, m.b) + r;
    if (any(hi < t0) || any(lo > t1)) { continue; }
    let k = atomicAdd(&nNear, 1u);
    if (k < MAXNEAR) { near[k] = i; }
  }
  workgroupBarrier();
}`,it=`fn press(p: vec2f, v0: vec2f) -> vec2f {
  var h = v0.x;
  var t = v0.y;
  let n = min(atomicLoad(&nNear), MAXNEAR);
  for (var k = 0u; k < n; k++) {
    let m = marks[near[k]];
    let r = markAt(p, m);
    if (r.w > 0.0) {
      h = mix(h, 0.0, r.w);
      t = select(t, 0.0, r.w > 0.5);
    }
    if (r.x < 1e2) { h = min(h, r.x); }
    if (r.y > -1e2) { h = max(h, r.y); }
    if (r.z > 0.5) { t = max(t, m.t); }
  }
  return vec2f(h, t);
}`,rt=`fn loadIn(c: vec2i, n: i32) -> vec2f {
  if (!inWin(c, S.win.zw, n)) { return vec2f(0.0); }
  return unpack2x16float(textureLoad(sandIn, slotOf(c, n), 0).r);
}`,at=`@compute @workgroup_size(16, 16)
fn sim(@builtin(global_invocation_id) gid: vec3u, @builtin(local_invocation_index) lid: u32, @builtin(workgroup_id) wid: vec3u) {
  gather(lid, wid.xy);
  let n = i32(S.grid.x);
  let c = vec2i(S.win.xy) + vec2i(gid.xy);
  var v = loadIn(c, n);
  let hold = S.look.x;
  let soft = clamp(S.sim.y, 0.0, 0.08);
  var flux = 0.0;
  for (var k = 0; k < 4; k++) {
    let o = select(select(vec2i(0, -1), vec2i(0, 1), k == 1), select(vec2i(-1, 0), vec2i(1, 0), k == 2), k >= 2);
    let cn = c + o;
    if (!inWin(cn, S.win.xy, n)) { continue; }
    let dh = loadIn(cn, n).x - v.x;
    flux += sign(dh) * max(abs(dh) - hold, 0.0) * 0.1 + dh * soft;
  }
  v.x += flux;
  let p = (vec2f(c) + 0.5) * S.grid.y;
  v = press(p, v);
  textureStore(sandOut, slotOf(c, n), vec4u(pack2x16float(v), 0u, 0u, 0u));
}`,ot=`@compute @workgroup_size(16, 16)
fn stamp(@builtin(global_invocation_id) gid: vec3u, @builtin(local_invocation_index) lid: u32, @builtin(workgroup_id) wid: vec3u) {
  gather(lid, wid.xy);
  let n = i32(S.grid.x);
  let c = vec2i(S.win.xy) + vec2i(gid.xy);
  let s = slotOf(c, n);
  var v = vec2f(0.0);
  if (inWin(c, S.win.zw, n)) { v = unpack2x16float(textureLoad(sandRw, s).r); }
  v.x *= clamp(S.sim.y, 0.0, 1.0);
  let p = (vec2f(c) + 0.5) * S.grid.y;
  v = press(p, v);
  textureStore(sandRw, s, vec4u(pack2x16float(v), 0u, 0u, 0u));
}`,Z=N({id:"node_modules/.pnpm/@ericrius1+loom@https+++codeload.github.com+ericrius1+weft+tar.gz+e35f1286947e202d1f690_decd5fff0c0ab054eaecaff398a60b15/node_modules/@ericrius1/loom/dist/shaders/sand_field.wgsl",label:"sand_field",code:`struct SandU {
  win: vec4f,
  grid: vec4f,
  sim: vec4f,
  look: vec4f,
}
struct Mark { a: vec2f, b: vec2f, w: f32, depth: f32, kind: f32, t: f32, n: f32, p0: f32, p1: f32, p2: f32 }
@group(1) @binding(0) var<uniform> S: SandU;
@group(1) @binding(1) var<storage, read> marks: array<Mark>;
@group(1) @binding(2) var sandIn: texture_2d<u32>;
@group(1) @binding(3) var sandOut: texture_storage_2d<r32uint, write>;
@group(1) @binding(4) var sandRw: texture_storage_2d<r32uint, read_write>;
const MAXNEAR: u32 = 256u;
var<workgroup> near: array<u32, 256>;
var<workgroup> nNear: atomic<u32>;
fn slotOf(c: vec2i, n: i32) -> vec2i { return ((c % vec2i(n)) + vec2i(n)) % vec2i(n); }
fn inWin(c: vec2i, o: vec2f, n: i32) -> bool { let d = c - vec2i(o); return all(d >= vec2i(0)) && all(d < vec2i(n)); }
`+nt+`
`+tt+`
`+st+`
`+it+`
`+rt+`
`+at+`
`+ot,files:["node_modules/.pnpm/@ericrius1+loom@https+++codeload.github.com+ericrius1+weft+tar.gz+e35f1286947e202d1f690_decd5fff0c0ab054eaecaff398a60b15/node_modules/@ericrius1/loom/dist/shaders/sand_field.wgsl"],runs:[1,0,16,7,0,23,8,0,25,13,0,31,16,0,35,18,0,39,23,0,47,34,0,59,53,0,79,67,0,94,73,0,101,81,0,110,93,0,124,111,0,144,128,0,162,132,0,167,138,0,175,139,0,177,153,0,192,161,0,201],reflect:{structs:{SandU:Jn,Mark:et},bindings:{S:{name:"S",group:1,binding:0,kind:"uniform",type:"SandU",struct:"SandU"},marks:{name:"marks",group:1,binding:1,kind:"storage",type:"array<Mark,0>",elemStruct:"Mark",access:"read"},sandOut:{name:"sandOut",group:1,binding:3,kind:"storageTexture",type:"texture_storage_2d<r32uint>",access:"write",format:"r32uint",texture:{dim:"2d",sample:"float",multisampled:!1}},sandRw:{name:"sandRw",group:1,binding:4,kind:"storageTexture",type:"texture_storage_2d<r32uint>",access:"read_write",format:"r32uint",texture:{dim:"2d",sample:"float",multisampled:!1}},sandIn:{name:"sandIn",group:1,binding:2,kind:"texture",type:"texture_2d<u32>",texture:{dim:"2d",sample:"uint",multisampled:!1}}},entries:[{name:"sim",stage:"compute",resources:["S","marks","sandIn","sandOut"],overrides:[],workgroupSize:[16,16,1]},{name:"stamp",stage:"compute",resources:["S","marks","sandRw"],overrides:[],workgroupSize:[16,16,1]}],overrides:{}}}),lt=[{n:2048,texel:.02,sim:!0,minW:0},{n:2048,texel:.08,sim:!1,minW:0}],ft=[{n:1024,texel:.03,sim:!0,minW:0},{n:1024,texel:.1,sim:!1,minW:0}],J=4096,I=16;class dt{kit;store;levels;redrawT=0;buf=new Float32Array(J*Q);list=[];settle=0;out;computes=[];constructor(e,n,s){this.kit=e,this.store=s,this.levels=n.map((i,r)=>{const a=`sand${r}`,o=u=>e.texture({label:`${a}.${u}`,format:"r32uint",size:[i.n,i.n],usage:["storage","sample"]}),c=i.sim?e.pingpong(u=>o(u),`${a}.tex`):o("tex"),t=e.uniforms(Z.structs.SandU,`${a}.u`),d=e.storage({label:`${a}.marks`,count:J,stride:Q*4}),l=[i.n/16,i.n/16],p=[];if(i.sim){const u=c,z=e.compute(Z,{label:`${a}.sim`,entry:"sim",workgroups:l,bind:{S:t,marks:d,sandIn:u.read,sandOut:u.write}});this.computes.push(z),p.push(z,u.swap)}else{const u=e.compute(Z,{label:`${a}.stamp`,entry:"stamp",workgroups:l,bind:{S:t,marks:d,sandRw:c}});this.computes.push(u),p.push(u)}return{spec:i,tex:c,u:t,marks:d,queue:[],origin:[0,0],prev:[NaN,NaN],run:p,idle:1e9,redraw:!0,worn:0}}),this.out=this.levels.map(i=>new G(()=>i.spec.sim?i.tex.read.get():i.tex,"sand.out"))}view(e){const n=this.levels[e];return!n||Number.isNaN(n.prev[0])?[0,0,1,0]:[n.prev[0]*n.spec.texel,n.prev[1]*n.spec.texel,n.spec.texel,n.spec.n]}update(e,n,s,i,r){let a=0;this.list=[];const o=this.store,c=o.fresh;if(this.redrawT-=s,o.removed&&this.redrawT<=0){o.removed=!1,this.redrawT=.5;for(const t of this.levels)t.spec.sim||(t.redraw=!0)}for(const t of this.levels){const{n:d,texel:l}=t.spec,p=Math.floor(e/l/I)*I-d/2,u=Math.floor(n/l/I)*I-d/2,z=p!==t.origin[0]||u!==t.origin[1]||Number.isNaN(t.prev[0]),b=t.redraw?[NaN,NaN]:[...t.prev];if(t.origin=[p,u],z||t.redraw){const f=p*l,w=u*l,h=d*l,v=(g,S,A,L)=>{A>g&&L>S&&o.query(g,S,A,L,t.spec.minW,t.queue)};if(Number.isNaN(b[0]))v(f,w,f+h,w+h);else{const g=b[0]*l,S=b[1]*l;f<g&&v(f,w,Math.min(g,f+h),w+h),f+h>g+h&&v(Math.max(g+h,f),w,f+h,w+h);const A=Math.max(f,g),L=Math.min(f+h,g+h);w<S&&v(A,w,L,Math.min(S,w+h)),w+h>S+h&&v(A,Math.max(S+h,w),L,w+h)}t.redraw=!1}for(const f of c){if(f.w<t.spec.minW)continue;const w=p*l,h=u*l,v=d*l,g=f.w+f.n+.5;Math.max(f.ax,f.bx)+g<w||Math.min(f.ax,f.bx)-g>w+v||Math.max(f.az,f.bz)+g<h||Math.min(f.az,f.bz)-g>h+v||t.queue.push(f)}t.idle+=s;const k=t.queue.length>0||z||Number.isNaN(b[0])||t.spec.sim&&i>.05;if(t.spec.sim&&(k&&(this.settle=4),this.settle-=s),!(k||(t.spec.sim?this.settle>0||t.idle>.5:t.idle>5&&o.worn-t.worn>.02)))continue;const x=t.queue.splice(0,J);for(let f=0;f<x.length;f++)tn(x[f],o.left(x[f]),this.buf,f);x.length&&t.marks.write(this.buf.subarray(0,x.length*Q));const y=Number.isNaN(b[0])?[p-1e6,u-1e6]:b,R=t.spec.sim?a=Math.min(i,.08):Math.exp(-(o.worn-t.worn)*sn);t.worn=o.worn,t.u.set({win:[p,u,y[0],y[1]],grid:[d,l,x.length,0],sim:[Math.min(t.idle,2),R,r,0],look:[Math.tan(34*Math.PI/180)*l,0,0,0]}),t.prev=[p,u],t.idle=0,this.list.push(...t.run)}return c.length=0,a}passes(){return this.list}dispose(){for(const e of this.levels){if(e.spec.sim){const n=e.tex;this.kit.release(n.read.get(),n.write.get())}else this.kit.release(e.tex);this.kit.release(e.marks)}for(const e of this.computes)e.dispose()}}class ct{store=new rn;field;tex;owed=0;base=performance.now();sweepIn=2;hours=1;parallax;view;constructor(e,n){this.field=new dt(e,n?ft:lt,this.store),this.tex=this.field.out,this.parallax=!n,this.view=e.uniforms(Zn.structs.SandView,"sand.view")}bind(){return{SV:this.view,sandL0:this.tex[0],sandL1:this.tex[1]}}mark(e,n,s,i,r,a,o,c="own",t=0){const d={ax:n,az:s,bx:i,bz:r,w:a,depth:o,kind:e,t:this.hours,n:t,worn:this.store.worn,shelf:c};return this.store.add(d),d}soothe(e,n,s){this.store.erase(e,n,s*.4,["drawn","own"]),this.store.transient({ax:e,az:n,bx:e,bz:n,w:s,depth:.5,kind:X.breath,t:this.hours,n:0,worn:this.store.worn,shelf:"drawn"})}step(e,n,s,i,r=0){const a=Math.hypot(n,s)||1,o=n/a,c=s/a,t=.26,d=.02+Math.min(i,8)*.004+Math.min(r,12)*.005,l=e[0]-o*.06,p=e[2]-c*.06;this.mark(X.foot,l,p,l+o*(t-.1),p+c*(t-.1),.105,d),r>6&&i>3&&this.mark(X.scuff,l-o*.5,p-c*.5,l,p,.12,d*.6)}update(e,n,s,i){this.hours=1+(performance.now()-this.base)/36e5,this.store.worn+=(.0016+.05*i)*s,this.owed=Math.min(this.owed+(.03+.7*i)*s,40),this.owed-=this.field.update(e,n,s,this.owed,this.hours),this.sweepIn-=s,this.sweepIn<=0&&(this.sweepIn=2,this.store.sweep());const[r,a,o]=this.views();this.store.count===0&&(o[1]=0),this.view.set({l0:r,l1:a,now:o})}views(){return[this.field.view(0),this.field.view(1),[this.hours,1,0,this.parallax?1:0]]}passes(){return this.field.passes()}dispose(){this.field.dispose()}}class ut{kit;shader;bind;pool;u;step;frame=0;count;split;birth;look;constructor(e,n,s,i){this.kit=e,this.shader=n,this.bind=s,this.count=i.count,this.split=i.split??[.55,.88],this.birth=i.birth??.06,this.look=i.look??[1,1,1,1];const r=i.label??"sand.blown";this.pool=e.storage({label:r,size:i.count*32}),this.u=e.uniforms(n.structs.BlownU,`${r}.u`),this.step=e.compute(n,{label:`${r}.step`,entry:"blownStep",threads:[i.count],bind:{...s,BU:this.u,blownGrains:this.pool}})}draw(e,n={}){return e.draw(this.shader,{label:n.label??"sand.blown",vertex:"vsBlown",fragment:"fsBlown",topology:"triangle-strip",count:4,instances:this.count,cull:"none",blend:"premultiplied",depthWrite:!1,bind:{...n.bind??this.bind,BU:this.u,blownGrainsR:this.pool},...n.phase?{phase:n.phase}:{}})}update(e,n,s){const i=this.count;this.u.set({counts:[i,Math.floor(i*this.split[0]),Math.floor(i*this.split[1]),++this.frame],step:[Math.min(e,.05),this.birth,s,0],eye:[n[0],n[1],n[2],0],look:this.look})}dispose(){this.step.dispose(),this.kit.release(this.pool)}}const pt=16e3,_e=14,$e={desktop:512,phone:256},mt={msaa:4,ringQuads:256,previewQuads:128,shadowSteps:18,previewShadowSteps:8,glitter:!0,bendN:$e.desktop,grains:40960,ruinShadow:3072,shafts:1},vt={msaa:1,ringQuads:128,previewQuads:64,shadowSteps:9,previewShadowSteps:4,glitter:!0,bendN:$e.phone,grains:10240,ruinShadow:1536,shafts:.8},ze=100;class ht{layer;scene=null;kit;q;G;scenePass;resolvePass=null;msColor=null;msDepth=null;msSize=[0,0];ringQuads=256;rings=10;firstRing=0;lastTime=Number.NaN;wind=xe(we());windOverride=null;blowHere=0;bendTex;bendOrigin=[Number.NaN,Number.NaN];slotKey;slotVer;zeros=new Float32Array(_*_*2);ready;sand;work=[];blown;ruinV=null;ruinI=null;ruinCount=0;ruinShadowTex;ruinShadowPass;ruinBaked=!1;ruinBakeQueued=!1;ruinCam=new Qe;constructor(e){const n=Ye().id!=="desktop";this.q=n?vt:mt,this.layer=new Xe(e,{near:.05,frame:y=>this.frame(y)});const s=this.kit=this.layer.kit;this.G=s.uniforms(be.structs.Globals,"dunes.globals"),this.sand=new ct(s,n);const i=this.q.bendN;this.bendTex=s.texture({label:"dunes.bend",format:"rg32float",size:[i,i],usage:["sample","copy-dst"]});const r=i/_;this.slotKey=new Float64Array(r*r).fill(Number.NaN),this.slotVer=new Uint32Array(r*r);const a=this.q.msaa>1;a&&this.fitMsaa(1,1);const o=a?new G(()=>this.msColor):this.layer.color,c=a?new G(()=>this.msDepth):this.layer.depth,t=s.pass({label:"dunes.scene",color:[{target:o,clear:[0,0,0,1],...a?{resolve:this.layer.color}:{}}],depth:{target:c,clear:0},viewport:this.layer.viewport,phases:["opaque","sky","air"]});this.ruinShadowTex=s.texture({label:"dunes.ruins.shadow",format:"depth32float",size:[this.q.ruinShadow,this.q.ruinShadow],usage:["render","sample"]});const d=this.ruinCam;d.ortho={halfWidth:ze,halfHeight:ze},d.near=1,d.far=700;const l=[$.x,$.floor+8,$.z];d.lookAt([l[0]+D[0]*300,l[1]+D[1]*300,l[2]+D[2]*300],l);const p=s.view(d,[this.q.ruinShadow,this.q.ruinShadow],"dunes.ruins.sun");p.update(!0),this.ruinShadowPass=s.pass({label:"dunes.ruins.shadow",view:p,depth:{target:this.ruinShadowTex,clear:0}});const u=s.storage({label:"dunes.ruins.none",size:144}),z=s.storage({label:"dunes.ruins.noidx",size:12,usage:["index","copy-dst"]}),b=new G(()=>this.ruinV??u),k={buffer:new G(()=>this.ruinI??z),format:"uint32"};this.ruinShadowPass.draw(ye,{label:"dunes.ruins.shadow",vertex:"vsRuinShadow",fragment:null,indices:k,bind:{ruinVerts:b},count:()=>this.ruinCount,enabled:()=>this.ruinCount>0,cull:"none"});const m={G:this.G,bendTex:this.bendTex,ruinShadow:this.ruinShadowTex};t.draw(be,{label:"dunes.terrain",vertex:"vsTerrain",fragment:"fsTerrain",bind:{...m,...this.sand.bind()},count:()=>this.ringQuads*this.ringQuads*6,instances:()=>this.rings-this.firstRing,firstInstance:()=>this.firstRing,cull:"back",phase:"opaque",depthLayer:"terrain"}),t.draw(ye,{label:"dunes.ruins",vertex:"vsRuin",fragment:"fsRuin",indices:k,bind:{...m,ruinVerts:b},count:()=>this.ruinCount,enabled:()=>this.ruinCount>0,cull:"back",phase:"opaque",depthLayer:"base"}),t.fullscreen(Sn,{label:"dunes.sky",fragment:"fsSky",bind:m,depthCompare:"equal",depthWrite:!1,phase:"sky"}),this.blown=new ut(s,En,m,{count:this.q.grains,label:"dunes.grains",look:[.3,1,1,.55]}),this.blown.draw(t,{phase:"air",label:"dunes.grains"}),this.scenePass=t;const x=[t];if(a){const y=s.pass({label:"dunes.depth",depth:{target:this.layer.depth,clear:!1},viewport:this.layer.viewport});y.fullscreen(Ln,{label:"dunes.depth.resolve",fragment:"fsDepth",bind:{msDepth:new G(()=>this.msDepth)},depthWrite:!0,depthCompare:"always"}),this.resolvePass=y,x.push(y)}this.ready=s.ready([...x,...this.sand.field.computes,this.blown.step]),this.loadRuins()}async loadRuins(){const{buildRuins:e}=await Ke(async()=>{const{buildRuins:a}=await import("./ruinsMesh-DDK7sQa9.js");return{buildRuins:a}},__vite__mapDeps([0,1,2,3,4])),n=await e(ge),s=this.kit,i=s.storage({label:"dunes.ruins.verts",size:n.vertices.byteLength,usage:["storage","copy-dst"]}),r=s.storage({label:"dunes.ruins.idx",size:n.indices.byteLength,usage:["index","copy-dst"]});for(const[a,o]of[[i,n.vertices],[r,n.indices]]){const c=new Uint8Array(o.buffer,o.byteOffset,o.byteLength);for(let t=0;t<c.byteLength;t+=1<<20)a.write(c.subarray(t,Math.min(c.byteLength,t+(1<<20))),t),await ge()}this.ruinV=i,this.ruinI=r,this.ruinCount=n.count,await s.ready([this.ruinShadowPass]),this.ruinBakeQueued=!0}fitMsaa(e,n){if(this.msColor&&this.msSize[0]===e&&this.msSize[1]===n)return;const s=[this.msColor,this.msDepth].filter(r=>!!r),i=this.q.msaa;this.msColor=this.kit.texture({label:"dunes.ms.color",format:"rgba16float",size:[e,n],samples:i,usage:["render"]}),this.msDepth=this.kit.texture({label:"dunes.ms.depth",format:"depth32float",size:[e,n],samples:i,usage:["render","sample"]}),this.msSize=[e,n],s.length&&setTimeout(()=>this.kit.release(...s),500)}syncBend(e,n,s){const i=this.q.bendN,r=i/_,a=(Math.floor(n/(_*Y))-r/2)*_,o=(Math.floor(s/(_*Y))-r/2)*_;this.bendOrigin=[a,o];let c=48;const t=a/_,d=o/_;for(let l=0;l<r&&c>0;l++)for(let p=0;p<r&&c>0;p++){const u=t+p,z=d+l,b=(u%r+r)%r,k=(z%r+r)%r,m=k*r+b,x=(u+32768)*65536+(z+32768),y=e?.tile(u,z)??null,R=y?y.ver:0;if(!(this.slotKey[m]===x&&this.slotVer[m]===R)){if(R===0&&this.slotVer[m]===0){this.slotKey[m]=x;continue}this.bendTex.write(y?e.texels(y):this.zeros,{origin:[b*_,k*_],width:_,height:_,bytesPerRow:_*8}),this.slotKey[m]=x,this.slotVer[m]=R,c--}}}frameWork(e){const n=this.scene;this.wind=xe(we()),this.windOverride!==null&&(this.wind={...this.wind,speed:this.windOverride});const s=n?.feet??[e.cameraPosition[0],0,e.cameraPosition[2]];this.blowHere=Je(this.wind.speed*en(s[0],s[2],this.wind)),this.syncBend(n?.bend??null,s[0],s[2]),this.sand.update(s[0],s[2],Math.min(e.dt,.1),this.blowHere),this.blown.update(e.dt,n?.feet??[e.cameraPosition[0],e.cameraPosition[1],e.cameraPosition[2]],e.time),this.work=[...this.sand.passes(),this.blown.step],this.ruinBakeQueued&&(this.ruinBakeQueued=!1,this.work.push(this.ruinShadowPass),this.ruinBaked=!0)}frame(e){const n=e.time!==this.lastTime;n&&(this.lastTime=e.time,this.frameWork(e));const s=this.scene,i=e.mode==="active";if(this.q.msaa>1){const v=this.layer.color.get();v&&this.fitMsaa(v.gpu.width,v.gpu.height)}const r=i?this.q.ringQuads:this.q.previewQuads,a=.25,o=Math.min(_e,Math.ceil(Math.log2(pt/(r/2*a)))+1),[c,t,d]=e.cameraPosition,l=nn(c,d,4)+(s?.bend.heightAt(c,d)??0),p=Math.max(0,t-l),u=Math.max(0,Math.min(o-4,Math.floor(Math.log2(Math.max(1,p/(r/2*a*.5)))))),z=[];let b=[0,0];for(let v=0;v<_e;v++){const g=a*2**v,S=Math.round(c/(2*g))*2*g,A=Math.round(d/(2*g))*2*g,L=v>0?[(b[0]-S)/g,(b[1]-A)/g]:[0,0];z.push([S,A,L[0],L[1]]),b=[S,A]}this.ringQuads=r,this.rings=o,this.firstRing=u;const k=this.wind,m=i?s?.aim:null,x=(s?.waves??[]).slice(0,4),[y,R,f,w]=e.viewport;this.G.set({sunDir:[D[0],D[1],D[2],.0065],ruinVP:Array.from(this.ruinCam.viewProj),ruinInfo:[this.ruinBaked?1:0,this.q.shafts,0,0],sunColor:[j[0],j[1],j[2],1],skyFill:[K[0],K[1],K[2],14e-5],wind:[k.dir[0],k.dir[1],k.speed,k.travel],windT:[k.time,this.blowHere,e.time,0],clip:[a,r,o,u],centers:z,quality:[i?this.q.shadowSteps:this.q.previewShadowSteps,this.q.glitter?1:0,s?.bend.size?1:0,i?1:0],aim:m?[m.p[0],m.p[1],m.p[2],m.r]:[0,0,0,0],aimInfo:m?[m.form,m.held,m.r,m.heldFor]:[0,0,0,0],bendWin:[this.bendOrigin[0],this.bendOrigin[1],Y,this.q.bendN],vp:[y,R,f,w],waves:[0,1,2,3].map(v=>x[v]?[x[v].x,x[v].z,x[v].r,x[v].h]:[0,0,0,0]),eye:[c,t,d,l]});const h=n?this.work:[];return this.resolvePass?[...h,this.scenePass,this.resolvePass]:[...h,this.scenePass]}}const ke=new WeakMap;function kt(T){let e=ke.get(T.device);return e||(e=new ht(T),ke.set(T.device,e)),e}export{kt as duneRenderer};
