const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/mesh-BXYtbCtz.js","assets/weft-CqVi-hud.js","assets/index-CwYcSjzI.js","assets/index-Dt0hVnYn.js","assets/index-hJnuW77h.css","assets/defineRoom-ho1G5xyy.js"])))=>i.map(i=>d[i]);
import{d as R,_ as E,e as kt,f as vn,g as St,h as Xn,b as hn,a as Pt,c as jt,S as Lt,C as Xe,R as fe,o as Gt,q as At,w as Mt,W as Tt,n as Ot}from"./weft-CqVi-hud.js";import{_ as Rt,aN as Zn,cm as Ct}from"./index-Dt0hVnYn.js";import{a as Et,b as te,_ as Bt}from"./4c2d62fa9ed9-DBK0jrhW.js";import{_ as Z}from"./0134ebe961d6-BPyIYE5E.js";import{_ as K}from"./ce21e3d01949-BzXm4gd_.js";import{_ as Qn}from"./590aed449e54-DVl_tClP.js";import{P as ae,R as It,p as Dt,L as wn,S as le,a as nn,s as he,u as Ft,t as we,b as v,W as ye,l as Qe,T as qt,c as bn,d as De,e as Ht,f as tn}from"./index-CwYcSjzI.js";import{_ as $t}from"./5914dda623ec-CPTtjhK6.js";import{_ as Wt}from"./3a65ed0cbd15-DyAWECiu.js";import{S as Vt}from"./compile-DKbd1iXE.js";import"./defineRoom-ho1G5xyy.js";function Nt(){if(typeof navigator>"u")return!1;const s=navigator.userAgent;return/iPhone|iPad|iPod/.test(s)||/AppleWebKit/.test(s)&&!/Chrome\/|Chromium\/|Edg\//.test(s)}const oe={name:"Projector",size:272,align:16,fields:[{name:"viewProj",offset:0,size:64,type:"mat4x4f"},{name:"depthViewProj",offset:64,size:64,type:"mat4x4f"},{name:"pos",offset:128,size:12,type:"vec3f"},{name:"power",offset:140,size:4,type:"f32"},{name:"tint",offset:144,size:12,type:"vec3f"},{name:"occlude",offset:156,size:4,type:"f32"},{name:"axis",offset:160,size:12,type:"vec3f"},{name:"haze",offset:172,size:4,type:"f32"},{name:"map",offset:176,size:16,type:"vec4f"},{name:"mapB",offset:192,size:16,type:"vec4f"},{name:"mapU",offset:208,size:16,type:"vec4f"},{name:"mapV",offset:224,size:16,type:"vec4f"},{name:"paint",offset:240,size:16,type:"vec4f"},{name:"clock",offset:256,size:16,type:"vec4f"}]},re=`struct Projector {
  viewProj: mat4x4f,
  depthViewProj: mat4x4f,
  pos: vec3f,
  power: f32,
  tint: vec3f,
  occlude: f32,
  axis: vec3f,
  haze: f32,
  map: vec4f,
  mapB: vec4f,
  mapU: vec4f,
  mapV: vec4f,
  paint: vec4f,
  clock: vec4f,
}`,xe=`fn projectorClip(m: mat4x4f, p: vec3f) -> vec4f {
  let c = m * vec4f(p, 1.0);
  return vec4f(c.xyz / max(c.w, 1e-6), c.w);
}`,ke=`fn projectorVisibility(P: Projector, i: u32, p: vec3f, n: vec3f, r: f32) -> f32 {
  if (P.occlude < 0.5) { return 1.0; }
  let q = p + n * (0.04 + r * 0.004);
  let c = projectorClip(P.depthViewProj, q);
  if (c.w <= 0.0) { return 0.0; }
  let uv = projectorUV(c.xy);
  if (any(uv < vec2f(0.0)) || any(uv > vec2f(1.0))) { return 1.0; }
  let cmp = c.z * 1.0015;
  let texel = 1.0 / vec2f(textureDimensions(projectorDepth));
  var s = 0.0;
  s += textureSampleCompareLevel(projectorDepth, samp_shadow, uv + texel * vec2f(-0.5, -0.5), i, cmp);
  s += textureSampleCompareLevel(projectorDepth, samp_shadow, uv + texel * vec2f(0.5, -0.5), i, cmp);
  s += textureSampleCompareLevel(projectorDepth, samp_shadow, uv + texel * vec2f(-0.5, 0.5), i, cmp);
  s += textureSampleCompareLevel(projectorDepth, samp_shadow, uv + texel * vec2f(0.5, 0.5), i, cmp);
  return s * 0.25;
}`,Se=`fn projectorImageAt(P: Projector, i: u32, p: vec3f, frameUV: vec2f) -> vec3f {
  let mode = u32(P.map.x + 0.5);
  if (mode == 0u) {
    return textureSampleLevel(projectorImage, samp_linear, frameUV, i, 0.0).rgb;
  }
  var uv: vec2f;
  if (mode == 1u) {
    let d = p.xz - P.map.yz;
    uv = vec2f(atan2(d.y, d.x) / PROJ_TAU * P.map.w, 1.0 - (p.y - P.mapB.x) / max(P.mapB.y, 1e-3));
  } else {
    let o = p - P.mapB.xyz;
    let h = max(P.mapB.w, 1e-3);
    uv = vec2f(dot(o, P.mapU.xyz) / (h * max(P.mapU.w, 1e-3)), dot(o, P.mapV.xyz) / h);
  }
  let a = textureSampleLevel(projectorImage, samp_repeat, uv, i, 0.0).rgb;
  let b = textureSampleLevel(projectorImage, samp_repeat, uv + vec2f(0.5, 0.0), i, 0.0).rgb;
  let seam = smoothstep(0.38, 0.5, abs(fract(uv.x) - 0.5));
  return mix(a, b, seam) * smoothstep(0.0, 0.04, uv.y) * smoothstep(1.0, 0.96, uv.y);
}`,Pe=`fn projectorLight(i: u32, p: vec3f, n: vec3f) -> vec3f {
  let P = projectors[i];
  if (P.power <= 0.0) { return vec3f(0.0); }
  let c = projectorClip(P.viewProj, p);
  if (c.w <= 0.0 || abs(c.x) > 1.0 || abs(c.y) > 1.0) { return vec3f(0.0); }
  let to = P.pos - p;
  let r = length(to);
  let nl = dot(n, to / max(r, 1e-4));
  if (nl <= 0.0) { return vec3f(0.0); }
  let edge = smoothstep(1.0, 0.93, max(abs(c.x), abs(c.y)));
  let fall = 100.0 / (r * r + 4.0);
  let vis = projectorVisibility(P, i, p, n, r);
  if (vis <= 0.0) { return vec3f(0.0); }
  let img = projectorImageAt(P, i, p, projectorUV(c.xy));
  return img * P.tint * (P.power * nl * edge * fall * vis);
}`,je=`fn projectedLight(p: vec3f, n: vec3f) -> vec3f {
  var sum = vec3f(0.0);
  let count = projectorCount();
  for (var i = 0u; i < count; i++) { sum += projectorLight(i, p, n); }
  return sum;
}`,et=`fn projectorClipSide(s: vec2f, a: f32, b: f32) -> vec2f {
  if (abs(b) < 1e-7) { return select(s, vec2f(1.0, 0.0), a > 0.0); }
  let t = -a / b;
  return select(vec2f(max(s.x, t), s.y), vec2f(s.x, min(s.y, t)), b > 0.0);
}`,nt=`fn projectorSpan(P: Projector, o: vec3f, d: vec3f, tMax: f32, reach: f32) -> vec2f {
  let c0 = P.viewProj * vec4f(o, 1.0);
  let dc = P.viewProj * vec4f(d, 0.0);
  var s = vec2f(0.0, tMax);
  s = projectorClipSide(s, c0.x - c0.w, dc.x - dc.w);
  s = projectorClipSide(s, -c0.x - c0.w, -dc.x - dc.w);
  s = projectorClipSide(s, c0.y - c0.w, dc.y - dc.w);
  s = projectorClipSide(s, -c0.y - c0.w, -dc.y - dc.w);
  s = projectorClipSide(s, 0.3 - c0.w, -dc.w);
  var t0 = s.x;
  var t1 = s.y;
  let oc = o - P.pos;
  let bq = dot(oc, d);
  let cq = dot(oc, oc) - reach * reach;
  let disc = bq * bq - cq;
  if (disc <= 0.0) { return vec2f(1.0, 0.0); }
  let sq = sqrt(disc);
  t0 = max(t0, -bq - sq);
  t1 = min(t1, -bq + sq);
  return vec2f(t0, t1);
}`,tt=`fn projectedHaze(o: vec3f, d: vec3f, tMax: f32, jitter: f32, steps: u32, density: f32) -> vec3f {
  var sum = vec3f(0.0);
  let count = projectorCount();
  for (var i = 0u; i < count; i++) {
    let P = projectors[i];
    if (P.power <= 0.0 || P.haze <= 0.0) { continue; }
    let span = projectorSpan(P, o, d, tMax, 90.0);
    if (span.y <= span.x) { continue; }
    let len = span.y - span.x;
    let dt = len / f32(steps);
    let phase = 0.6 + 0.9 * pow(saturate(dot(-d, P.axis)), 6.0);
    var acc = vec3f(0.0);
    for (var k = 0u; k < steps; k++) {
      let q = o + d * (span.x + (f32(k) + jitter) * dt);
      let c = projectorClip(P.viewProj, q);
      let r = distance(q, P.pos);
      let uv = projectorUV(c.xy);
      var img: vec3f;
      if (u32(P.map.x + 0.5) == 0u) {
        img = textureSampleLevel(projectorImage, samp_linear, uv, i, 0.0).rgb;
      } else {
        img = vec3f(0.22);
      }
      var vis = 1.0;
      if (P.occlude > 0.5) {
        let cd = projectorClip(P.depthViewProj, q);
        let duv = projectorUV(cd.xy);
        if (cd.w > 0.0 && all(duv >= vec2f(0.0)) && all(duv <= vec2f(1.0))) {
          vis = textureSampleCompareLevel(projectorDepth, samp_shadow, duv, i, cd.z * 1.002);
        }
      }
      let edge = smoothstep(1.0, 0.85, max(abs(c.x), abs(c.y)));
      acc += img * (vis * edge * 100.0 / (r * r + 16.0));
    }
    sum += acc * P.tint * (P.power * P.haze * phase * dt * density);
  }
  return sum;
}`,Yt=R({id:"packages/core/src/rooms/projection/light.wgsl",label:"light",code:Et+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(2) var samp_linear: sampler;
@group(0) @binding(3) var samp_repeat: sampler;
@group(0) @binding(4) var samp_nearest: sampler;
@group(0) @binding(5) var samp_shadow: sampler_comparison;
fn fromEye(p: vec3f) -> vec3f { return (p - frame.camPos) - frame.camLo; }
fn clipAt(p: vec3f) -> vec4f { return frame.viewProjRel * vec4f(fromEye(p), 1.0); }
fn clipRel(r: vec3f) -> vec4f { return frame.viewProjRel * vec4f(r, 1.0); }
`+kt+`
`+vn+`
fn clipAtFacing(p: vec3f, n: vec3f) -> vec4f { return clipRelFacing(fromEye(p), n); }
fn prevClipAt(p: vec3f) -> vec4f { return frame.prevViewProjRel * vec4f(fromEye(p), 1.0); }
fn prevClipRel(r: vec3f) -> vec4f { return frame.prevViewProjRel * vec4f(r, 1.0); }
`+St+`
fn linearDepth(d: f32) -> f32 { return frame.near / max(d, 1e-7); }
`+Xn+`
`+hn+`
`+re+`
@group(3) @binding(0) var<storage, read> projectors: array<Projector>;
@group(3) @binding(1) var projectorImage: texture_2d_array<f32>;
@group(3) @binding(2) var projectorDepth: texture_depth_2d_array;
const PROJ_MAX = 16u;
const PROJ_TAU = 6.28318531;
fn projectorCount() -> u32 { return min(arrayLength(&projectors), PROJ_MAX); }
`+xe+`
fn projectorUV(ndc: vec2f) -> vec2f { return ndc * vec2f(0.5, -0.5) + 0.5; }
`+ke+`
`+Se+`
`+Pe+`
`+je+`
fn projectionTake(albedo: vec3f) -> vec3f {
  return mix(albedo, vec3f(dot(albedo, vec3f(0.333))), 0.5) * 1.1;
}
`+et+`
`+nt+`
`+tt,files:["packages/core/src/rooms/projection/light.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl"],runs:[1,1,4,17,1,22,21,1,29,27,1,38,28,1,41,29,1,43,30,1,47,36,1,55,42,1,62,43,1,64,44,1,67,49,1,74,50,1,77,55,1,84,56,1,87,59,0,21,75,0,38,78,0,42,80,0,45,81,0,48,85,0,54,86,0,57,88,0,60,93,0,66,102,0,77,116,0,92,119,0,96,121,0,100,130,0,110,137,0,119,143,0,127,146,0,134,151,0,142,152,0,144,154,0,147,162,0,156,172,0,169,182,0,180,197,0,196],reflect:{structs:{Frame:E,Projector:oe},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},projectors:{name:"projectors",group:3,binding:0,kind:"storage",type:"array<Projector,0>",elemStruct:"Projector",access:"read"},projectorImage:{name:"projectorImage",group:3,binding:1,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},projectorDepth:{name:"projectorDepth",group:3,binding:2,kind:"texture",type:"texture_depth_2d_array",texture:{dim:"2d-array",sample:"depth",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[],overrides:{}}}),Ut=`fn pj_hash12(p: vec2f) -> f32 {
  var p3 = fract(vec3f(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}`,Jt=`fn pj_hash22(p: vec2f) -> vec2f {
  var p3 = fract(vec3f(p.xyx) * vec3f(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}`,Kt=`fn pj_noise2(p: vec2f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  let a = pj_hash12(i);
  let b = pj_hash12(i + vec2f(1.0, 0.0));
  let c = pj_hash12(i + vec2f(0.0, 1.0));
  let d = pj_hash12(i + vec2f(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}`,Xt=`fn pj_fbm2(p: vec2f) -> f32 {
  var s = 0.0;
  s += 0.62 * pj_noise2(p);
  s += 0.38 * pj_noise2(p * 2.04 + vec2f(13.7, 7.9));
  return s;
}`,Zt=`fn pj_voronoi3(p: vec2f, driftPhase: f32, driftAmp: f32) -> vec4f {
  let n = floor(p);
  let f = fract(p);
  var d1 = 8.0;
  var d2 = 8.0;
  var d3 = 8.0;
  var id = vec2f(0.0);
  for (var j = -1; j <= 1; j++) {
    for (var i = -1; i <= 1; i++) {
      let g = vec2f(f32(i), f32(j));
      let h = pj_hash22(n + g);
      let o = 0.5 + driftAmp * sin(driftPhase + h * pj_TAU);
      let r = g + o - f;
      let d = dot(r, r);
      if (d < d1) {
        d3 = d2;
        d2 = d1;
        d1 = d;
        id = h;
      } else if (d < d2) {
        d3 = d2;
        d2 = d;
      } else if (d < d3) {
        d3 = d;
      }
    }
  }
  let s1 = sqrt(d1);
  let s2 = sqrt(d2);
  let s3 = sqrt(d3);
  return vec4f(s2 - s1, s3 - s1, id.x, id.y);
}`,Qt=`fn pj_sdLeaf(p: vec2f, len: f32, wid: f32) -> f32 {
  let s = clamp(p.y / max(len, 1e-4), 0.0, 1.0);
  let profile = sin(pow(s, 0.80) * pj_PI) * wid;
  let dy = max(max(-p.y, p.y - len), 0.0);
  let dx = abs(p.x) - profile;
  if (dy > 0.0) {
    return length(vec2f(max(dx, 0.0), dy));
  }
  return dx;
}`,ea=`fn pj_causticWeb(p: vec2f, ph: f32) -> f32 {
  let q = p * pj_TAU - vec2f(250.0);
  var i = q;
  var c = 1.0;
  let inten = 0.0052;
  for (var n = 0; n < 4; n++) {
    let dir = select(-1.0, 1.0, (n & 1) == 0);
    let tn = ph * dir * f32(1 + (n / 2));
    i = q + vec2f(
      cos(tn - i.x) + sin(tn + i.y),
      sin(tn - i.y) + cos(tn + i.x)
    );
    let sx = sin(i.x + tn);
    let cy = cos(i.y + tn);
    let vx = q.x / (sx / inten + select(-0.001, 0.001, sx >= 0.0));
    let vy = q.y / (cy / inten + select(-0.001, 0.001, cy >= 0.0));
    c += 1.0 / max(length(vec2f(vx, vy)), 0.001);
  }
  c /= 4.0;
  c = 1.13 - pow(max(c, 0.0), 1.42);
  let sharp = pow(saturate(c), 9.0);
  return smoothstep(0.05, 0.92, sharp) * 1.32;
}`,na=`fn pj_lagoonCaustics(uv: vec2f, t: f32, seed: f32, aspect: f32) -> vec3f {
  let centered = (uv - 0.5) * vec2f(aspect, 1.0);
  let rotAngle = seed * 2.4 - 1.2;
  let driftPh = pj_phase(t, 56.0, seed);
  let drift = vec2f(sin(driftPh) * 0.16, cos(driftPh + seed * 3.0) * 0.14);
  let p = pj_rot(rotAngle) * centered * 1.18 + drift;
  let ph = pj_phase(t, 36.0, seed * 1.37);
  let disp = vec2f(cos(ph), sin(ph)) * 0.011;
  let cWarm = pj_causticWeb(p + disp, ph);
  let cMid  = pj_causticWeb(p, ph);
  let cCool = pj_causticWeb(p - disp, ph);
  let poolPh = pj_phase(t, 44.0, seed * 2.3);
  let pool = 0.35 + 0.65 * smoothstep(0.18, 0.85, pj_noise2(p * 1.65 + vec2f(sin(poolPh), cos(poolPh)) * 0.65));
  let breath = pj_breath(t, 14.0, seed);
  var col = vec3f(0.0);
  col += pj_TEAL * cCool * 0.98;
  col += pj_GOLD * cWarm * 1.14;
  col += pj_IVORY * pow(saturate(cMid), 1.65) * 1.48;
  col *= pool * breath;
  return min(max(col, vec3f(0.0)), vec3f(2.6));
}`,ta=`fn pj_canopyLayer(p: vec2f, scale: f32, sway: f32, seed: f32, soft: f32) -> vec2f {
  let q = p * scale;
  let cell = floor(q);
  let f = fract(q);
  var occ = 0.0;
  var rim = 0.0;
  for (var j = -1; j <= 1; j++) {
    for (var i = -1; i <= 1; i++) {
      let g = vec2f(f32(i), f32(j));
      let id = cell + g;
      let h = pj_hash22(id + seed * 19.3);
      if (h.x < 0.82) {
        let h2 = pj_hash22(id * 1.7 + vec2f(4.3, 9.1));
        let anchor = g + 0.16 + 0.68 * h2;
        let localSway = sway * (0.65 + 0.65 * h.y) * cos(h.x * pj_TAU + sway * 0.9);
        let baseAng = (h.y - 0.5) * 3.1 + localSway * 0.30;
        let rel = f - anchor;
        let r1 = pj_rot(baseAng) * rel;
        let d1 = pj_sdLeaf(r1 + vec2f(0.0, 0.22), 0.96 + 0.26 * h2.x, 0.26 + 0.06 * h2.y);
        let r2 = pj_rot(baseAng + 0.74) * rel;
        let d2 = pj_sdLeaf(r2 + vec2f(0.0, 0.14), 0.82 + 0.22 * h2.y, 0.22 + 0.05 * h2.x);
        let r3 = pj_rot(baseAng - 0.78) * rel;
        let d3 = pj_sdLeaf(r3 + vec2f(0.0, 0.14), 0.76 + 0.22 * h.y, 0.21 + 0.05 * h2.y);
        let d = min(d1, min(d2, d3));
        let leafMask = 1.0 - smoothstep(-soft, soft, d);
        occ = max(occ, leafMask);
        let edgeGlow = exp(-pow(d / max(soft * 1.35, 0.03), 2.0)) * (1.0 - leafMask * 0.55);
        rim = max(rim, edgeGlow);
      }
    }
  }
  return vec2f(occ, rim);
}`,aa=`fn pj_komorebi(uv: vec2f, t: f32, seed: f32, aspect: f32) -> vec3f {
  let p = (uv - 0.5) * vec2f(aspect, 1.0);
  let windPh1 = pj_phase(t, 22.0, seed);
  let windPh2 = pj_phase(t, 36.0, seed * 2.1);
  let gust = sin(windPh1 + p.x * 2.2 - p.y * 1.5) * 0.58
           + sin(windPh2 - p.x * 1.6 + p.y * 2.4) * 0.42;
  let swayOffset = vec2f(gust * 0.024, gust * 0.013);
  let beamDrift = vec2f(sin(windPh2) * 0.34, cos(windPh1) * 0.26);
  let beamField = pj_fbm2(p * 2.8 + beamDrift + seed * 7.3);
  let sunBeams = smoothstep(0.45, 0.81, beamField);
  let farCanopy  = pj_canopyLayer(p + swayOffset * 0.60 + vec2f(0.37, -0.21), 2.6, gust, seed + 0.17, 0.13);
  let nearCanopy = pj_canopyLayer(p + swayOffset * 1.15, 3.8, gust * 1.25, seed + 0.63, 0.055);
  let openFar  = 1.0 - farCanopy.x * 0.88;
  let openNear = 1.0 - nearCanopy.x * 0.96;
  let dapple = sunBeams * openFar * openNear;
  let dappleCore = pow(saturate(dapple), 1.35);
  let dappleHot  = pow(saturate(dapple), 2.4);
  let nearBacklit = nearCanopy.y * openFar * sunBeams;
  let farBacklit  = farCanopy.y * (1.0 - nearCanopy.x * 0.65) * sunBeams * 0.40;
  let leafRim = nearBacklit * 0.92 + farBacklit;
  let breath = pj_breath(t, 15.0, seed);
  var col = vec3f(0.0);
  col += pj_GOLD * dappleCore * 1.15;
  col += pj_IVORY * dappleHot * 1.35;
  col += mix(pj_LEAF, pj_SAGE, 0.38) * leafRim * 0.78;
  col += pj_AMBER * smoothstep(0.04, 0.36, dapple) * (1.0 - dappleCore) * 0.36;
  col *= breath;
  return min(max(col, vec3f(0.0)), vec3f(2.5));
}`,sa=`fn pj_archVine(
  p: vec2f,
  xBase: f32,
  archPull: f32,
  amp: f32,
  freq: f32,
  phase: f32,
  sway: f32,
  bloomPhase: f32,
  seed: f32
) -> vec4f {
  let yNorm = saturate(p.y + 0.5);
  let archCurve = archPull * yNorm * yNorm;
  let wave = sin(p.y * freq + phase) * amp + sin(p.y * freq * 0.52 - phase * 0.7) * amp * 0.35;
  let stemX = xBase + archCurve + wave + sway * yNorm * 0.025;
  let dArch = 2.0 * archPull * yNorm;
  let dWave = cos(p.y * freq + phase) * amp * freq
            + cos(p.y * freq * 0.52 - phase * 0.7) * amp * 0.35 * freq * 0.52;
  let dStem = abs(p.x - stemX) / sqrt(1.0 + (dArch + dWave) * (dArch + dWave));
  let stemW = mix(0.0088, 0.0042, yNorm);
  let mainStem = smoothstep(stemW * 2.0, stemW * 0.32, dStem);
  let accentRib = smoothstep(0.0056, 0.0014, abs(dStem - 0.015)) * 0.38 * (1.0 - 0.30 * yNorm);
  let sapWave = pow(0.5 + 0.5 * sin(yNorm * 7.5 - bloomPhase), 3.6);
  let vitality = 0.42 + 0.58 * (0.5 + 0.5 * sin(yNorm * 3.8 - bloomPhase * 0.5));
  let nodeSpacing = 0.22;
  let kBase = floor((p.y + 0.44) / nodeSpacing);
  var leafOut = 0.0;
  var tendrilOut = 0.0;
  var budOut = 0.0;
  for (var n = 0; n <= 1; n++) {
    let k = kBase + f32(n);
    let nodeY = k * nodeSpacing - 0.44;
    let ny = nodeY + 0.5;
    if (ny > 0.06 && ny < 0.95) {
      let nArch = archPull * ny * ny;
      let nWave = sin(nodeY * freq + phase) * amp + sin(nodeY * freq * 0.52 - phase * 0.7) * amp * 0.35;
      let nodePos = vec2f(xBase + nArch + nWave + sway * ny * 0.025, nodeY);
      let side = select(-1.0, 1.0, fract(k * 0.5 + seed * 0.25) > 0.25);
      let nodeBloom = 0.62 + 0.38 * (0.5 + 0.5 * sin(bloomPhase * 0.6 - ny * 4.5 + k));
      let rel = p - nodePos;
      let leafAng = side * (-0.72 - 0.16 * (1.0 - nodeBloom)) + sway * 0.05;
      let lp = pj_rot(leafAng) * rel;
      let leafLen = 0.145 * nodeBloom;
      let leafWid = 0.026 * nodeBloom;
      let lpCurved = vec2f(lp.x - lp.y * lp.y * side * 1.9, lp.y);
      let dl = pj_sdLeaf(lpCurved, leafLen, leafWid);
      let leafOutline = smoothstep(0.0085, 0.001, abs(dl)) * 0.72;
      let leafFill = smoothstep(0.004, -0.007, dl) * 0.48;
      let leafVein = smoothstep(0.0045, 0.001, abs(lpCurved.x))
                   * smoothstep(0.0, leafLen * 0.88, lpCurved.y)
                   * smoothstep(leafLen, leafLen * 0.55, lpCurved.y) * 0.75;
      leafOut = max(leafOut, (leafFill + leafOutline * 0.65) * nodeBloom);
      tendrilOut = max(tendrilOut, leafVein * nodeBloom * 0.55);
      let petioleEnd = nodePos + vec2f(-side * 0.044 * nodeBloom, 0.030 * nodeBloom);
      let pa = p - nodePos;
      let ba = petioleEnd - nodePos;
      let hSeg = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
      let dPet = length(pa - ba * hSeg);
      let petLine = smoothstep(0.0068, 0.0015, dPet);
      let curlCenter = petioleEnd + vec2f(-side * 0.014 * nodeBloom, 0.018 * nodeBloom);
      let cp = p - curlCenter;
      let cr = length(cp);
      let cang = atan2(cp.y, -side * cp.x);
      let targetR = (0.007 + 0.0062 * (cang + pj_PI)) * nodeBloom;
      let curlArc = smoothstep(0.0065, 0.0014, abs(cr - targetR))
                  * smoothstep(0.056 * nodeBloom, 0.009, cr);
      tendrilOut = max(tendrilOut, max(petLine * 0.85, curlArc * 0.85) * nodeBloom);
      let budR = 0.013 * nodeBloom;
      let budCore = exp(-dot(cp, cp) / max(budR * budR * 0.85, 1e-5));
      budOut = max(budOut, budCore * (0.55 + 0.45 * nodeBloom));
    }
  }
  let gold = (mainStem + accentRib + tendrilOut) * vitality;
  let sap  = sapWave * (mainStem + tendrilOut * 0.5);
  return vec4f(gold, leafOut * vitality, budOut, sap);
}`,oa=`fn pj_artNouveauVines(uv: vec2f, t: f32, seed: f32, aspect: f32) -> vec3f {
  let p = vec2f((uv.x - 0.5) * aspect, 0.5 - uv.y);
  let bloomPh = pj_phase(t, 28.0, seed);
  let sway = sin(pj_phase(t, 18.0, seed)) * 0.65 + sin(pj_phase(t, 31.0, seed * 1.9)) * 0.35;
  let breath = pj_breath(t, 13.0, seed);
  let vL = pj_archVine(p, -0.34 * aspect,  0.11 * aspect, 0.048, 6.0, seed * pj_TAU + 0.4, sway, bloomPh, seed + 0.13);
  let vC = pj_archVine(p,  0.00,           0.00,          0.058, 5.2, seed * pj_TAU + 2.3, sway * 0.8, bloomPh + 2.1, seed + 0.47);
  let vR = pj_archVine(p,  0.34 * aspect, -0.11 * aspect, 0.048, 6.2, seed * pj_TAU + 4.1, -sway * 0.9, bloomPh + 4.2, seed + 0.81);
  let archP = vec2f(p.x / max(0.30 * aspect, 0.1), (p.y - 0.24) / 0.18);
  let archR = length(archP);
  let crownArch = smoothstep(0.055, 0.012, abs(archR - 1.0)) * smoothstep(-0.05, 0.22, archP.y) * 0.62;
  let stem = max(max(vL.x, vC.x), max(vR.x, crownArch));
  let leaf = max(vL.y, max(vC.y, vR.y));
  let bud  = max(vL.z, max(vC.z, vR.z));
  let sap  = max(vL.w, max(vC.w, vR.w));
  var col = vec3f(0.0);
  col += pj_GOLD * stem * 0.98;
  col += pj_IVORY * sap * 1.15;
  col += mix(pj_LEAF, pj_SAGE, 0.52) * leaf * 0.82;
  col += mix(pj_CORAL, pj_IVORY, 0.40) * bud * 1.38;
  col *= breath;
  return min(max(col, vec3f(0.0)), vec3f(2.6));
}`,ra=`fn pj_stainedVenation(uv: vec2f, t: f32, seed: f32, aspect: f32) -> vec3f {
  let centered = (uv - 0.5) * vec2f(aspect, 1.0);
  let orient = (seed - 0.5) * 1.1;
  let p = pj_rot(orient) * centered;
  let midribCurve = sin(p.y * 2.5 + seed * 3.0) * 0.065;
  let dxMid = p.x - midribCurve;
  let fanWarp = vec2f(dxMid * 1.30, p.y * 0.92 - abs(dxMid) * 0.45);
  let organicShift = vec2f(
    pj_noise2(fanWarp * 2.5 + vec2f(3.1, 1.7)) - 0.5,
    pj_noise2(fanWarp * 2.5 + vec2f(8.9, 5.2)) - 0.5
  ) * 0.14;
  let driftPh = pj_phase(t, 48.0, seed);
  let vor = pj_voronoi3((fanWarp + organicShift) * 5.0, driftPh, 0.28);
  let edgeDist = vor.x;
  let juncDist = vor.y;
  let cellH1 = vor.z;
  let cellH2 = vor.w;
  let primaryVein = smoothstep(0.082, 0.016, edgeDist);
  let veinHalo    = smoothstep(0.16, 0.02, edgeDist) * 0.18;
  let nodePearl   = smoothstep(0.13, 0.02, juncDist);
  let midTaper = mix(0.012, 0.005, saturate(0.5 - p.y));
  let midrib = smoothstep(midTaper * 1.7, midTaper * 0.35, abs(dxMid)) * 0.95;
  let wavePh = pj_phase(t, 30.0, seed * 1.9);
  let sweep = sin(p.y * 3.4 - p.x * 2.0 - wavePh + cellH1 * 4.2);
  let paneActive = smoothstep(0.36, 0.88, sweep);
  let paneBevel = smoothstep(0.04, 0.24, edgeDist);
  let subVein = 0.72 + 0.28 * smoothstep(0.35, 0.75, pj_noise2(fanWarp * 14.0 + cellH2 * 7.0));
  var paneTint = pj_GOLD;
  if (cellH2 < 0.34) {
    paneTint = pj_TEAL;
  } else if (cellH2 < 0.66) {
    paneTint = mix(pj_LEAF, pj_SAGE, cellH1);
  } else if (cellH2 > 0.86) {
    paneTint = mix(pj_GOLD, pj_CORAL, 0.45);
  }
  let veinLight = 0.22 + 0.78 * smoothstep(-0.35, 0.72, sweep);
  let breath = pj_breath(t, 14.0, seed);
  var col = vec3f(0.0);
  col += paneTint * paneActive * paneBevel * subVein * 0.56;
  col += mix(pj_AMBER, pj_GOLD, 0.72) * (primaryVein + veinHalo + midrib) * veinLight * 0.96;
  col += pj_IVORY * (nodePearl * 0.82 + midrib * 0.42) * veinLight;
  col *= breath;
  return min(max(col, vec3f(0.0)), vec3f(2.5));
}`,ia=`fn pj_sunflowerPhyllotaxis(uv: vec2f, t: f32, seed: f32, aspect: f32) -> vec3f {
  let p = (uv - 0.5) * vec2f(aspect, 1.0);
  let rRaw = length(p);
  let breathWave = sin(pj_phase(t, 14.0, seed * 1.7));
  let r = rRaw * (1.0 - 0.028 * breathWave);
  let ang = atan2(p.y, p.x);
  let rot = pj_phase(t, 64.0, seed);
  let theta = ang + rot;
  let twist = 4.65 * pow(max(r, 0.001), 0.74);
  let u1 = 13.0 * theta / pj_TAU + twist;
  let u2 = 21.0 * theta / pj_TAU - twist;
  let f1 = fract(u1) - 0.5;
  let f2 = fract(u2) - 0.5;
  let seedDist = length(vec2f(f1 * 1.08, f2 * 0.96));
  let seedSize = mix(0.26, 0.34, smoothstep(0.06, 0.38, r));
  let seedPetal = smoothstep(seedSize + 0.08, seedSize - 0.08, seedDist);
  let seedCore  = smoothstep(seedSize * 0.58, 0.02, seedDist);
  let line1 = smoothstep(0.09, 0.018, abs(f1));
  let line2 = smoothstep(0.09, 0.018, abs(f2));
  let waveOut  = 0.5 + 0.5 * sin(r * 19.0 - pj_phase(t, 16.0, seed));
  let waveSpin = 0.5 + 0.5 * sin(theta * 3.0 + r * 10.0 - pj_phase(t, 28.0, seed * 2.3));
  let activeFloret = 0.25 + 0.75 * pow(waveOut, 1.7) * (0.50 + 0.50 * waveSpin);
  let innerCut = smoothstep(0.048, 0.105, r);
  let outerCut = 1.0 - smoothstep(0.33, 0.39, r);
  let ringMask = innerCut * outerCut;
  let heartGlow = exp(-r * r * 260.0);
  let stamenRing = exp(-pow((r - 0.062) / 0.018, 2.0)) * (0.55 + 0.45 * cos(theta * 13.0));
  let petalPhase = fract(13.0 * theta / pj_TAU + 0.5) - 0.5;
  let petalArch = 0.375 + 0.075 * pow(max(1.0 - abs(petalPhase) * 2.15, 0.0), 1.35);
  let dPetalEdge = abs(r - petalArch);
  let petalLine = smoothstep(0.012, 0.0025, dPetalEdge) * smoothstep(0.34, 0.38, r);
  let petalFill = smoothstep(petalArch + 0.006, petalArch - 0.018, r) * smoothstep(0.355, 0.395, r) * 0.42;
  let petalVein = smoothstep(0.06, 0.01, abs(petalPhase)) * smoothstep(0.35, 0.43, r) * smoothstep(petalArch + 0.005, petalArch - 0.01, r) * 0.55;
  let floretTint = mix(mix(pj_CORAL, pj_GOLD, smoothstep(0.07, 0.20, r)), pj_AMBER, smoothstep(0.28, 0.38, r));
  var col = vec3f(0.0);
  col += floretTint * seedPetal * activeFloret * ringMask * 0.98;
  col += pj_IVORY * seedCore * pow(waveOut, 2.2) * ringMask * 1.18;
  col += pj_AMBER * (line1 * 0.24 + line2 * 0.20) * (0.35 + 0.65 * waveSpin) * ringMask;
  col += mix(pj_GOLD, pj_IVORY, 0.55) * (heartGlow * 1.25 + stamenRing * 0.78);
  col += mix(pj_TEAL, pj_SAGE, 0.45) * (petalFill + petalLine * 0.95) * (0.55 + 0.45 * waveSpin);
  col += pj_GOLD * petalVein * 0.75;
  return min(max(col * pj_breath(t, 14.0, seed), vec3f(0.0)), vec3f(2.6));
}`,la=`fn pj_fernFrond(
  p: vec2f,
  origin: vec2f,
  angle: f32,
  len: f32,
  bend: f32,
  unfurl: f32,
  sway: f32
) -> vec3f {
  let rel = p - origin;
  let q = pj_rot(-(angle + sway)) * rel;
  let s = q.y / len;
  if (s < -0.05 || s > unfurl + 0.16) {
    return vec3f(0.0);
  }
  let spineX = bend * s * s * len;
  let d = q.x - spineX;
  let ad = abs(d);
  let sNorm = clamp(s / max(unfurl, 0.2), 0.0, 1.0);
  let envW = len * 0.25 * sin(pow(sNorm, 0.70) * pj_PI) * (1.0 - 0.15 * sNorm);
  let stemMask = smoothstep(-0.02, 0.03, s) * (1.0 - smoothstep(unfurl - 0.015, unfurl + 0.015, s));
  let stemW = mix(0.0085, 0.0032, sNorm);
  let rachis = smoothstep(stemW * 1.8, stemW * 0.35, ad) * stemMask;
  let pairCount = 12.5;
  let adN = ad / max(len, 0.1);
  let sweepCoord = s * pairCount - adN * 12.0 - adN * adN * 14.0;
  let fPinna = fract(sweepCoord) - 0.5;
  let alongPinna = saturate(ad / max(envW, 0.004));
  let pinnaHalfH = mix(0.31, 0.05, alongPinna * alongPinna);
  let pinnaZone = smoothstep(0.05, 0.14, s) * (1.0 - smoothstep(unfurl - 0.075, unfurl - 0.008, s));
  let inWidth = 1.0 - smoothstep(envW * 0.86, envW * 1.04, ad);
  let pinnaBlade = (1.0 - smoothstep(pinnaHalfH - 0.11, pinnaHalfH + 0.09, abs(fPinna))) * inWidth * pinnaZone;
  let pinnaVein = (1.0 - smoothstep(0.035, 0.11, abs(fPinna))) * inWidth * pinnaZone * (1.0 - alongPinna * 0.65);
  let tipPos = vec2f(bend * unfurl * unfurl * len, unfurl * len);
  let tipSlope = 2.0 * bend * unfurl;
  let tipTan = normalize(vec2f(tipSlope, 1.0));
  let curlSide = select(-1.0, 1.0, bend >= 0.0);
  let tipNorm = vec2f(tipTan.y, -tipTan.x) * curlSide;
  let curlRadBase = 0.027 * len;
  let curlCenter = tipPos + tipNorm * curlRadBase;
  let cp = q - curlCenter;
  let cpLocal = vec2f(dot(cp, -tipNorm), dot(cp, tipTan));
  let cr = length(cpLocal);
  let cang = atan2(cpLocal.y, cpLocal.x);
  let spiralR = (0.011 + 0.0052 * (cang + pj_PI)) * len;
  let crozier = smoothstep(0.0095, 0.0022, abs(cr - spiralR)) * smoothstep(0.055 * len, 0.008 * len, cr);
  let crozierHeart = exp(-cr * cr / max(0.00038 * len * len, 1e-5)) * 0.90;
  let dewRim = pinnaBlade * smoothstep(0.56, 0.96, alongPinna) + crozierHeart;
  return vec3f(pinnaBlade, max(rachis, max(pinnaVein * 0.55, crozier * 0.95)), dewRim);
}`,ca=`fn pj_unfurlingFerns(uv: vec2f, t: f32, seed: f32, aspect: f32) -> vec3f {
  let p = vec2f((uv.x - 0.5) * aspect, 0.5 - uv.y);
  let swayPh1 = pj_phase(t, 17.0, seed);
  let swayPh2 = pj_phase(t, 26.0, seed * 2.3);
  let unfurlPh = pj_phase(t, 38.0, seed * 1.4);
  let unfurlA = 0.88 + 0.10 * sin(unfurlPh);
  let unfurlB = 0.86 + 0.11 * sin(unfurlPh - 1.1);
  let unfurlC = 0.83 + 0.12 * sin(unfurlPh + 1.4);
  let sA = 0.048 * sin(swayPh1);
  let sB = 0.056 * sin(swayPh2 + 1.2);
  let sC = 0.044 * sin(swayPh1 * 0.5 + swayPh2 * 0.5 + 2.4);
  let f1 = pj_fernFrond(p, vec2f(-0.44 * aspect, -0.54), -0.24, 1.02,  0.24, unfurlA, sA);
  let f2 = pj_fernFrond(p, vec2f( 0.44 * aspect, -0.54),  0.24, 1.00, -0.23, unfurlB, -sB);
  let f3 = pj_fernFrond(p, vec2f(-0.15 * aspect, -0.56), -0.07, 0.90,  0.16, unfurlC, sC);
  let f4 = pj_fernFrond(p, vec2f( 0.17 * aspect, -0.56),  0.09, 0.82, -0.17, unfurlA, -sA * 0.85);
  let blade = max(max(f1.x, f2.x), max(f3.x, f4.x));
  let vein  = max(max(f1.y, f2.y), max(f3.y, f4.y));
  let rim   = max(max(f1.z, f2.z), max(f3.z, f4.z));
  let spDrift = vec2f(sin(swayPh2) * 0.15, -fract(t / 48.0 + seed) * 16.0);
  let spQ = p * 5.5 + spDrift;
  let spCell = pj_wrapCell(floor(spQ), 16.0);
  let spH = pj_hash22(spCell + seed * 17.3);
  var spore = 0.0;
  if (spH.x > 0.72) {
    let spD = length(fract(spQ) - (0.25 + 0.5 * spH));
    spore = exp(-spD * spD * 85.0) * smoothstep(-0.2, 0.25, p.y)
          * (0.4 + 0.6 * sin(pj_phase(t, 10.0, spH.y)));
  }
  let sunWash = 0.62 + 0.38 * smoothstep(-0.38, 0.42, p.y + p.x * 0.25);
  let breath = pj_breath(t, 13.0, seed);
  var col = vec3f(0.0);
  col += mix(pj_LEAF, pj_SAGE, 0.40 + 0.25 * sunWash) * blade * 0.82;
  col += mix(pj_GOLD, pj_IVORY, 0.48) * vein * 1.12;
  col += pj_IVORY * (rim * 0.82 + spore * 0.75);
  col += pj_GOLD * spore * 0.55;
  col *= sunWash * breath;
  return min(max(col, vec3f(0.0)), vec3f(2.5));
}`,fa=`fn pj_mycelialPulse(uv: vec2f, t: f32, seed: f32, aspect: f32) -> vec3f {
  let p = (uv - 0.5) * vec2f(aspect, 1.0);
  let driftPh = pj_phase(t, 50.0, seed);
  let pulsePh = pj_phase(t, 16.0, seed * 1.9);
  let colonyPh = pj_phase(t, 56.0, seed * 3.1);
  let warpDrift = vec2f(sin(driftPh) * 0.34, cos(driftPh) * 0.34);
  let w1 = pj_noise2(p * 3.3 + warpDrift + seed * 5.0) - 0.5;
  let w2 = pj_noise2(p * 3.3 - warpDrift + vec2f(11.3, 6.7) + seed * 5.0) - 0.5;
  let q = p * 4.5 + vec2f(w1, w2) * 0.88;
  let vor = pj_voronoi3(q, driftPh, 0.30);
  let edgeDist = vor.x;
  let juncDist = vor.y;
  let colShift = vec2f(cos(colonyPh) * 0.45, sin(colonyPh) * 0.45);
  let colonyField = pj_fbm2(p * 1.85 + colShift + vec2f(4.2, -3.1) + seed * 9.0);
  let colonyMask = smoothstep(0.24, 0.62, colonyField);
  let filament = smoothstep(0.064, 0.012, edgeDist);
  let softAura = smoothstep(0.18, 0.020, edgeDist) * 0.22;
  let junction = smoothstep(0.135, 0.016, juncDist);
  let juncBloom = exp(-juncDist * juncDist * 42.0) * 0.34;
  let radialFlow = length(p - vec2f(sin(colonyPh) * 0.16, cos(colonyPh) * 0.14));
  let pulseWave = pow(0.5 + 0.5 * sin(radialFlow * 10.5 - pulsePh + w1 * 4.2), 3.6);
  let pulseGlow = filament * pulseWave;
  let nodeFlash = junction * (0.35 + 0.65 * pulseWave);
  let breath = pj_breath(t, 12.0, seed);
  var col = vec3f(0.0);
  col += mix(pj_TEAL, pj_AMBER, 0.42 + 0.32 * w2) * (filament * 0.64 + softAura);
  col += pj_GOLD * pulseGlow * 1.05;
  col += pj_IVORY * (pulseGlow * 0.62 + nodeFlash * 1.05);
  col += pj_TEAL * (junction * 0.45 + juncBloom * (0.4 + 0.6 * pulseWave));
  col *= colonyMask * breath;
  return min(max(col, vec3f(0.0)), vec3f(2.6));
}`,pa=`fn pj_seedTuftLayer(p: vec2f, scale: f32, t: f32, seed: f32) -> vec3f {
  let tile = 16.0;
  let ph = pj_phase(t, 38.0, seed);
  let drift = vec2f(-fract(t / 118.0 + seed) * tile, -fract(t / 172.0 + seed * 0.7) * tile);
  let q = p * scale + drift;
  let cell = floor(q);
  let f = fract(q);
  var col = vec3f(0.0);
  for (var j = -1; j <= 1; j++) {
    for (var i = -1; i <= 1; i++) {
      let g = vec2f(f32(i), f32(j));
      let id = pj_wrapCell(cell + g, tile);
      let h = pj_hash22(id + seed * 13.7);
      if (h.x > 0.34) {
        let h2 = pj_hash22(id * 2.1 + vec2f(7.1, 3.4));
        let bob = vec2f(sin(ph + h.y * pj_TAU) * 0.14, cos(ph * 1.5 + h.x * pj_TAU) * 0.12);
        let center = g + 0.22 + 0.56 * h2 + bob;
        let tilt = 0.38 * sin(ph + h2.x * pj_TAU);
        let rel = pj_rot(tilt) * (f - center);
        let seedPt = rel - vec2f(0.0, 0.14);
        let kernel = exp(-dot(seedPt, seedPt) * 320.0);
        let stalk = smoothstep(0.014, 0.0025, abs(rel.x))
                  * smoothstep(0.14, 0.10, rel.y)
                  * smoothstep(-0.02, 0.015, rel.y);
        let crownPt = rel - vec2f(0.0, -0.025);
        let cr = length(crownPt);
        let cang = atan2(-crownPt.y, crownPt.x);
        let inFan = smoothstep(0.08, 0.48, cang) * (1.0 - smoothstep(2.66, 3.06, cang));
        let filaments = 0.46 + 0.54 * pow(0.5 + 0.5 * cos((cang - pj_PI * 0.5) * 14.0), 1.5);
        let crownRad = smoothstep(0.22, 0.055, cr) * smoothstep(0.008, 0.036, cr);
        let pappus = inFan * filaments * crownRad * 0.96;
        let softHalo = exp(-dot(crownPt, crownPt) * 20.0) * 0.30;
        let twinkle = 0.58 + 0.42 * sin(pj_phase(t, 12.0 + h2.y * 8.0, h.y));
        col += (pj_IVORY * (kernel * 1.55 + stalk * 0.65 + pappus * 0.92) + pj_GOLD * softHalo) * twinkle;
      }
    }
  }
  return col;
}`,da=`fn pj_moteLayer(p: vec2f, scale: f32, periodX: f32, periodY: f32, t: f32, seed: f32, sharpness: f32) -> vec3f {
  let tile = 24.0;
  let drift = vec2f(-fract(t / periodX + seed) * tile, -fract(t / periodY + seed * 1.3) * tile);
  let q = p * scale + drift;
  let cell = floor(q);
  let f = fract(q);
  let ph = pj_phase(t, 20.0, seed);
  var col = vec3f(0.0);
  for (var j = -1; j <= 1; j++) {
    for (var i = -1; i <= 1; i++) {
      let g = vec2f(f32(i), f32(j));
      let id = pj_wrapCell(cell + g, tile);
      let h = pj_hash22(id + seed * 31.1);
      if (h.x > 0.42) {
        let sway = vec2f(sin(ph + h.y * pj_TAU) * 0.16, cos(ph + h.x * pj_TAU) * 0.14);
        let center = g + 0.18 + 0.64 * h + sway;
        let d = length(f - center);
        let radius = mix(0.065, 0.145, h.y);
        let disc = 1.0 - smoothstep(radius * sharpness, radius, d);
        let core = exp(-d * d / max(radius * radius * 0.18, 1e-4));
        let pulse = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(pj_phase(t, 10.0 + h.x * 7.0, h.y)), 1.4);
        var tint = pj_GOLD;
        if (h.y > 0.76) {
          tint = pj_TEAL;
        } else if (h.y > 0.58) {
          tint = pj_SAGE;
        }
        col += (tint * disc * 0.64 + pj_IVORY * core * 0.85) * pulse;
      }
    }
  }
  return col;
}`,ma=`fn pj_pollenDrift(uv: vec2f, t: f32, seed: f32, aspect: f32) -> vec3f {
  let p = (uv - 0.5) * vec2f(aspect, 1.0);
  let breezePh = pj_phase(t, 36.0, seed);
  let wave1 = p.y * 3.4 + sin(p.x * 2.5 - breezePh) * 0.58 + sin(p.x * 1.2 + breezePh * 0.5) * 0.35;
  let wave2 = p.y * 2.4 - 0.5 + cos(p.x * 2.0 - breezePh * 0.7 + 1.1) * 0.45;
  let rib1 = pow(0.5 + 0.5 * sin(wave1 * 2.3), 7.5) * 0.18;
  let rib2 = pow(0.5 + 0.5 * sin(wave2 * 2.1), 8.5) * 0.14;
  let ribMask = 0.45 + 0.55 * pj_noise2(p * 2.0 + vec2f(sin(breezePh), cos(breezePh)) * 0.55);
  let tuftsNear = pj_seedTuftLayer(p, 2.05, t, seed);
  let tuftsFar  = pj_seedTuftLayer(p + vec2f(0.42, -0.28), 3.25, t * 0.72, seed + 0.53) * 0.45;
  let nearMotes = pj_moteLayer(p, 4.4, 150.0, 230.0, t, seed + 0.21, 0.28);
  let farMotes  = pj_moteLayer(p + vec2f(0.35, 0.22), 7.0, 250.0, 360.0, t, seed + 0.63, 0.12) * 0.58;
  var col = (pj_GOLD * rib1 + pj_TEAL * rib2) * ribMask;
  col += tuftsNear + tuftsFar + nearMotes + farMotes;
  col *= pj_breath(t, 16.0, seed);
  return min(max(col, vec3f(0.0)), vec3f(2.5));
}`,ua=`fn projectionProgram(program: u32, uv: vec2f, t: f32, seed: f32, aspect: f32) -> vec3f {
  switch (program % PROGRAM_COUNT) {
    case 0u: { return pj_lagoonCaustics(uv, t, seed, aspect); }
    case 1u: { return pj_komorebi(uv, t, seed, aspect); }
    case 2u: { return pj_artNouveauVines(uv, t, seed, aspect); }
    case 3u: { return pj_stainedVenation(uv, t, seed, aspect); }
    case 4u: { return pj_sunflowerPhyllotaxis(uv, t, seed, aspect); }
    case 5u: { return pj_unfurlingFerns(uv, t, seed, aspect); }
    case 6u: { return pj_mycelialPulse(uv, t, seed, aspect); }
    case 7u: { return pj_pollenDrift(uv, t, seed, aspect); }
    default: { return pj_lagoonCaustics(uv, t, seed, aspect); }
  }
}`,va=`@compute @workgroup_size(8, 8, 1)
fn paint(@builtin(global_invocation_id) id: vec3u) {
  let size = textureDimensions(paintOut);
  let i = id.z;
  if (id.x >= size.x || id.y >= size.y || i >= projectorCount()) { return; }
  let P = projectors[i];
  if (P.power <= 0.0 || P.clock.y < 0.5) { return; }
  let uv = (vec2f(id.xy) + 0.5) / vec2f(size);
  let t = P.clock.x;
  let seed = P.paint.w;
  let aspect = select(1.0, P.mapU.w, u32(P.map.x + 0.5) == 2u);
  let k = P.paint.z;
  let programs = select(1u, 2u, k > 0.0);
  var c = vec3f(0.0);
  for (var j = 0u; j < programs; j++) {
    let program = u32(select(P.paint.x, P.paint.y, j == 1u) + 0.5) % PROGRAM_COUNT;
    let pc = projectionProgram(program, uv, t, seed, aspect);
    c = select(pc, mix(c, pc, smoothstep(0.0, 1.0, k)), j == 1u);
  }
  textureStore(paintOut, id.xy, i, vec4f(max(c, vec3f(0.0)), 1.0));
}`,ha=R({id:"packages/core/src/rooms/projection/content.wgsl",label:"content",code:re+`
@group(3) @binding(0) var<storage, read> projectors: array<Projector>;
const PROJ_MAX = 16u;
fn projectorCount() -> u32 { return min(arrayLength(&projectors), PROJ_MAX); }
const PROGRAM_COUNT: u32 = 8u;
const pj_PI: f32 = 3.14159265;
const pj_TAU: f32 = 6.28318530;
const pj_IVORY: vec3f = vec3f(1.00, 0.90, 0.68);
const pj_GOLD: vec3f  = vec3f(0.96, 0.56, 0.14);
const pj_AMBER: vec3f = vec3f(0.82, 0.34, 0.06);
const pj_LEAF: vec3f  = vec3f(0.16, 0.58, 0.17);
const pj_SAGE: vec3f  = vec3f(0.32, 0.56, 0.23);
const pj_TEAL: vec3f  = vec3f(0.07, 0.54, 0.47);
const pj_CORAL: vec3f = vec3f(0.90, 0.27, 0.18);
fn pj_phase(t: f32, period: f32, offset: f32) -> f32 {
  return fract(t / period + offset) * pj_TAU;
}
fn pj_breath(t: f32, period: f32, seed: f32) -> f32 {
  return 0.87 + 0.13 * sin(pj_phase(t, period, seed));
}
fn pj_rot(a: f32) -> mat2x2f {
  let c = cos(a);
  let s = sin(a);
  return mat2x2f(c, -s, s, c);
}
fn pj_wrapCell(id: vec2f, tile: f32) -> vec2f {
  return id - floor(id / tile) * tile;
}
`+Ut+`
`+Jt+`
`+Kt+`
`+Xt+`
`+Zt+`
`+Qt+`
`+ea+`
`+na+`
`+ta+`
`+aa+`
`+sa+`
`+oa+`
`+ra+`
`+ia+`
`+la+`
`+ca+`
`+fa+`
`+pa+`
`+da+`
`+ma+`
`+ua+`
@group(2) @binding(0) var paintOut: texture_storage_2d_array<rgba16float, write>;
`+va,files:["packages/core/src/rooms/projection/content.wgsl","packages/core/src/rooms/projection/light.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","packages/core/src/rooms/projection/programs.wgsl"],runs:[1,1,21,17,1,38,18,1,42,19,1,45,20,3,15,21,3,18,23,3,22,30,3,31,33,3,35,36,3,39,41,3,45,44,3,49,49,3,55,54,3,61,57,3,65,64,3,73,70,3,85,102,3,119,104,3,122,112,3,134,113,3,136,117,3,141,118,3,143,133,3,159,135,3,162,138,3,166,141,3,170,142,3,173,146,3,179,149,3,183,152,3,187,154,3,190,156,3,196,157,3,198,162,3,204,167,3,210,172,3,216,173,3,218,175,3,221,177,3,224,179,3,227,182,3,231,189,3,239,193,3,245,196,3,250,199,3,255,201,3,259,204,3,263,206,3,267,210,3,272,214,3,277,216,3,280,218,3,287,229,3,299,230,3,302,237,3,311,239,3,314,240,3,317,241,3,319,242,3,322,247,3,328,256,3,338,258,3,342,271,3,357,272,3,359,277,3,365,285,3,375,290,3,381,294,3,386,295,3,388,296,3,390,299,3,395,302,3,400,305,3,404,309,3,409,315,3,416,317,3,421,321,3,427,328,3,435,334,3,443,337,3,448,339,3,452,343,3,457,344,3,460,352,3,469,354,3,472,359,3,478,361,3,484,367,3,492,369,3,496,372,3,500,374,3,504,378,3,510,380,3,514,383,3,519,386,3,524,388,3,528,394,3,536,395,3,538,402,3,546,404,3,552,413,3,562,419,3,570,422,3,575,424,3,579,427,3,584,437,3,596,441,3,601,445,3,606,451,3,613,454,3,617,455,3,619,456,3,621,459,3,625,462,3,629,465,3,634,469,3,639,472,3,644,482,3,655,484,3,658,490,3,665,492,3,671,497,3,678,501,3,683,504,3,688,507,3,693,511,3,699,515,3,704,516,3,706,517,3,708,518,3,710,522,3,715,524,3,720,531,3,728,543,3,742,545,3,746,548,3,751,556,3,760,563,3,768,570,3,776,584,3,791,596,3,804,599,3,809,604,3,815,608,3,820,611,3,824,613,3,834,626,0,7,627,0,9,638,0,21],reflect:{structs:{Frame:E,Projector:oe},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},projectors:{name:"projectors",group:3,binding:0,kind:"storage",type:"array<Projector,0>",elemStruct:"Projector",access:"read"},paintOut:{name:"paintOut",group:2,binding:0,kind:"storageTexture",type:"texture_storage_2d_array<rgba16float>",access:"write",format:"rgba16float",texture:{dim:"2d-array",sample:"float",multisampled:!1}},projectorImage:{name:"projectorImage",group:3,binding:1,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},projectorDepth:{name:"projectorDepth",group:3,binding:2,kind:"texture",type:"texture_depth_2d_array",texture:{dim:"2d-array",sample:"depth",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"paint",stage:"compute",resources:["paintOut","projectors"],overrides:[],workgroupSize:[8,8,1]}],overrides:{}}}),at={name:"RigView",size:80,align:16,fields:[{name:"keyDir",offset:0,size:12,type:"vec3f"},{name:"density",offset:12,size:4,type:"f32"},{name:"keyColor",offset:16,size:12,type:"vec3f"},{name:"lights",offset:28,size:4,type:"f32"},{name:"ambSky",offset:32,size:12,type:"vec3f"},{name:"time",offset:44,size:4,type:"f32"},{name:"ambGround",offset:48,size:12,type:"vec3f"},{name:"_pad",offset:60,size:4,type:"f32"},{name:"vp",offset:64,size:16,type:"vec4f"}]},st={name:"BodyOut",size:48,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"world",offset:16,size:12,type:"vec3f"},{name:"n",offset:32,size:12,type:"vec3f"},{name:"seam",offset:44,size:4,type:"f32"}]},ot={name:"LightOut",size:48,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"q",offset:16,size:8,type:"vec2f"},{name:"col",offset:32,size:12,type:"vec3f"}]},ga=`struct Frame {
  _p0: mat4x4f,
  _p1: mat4x4f,
  _p2: mat4x4f,
  _p3: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f, time: f32,
  _p9: vec3f, _p10: f32,
  camRight: vec3f, _p12: f32,
  camUp: vec3f, _p14: u32,
  res: vec2f, _p16: vec2f,
  _p17: vec2f, fovY: f32, _p19: f32,
  _p20: vec4f,
  _p21: vec4f,
  viewProjRel: mat4x4f,
  _p23: mat4x4f,
  _p24: mat4x4f,
  camLo: vec3f,
}`,ya=`struct RigView {
  keyDir: vec3f,
  _p1: f32,
  keyColor: vec3f,
  lights: f32,
  ambSky: vec3f,
  time: f32,
  ambGround: vec3f,
}`,rt=`struct BodyOut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
  @location(1) n: vec3f,
  @location(2) seam: f32,
}`,it=`fn droneFrame(P: Projector) -> mat3x3f {
  let f = normalize(vec3f(P.axis.x, 0.0, P.axis.z) + vec3f(0.0, 0.0, 1e-4));
  let r = normalize(cross(f, vec3f(0.0, 1.0, 0.0)));
  return mat3x3f(r, vec3f(0.0, 1.0, 0.0), f);
}`,lt=`fn bob(P: Projector, t: f32) -> vec3f {
  let s = P.paint.w * 40.0;
  return vec3f(sin(t * 0.7 + s) * 0.03, sin(t * 1.1 + s * 1.3) * 0.04, cos(t * 0.6 + s * 0.7) * 0.03);
}`,ct=`fn _weft_orig_vsBody(vi: u32, ii: u32) -> BodyOut {
  if (ii >= projectorCount()) { return hidden(); }
  let P = projectors[ii];
  if (P.clock.z < 0.5) { return hidden(); }
  let F = droneFrame(P);
  let centre = P.pos + vec3f(0.0, 0.2, 0.0) + bob(P, RV.time);
  var local: vec3f;
  var nl: vec3f;
  var seam = 0.0;
  let podVerts = SEG * RINGS * 6u;
  if (vi < podVerts) {
    let q = vi / 6u;
    let c = vi % 6u;
    let gx = q % SEG + ((26u >> c) & 1u);
    let gy = q / SEG + ((52u >> c) & 1u);
    let lon = f32(gx) / f32(SEG) * PROJ_TAU;
    let lat = (f32(gy) / f32(RINGS) - 0.5) * 3.14159265;
    let s = vec3f(cos(lat) * cos(lon), sin(lat), cos(lat) * sin(lon));
    local = s * POD;
    nl = normalize(s / POD);
    seam = 1.0 - smoothstep(0.0, 0.12, abs(lat));
  } else {
    let k = vi - podVerts;
    let arm = k / 36u;
    let c = k % 36u;
    let face = c / 6u;
    let corner = c % 6u;
    let a = 0.78539816 + f32(arm) * 1.5707963;
    let dir = vec3f(cos(a), 0.0, sin(a));
    let side = vec3f(-dir.z, 0.0, dir.x);
    let u = f32((26u >> corner) & 1u) * 2.0 - 1.0;
    let v = f32((52u >> corner) & 1u) * 2.0 - 1.0;
    let axisN = face / 2u;
    let sgn = select(-1.0, 1.0, (face & 1u) == 1u);
    var cube: vec3f;
    if (axisN == 0u) { cube = vec3f(sgn, u, v); } else if (axisN == 1u) { cube = vec3f(u, sgn, v); } else { cube = vec3f(u, v, sgn); }
    let half = vec3f(0.36, 0.022, 0.03);
    local = dir * (0.38 + cube.x * half.x) + vec3f(0.0, cube.y * half.y + 0.02, 0.0) + side * cube.z * half.z;
    nl = normalize(dir * select(0.0, cube.x, axisN == 0u) + vec3f(0.0, select(0.0, cube.y, axisN == 1u), 0.0) + side * select(0.0, cube.z, axisN == 2u));
  }
  var o: BodyOut;
  o.world = centre + F * local;
  o.n = F * nl;
  o.seam = seam;
  o.pos = clipAt(o.world);
  return o;
}`,ft=`@fragment fn fsBody(i: BodyOut) -> @location(0) vec4f {
  let n = normalize(i.n);
  let v = normalize(frame.camPos - i.world);
  let l = RV.keyDir;
  let albedo = vec3f(0.045, 0.05, 0.055);
  let amb = mix(RV.ambGround, RV.ambSky, n.y * 0.5 + 0.5);
  var c = albedo * (RV.keyColor * saturate(dot(n, l)) + amb);
  let h = normalize(v + l);
  c += RV.keyColor * pow(saturate(dot(n, h)), 60.0) * 0.4;
  c += amb * pow(1.0 - saturate(dot(n, v)), 4.0) * 0.6;
  c += vec3f(0.2, 0.9, 0.75) * i.seam * RV.lights * 0.6;
  return vec4f(c, 1.0);
}`,pt=`fn _weft_orig_vsLight(vi: u32, ii: u32) -> LightOut {
  if (ii >= projectorCount()) { return noLight(); }
  let P = projectors[ii];
  if (P.clock.z < 0.5) { return noLight(); }
  let F = droneFrame(P);
  let centre = P.pos + vec3f(0.0, 0.2, 0.0) + bob(P, RV.time);
  let which = vi / 6u;
  let corner = vi % 6u;
  var at: vec3f;
  var size: f32;
  var col: vec3f;
  let t = RV.time + P.paint.w * 17.0;
  if (which == 0u) {
    at = P.pos;
    size = 0.2;
    let toEye = normalize(frame.camPos - P.pos);
    let into = pow(saturate(dot(toEye, P.axis)), 8.0);
    let side = smoothstep(-0.2, 0.4, dot(toEye, P.axis));
    col = P.tint * (0.15 * side + 40.0 * into) * min(P.power, 3.0) * 0.6 * RV.lights;
  } else if (which == 1u) {
    at = centre + F * vec3f(-0.44, 0.0, 0.0);
    size = 0.09;
    col = vec3f(0.1, 1.0, 0.75) * 2.5 * RV.lights;
  } else if (which == 2u) {
    at = centre + F * vec3f(0.44, 0.0, 0.0);
    size = 0.09;
    col = vec3f(1.0, 0.55, 0.12) * 2.5 * RV.lights;
  } else {
    at = centre + vec3f(0.0, 0.13, 0.0);
    size = 0.1;
    let ph = fract(t / 2.4);
    col = vec3f(1.0, 0.97, 0.92) * 9.0 * exp(-ph * 60.0) * RV.lights;
  }
  let dist = distance(frame.camPos, at);
  let pix = dist * 2.0 * tan(frame.fovY * 0.5) / max(frame.res.y, 1.0);
  let s = max(size, pix * 2.5);
  col *= (size / s) * (size / s);
  let u = f32((26u >> corner) & 1u) * 2.0 - 1.0;
  let v = f32((52u >> corner) & 1u) * 2.0 - 1.0;
  let p = at + (frame.camRight * u + frame.camUp * v) * s;
  var o: LightOut;
  o.pos = clipAt(p);
  o.q = vec2f(u, v);
  o.col = col;
  return o;
}`,dt=`@fragment fn fsLight(i: LightOut) -> @location(0) vec4f {
  let r2 = dot(i.q, i.q);
  let g = exp(-r2 * 5.0) + 0.25 * exp(-r2 * 1.5);
  return vec4f(i.col * g * smoothstep(1.0, 0.7, r2), 0.0);
}`,mt="@vertex fn vsBody(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> BodyOut { var _wo = _weft_orig_vsBody(vi, ii); _wo.pos = _weft_ibias(_wo.pos, ii); return _wo; }",ut="@vertex fn vsLight(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> LightOut { var _wo = _weft_orig_vsLight(vi, ii); _wo.pos = _weft_ibias(_wo.pos, ii); return _wo; }",an=R({id:"packages/core/src/rooms/projection/drones.wgsl",label:"drones",code:ga+`
@group(0) @binding(0) var<uniform> frame: Frame;
fn fromEye(p: vec3f) -> vec3f { return (p - frame.camPos) - frame.camLo; }
fn clipAt(p: vec3f) -> vec4f { return frame.viewProjRel * vec4f(fromEye(p), 1.0); }
`+re+`
@group(3) @binding(0) var<storage, read> projectors: array<Projector>;
const PROJ_MAX = 16u;
const PROJ_TAU = 6.28318531;
fn projectorCount() -> u32 { return min(arrayLength(&projectors), PROJ_MAX); }
`+ya+`
@group(1) @binding(0) var<uniform> RV: RigView;
const SEG = 12u;
const RINGS = 8u;
const POD = vec3f(0.42, 0.11, 0.42);
`+rt+`
fn hidden() -> BodyOut {
  var o: BodyOut;
  o.pos = vec4f(0.0, 0.0, -1.0, 1.0);
  return o;
}
`+it+`
`+lt+`
`+ct+`
`+ft+`
struct LightOut {
  @builtin(position) pos: vec4f,
  @location(0) q: vec2f,
  @location(1) col: vec3f,
}
fn noLight() -> LightOut {
  var o: LightOut;
  o.pos = vec4f(0.0, 0.0, -1.0, 1.0);
  return o;
}
`+pt+`
`+dt+`
override WEFT_INST_BIAS: f32 = 0.0;
`+Z+`
`+mt+`
`+ut,files:["packages/core/src/rooms/projection/drones.wgsl","packages/core/src/rooms/projection/light.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl"],runs:[1,2,4,17,2,22,21,2,29,23,2,38,24,2,41,25,1,21,41,1,38,42,1,42,44,1,45,45,0,8,53,0,18,55,0,21,58,0,25,64,0,32,69,0,39,74,0,46,78,0,51,89,0,63,100,0,75,108,0,84,125,0,102,132,0,110,135,0,114,138,0,119,148,0,130,161,0,144,165,0,149,176,0,161,181,0,167,194,0,181,199,0,187],reflect:{structs:{Frame:E,Projector:oe,RigView:at,BodyOut:st,LightOut:ot},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},RV:{name:"RV",group:1,binding:0,kind:"uniform",type:"RigView",struct:"RigView"},projectors:{name:"projectors",group:3,binding:0,kind:"storage",type:"array<Projector,0>",elemStruct:"Projector",access:"read"},projectorImage:{name:"projectorImage",group:3,binding:1,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},projectorDepth:{name:"projectorDepth",group:3,binding:2,kind:"texture",type:"texture_depth_2d_array",texture:{dim:"2d-array",sample:"depth",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vsBody",stage:"vertex",resources:["projectors","RV","frame"],overrides:["WEFT_INST_BIAS"]},{name:"vsLight",stage:"vertex",resources:["projectors","RV","frame"],overrides:["WEFT_INST_BIAS"]},{name:"fsBody",stage:"fragment",resources:["frame","RV"],overrides:[],targets:1,targetLocations:[0]},{name:"fsLight",stage:"fragment",resources:[],overrides:[],targets:1,targetLocations:[0]}],overrides:{WEFT_INST_BIAS:{type:"f32"}}}}),xa=`struct Frame {
  viewProj: mat4x4f,
  _p1: mat4x4f,
  proj: mat4x4f,
  invViewProj: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f, time: f32,
  camFwd: vec3f, _p10: f32,
  camRight: vec3f, _p12: f32,
  camUp: vec3f, frame: u32,
  res: vec2f, _p16: vec2f,
  _p17: vec2f, fovY: f32, _p19: f32,
  _p20: vec4f,
  _p21: vec4f,
  viewProjRel: mat4x4f,
  _p23: mat4x4f,
  _p24: mat4x4f,
  camLo: vec3f,
}`,_a=`struct RigView {
  keyDir: vec3f,
  density: f32,
  keyColor: vec3f,
  lights: f32,
  ambSky: vec3f,
  time: f32,
  ambGround: vec3f,
  _p7: f32,
  vp: vec4f,
}`,wa=`@fragment fn fs(i: FullscreenOut) -> @location(0) vec4f {
  if (RV.density <= 0.0) { return vec4f(0.0); }
  let px = vec2i(i.pos.xy);
  let uv = (i.pos.xy - RV.vp.xy) / max(RV.vp.zw, vec2f(1.0));
  let d = textureLoad(sceneDepth, px, 0);
  let o = frame.camPos;
  let dir = viewRay(uv);
  var tMax = 220.0;
  if (d > 0.0) { tMax = min(tMax, distance(worldFromDepth(uv, d), o)); }
  let jitter = fract(52.9829189 * fract(dot(i.pos.xy, vec2f(0.06711056, 0.00583715))) + f32(frame.frame % 64u) * 0.618034);
  let c = projectedHaze(o, dir, tMax, jitter, STEPS, RV.density);
  return vec4f(c, 0.0);
}`,ba=R({id:"packages/core/src/rooms/projection/beams.wgsl",label:"beams",code:`struct FullscreenOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f }
`+jt+`
`+xa+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(2) var samp_linear: sampler;
@group(0) @binding(5) var samp_shadow: sampler_comparison;
fn fromEye(p: vec3f) -> vec3f { return (p - frame.camPos) - frame.camLo; }
fn clipAt(p: vec3f) -> vec4f { return frame.viewProjRel * vec4f(fromEye(p), 1.0); }
`+Xn+`
`+hn+`
`+re+`
@group(3) @binding(0) var<storage, read> projectors: array<Projector>;
@group(3) @binding(1) var projectorImage: texture_2d_array<f32>;
@group(3) @binding(2) var projectorDepth: texture_depth_2d_array;
const PROJ_MAX = 16u;
const PROJ_TAU = 6.28318531;
fn projectorCount() -> u32 { return min(arrayLength(&projectors), PROJ_MAX); }
`+xe+`
fn projectorUV(ndc: vec2f) -> vec2f { return ndc * vec2f(0.5, -0.5) + 0.5; }
`+et+`
`+nt+`
`+tt+`
`+_a+`
@group(1) @binding(0) var<uniform> RV: RigView;
const SEG = 12u;
const RINGS = 8u;
const POD = vec3f(0.42, 0.11, 0.42);
`+rt+`
fn hidden() -> BodyOut {
  var o: BodyOut;
  o.pos = vec4f(0.0, 0.0, -1.0, 1.0);
  return o;
}
`+it+`
`+lt+`
`+ct+`
`+ft+`
struct LightOut {
  @builtin(position) pos: vec4f,
  @location(0) q: vec2f,
  @location(1) col: vec3f,
}
fn noLight() -> LightOut {
  var o: LightOut;
  o.pos = vec4f(0.0, 0.0, -1.0, 1.0);
  return o;
}
`+pt+`
`+dt+`
@group(2) @binding(0) var sceneDepth: texture_depth_2d;
override STEPS: u32 = 12u;
`+wa+`
override WEFT_INST_BIAS: f32 = 0.0;
`+Z+`
`+mt+`
`+ut,files:["packages/core/src/rooms/projection/beams.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/fullscreen.wgsl","packages/core/src/rooms/projection/drones.wgsl","packages/core/src/rooms/projection/light.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl"],runs:[1,1,2,9,4,4,25,4,22,29,4,29,32,4,34,33,4,38,34,4,41,35,4,77,40,4,84,41,4,87,44,3,21,60,3,38,63,3,42,65,3,45,66,3,48,70,3,54,71,3,134,76,3,142,77,3,144,79,3,147,87,3,156,97,3,169,107,3,180,122,3,196,135,2,8,147,2,21,150,2,25,156,2,32,161,2,39,166,2,46,170,2,51,181,2,63,192,2,75,200,2,84,217,2,102,224,2,110,227,2,114,230,2,119,240,2,130,253,2,144,257,2,149,268,2,161,273,2,167,286,2,181,291,0,8,292,0,10,293,0,12,302,0,22,306,0,27],reflect:{structs:{FullscreenOut:Pt,Frame:E,Projector:oe,RigView:at,BodyOut:st,LightOut:ot},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},RV:{name:"RV",group:1,binding:0,kind:"uniform",type:"RigView",struct:"RigView"},projectors:{name:"projectors",group:3,binding:0,kind:"storage",type:"array<Projector,0>",elemStruct:"Projector",access:"read"},projectorImage:{name:"projectorImage",group:3,binding:1,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},projectorDepth:{name:"projectorDepth",group:3,binding:2,kind:"texture",type:"texture_depth_2d_array",texture:{dim:"2d-array",sample:"depth",multisampled:!1}},sceneDepth:{name:"sceneDepth",group:2,binding:0,kind:"texture",type:"texture_depth_2d",texture:{dim:"2d",sample:"depth",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs_fullscreen",stage:"vertex",resources:[],overrides:[]},{name:"vsBody",stage:"vertex",resources:["projectors","RV","frame"],overrides:["WEFT_INST_BIAS"]},{name:"vsLight",stage:"vertex",resources:["projectors","RV","frame"],overrides:["WEFT_INST_BIAS"]},{name:"fsBody",stage:"fragment",resources:["frame","RV"],overrides:[],targets:1,targetLocations:[0]},{name:"fsLight",stage:"fragment",resources:[],overrides:[],targets:1,targetLocations:[0]},{name:"fs",stage:"fragment",resources:["RV","sceneDepth","frame","projectors","projectorImage","samp_linear","projectorDepth","samp_shadow"],overrides:["STEPS"],targets:1,targetLocations:[0]}],overrides:{STEPS:{type:"u32"},WEFT_INST_BIAS:{type:"f32"}}}}),zn=.3;function za(){return{position:[0,10,0],target:[0,0,-10],fovY:.8,power:0,tint:[1,1,1],haze:1,occlude:!0,body:!0,program:0,nextProgram:0,blend:0,seed:0,mapping:{kind:"throw"}}}class ka{kit;capacity;projectors;bindings;depthPasses;ready;cams=[];views=[];data;buffer;paint;viewU;depthPerFrame;paintEvery;drawnFrom;drawnVP;drawn;cursor=0;painted=[];frameNo=0;time=0;constructor(e,n={}){this.kit=e;const t=this.capacity=Math.min(16,Math.max(1,n.capacity??12)),a=n.label??"projection",l=n.imageSize??512,i=n.depthSize??1024;this.depthPerFrame=n.depthPerFrame??2,this.paintEvery=n.paintEvery??1,this.projectors=Array.from({length:t},za),this.data=new Lt(Yt.structs.Projector,t),this.buffer=e.storage({label:`${a}.projectors`,size:this.data.data.byteLength,usage:["storage","copy-dst"]});const o=e.texture({label:`${a}.images`,format:"rgba16float",size:[l,l,t],view:"2d-array",usage:["storage","sample"]}),r=e.texture({label:`${a}.depth`,format:"depth32float",size:[i,i,t],view:"2d-array",usage:["render","sample"]});this.bindings={projectors:this.buffer,projectorImage:o,projectorDepth:r},this.paint=e.compute(ha,{label:`${a}.paint`,entry:"paint",bind:{projectors:this.buffer,paintOut:o},threads:[l,l,t]}),this.depthPasses=[],this.drawnFrom=new Float64Array(t*7),this.drawnVP=[],this.drawn=[];for(let f=0;f<t;f++){const p=new Xe;p.near=zn,p.far=1/0;const d=e.view(p,[i,i],`${a}.view${f}`);this.cams.push(p),this.views.push(d),this.depthPasses.push(e.pass({label:`${a}.depth${f}`,view:d,depth:{target:r.layer(f),clear:0}})),this.drawnVP.push(new Float32Array(16)),this.drawn.push(!1)}this.viewU=e.uniforms(an.structs.RigView,`${a}.view`),this.ready=e.ready([this.paint]).then(()=>{})}occluders(e){this.depthPasses.forEach((n,t)=>e(n,t))}drones(e,n={},t={}){const a={projectors:this.buffer,RV:this.viewU};e.draw(an,{label:"projection.drones",vertex:"vsBody",fragment:"fsBody",bind:a,count:Sa,instances:this.capacity,cull:"none",...n}),e.draw(an,{label:"projection.droneLights",vertex:"vsLight",fragment:"fsLight",bind:a,count:6*Pa,instances:this.capacity,cull:"none",depthWrite:!1,blend:{color:{srcFactor:"one",dstFactor:"one",operation:"add"},alpha:{srcFactor:"zero",dstFactor:"one",operation:"add"}},...t})}beams(e,n){e.fullscreen(ba,{label:"projection.beams",bind:{...this.bindings,RV:this.viewU,sceneDepth:n},blend:{color:{srcFactor:"one",dstFactor:"one",operation:"add"},alpha:{srcFactor:"zero",dstFactor:"one",operation:"add"}}})}setView(e){this.viewU.set({keyDir:e.keyDir,keyColor:e.keyColor,ambSky:e.ambSky,ambGround:e.ambGround,vp:[e.viewport[0],e.viewport[1],e.viewport[2],e.viewport[3]],density:e.hazeDensity,lights:e.lights,time:e.time})}invalidateDepth(){this.drawn.fill(!1)}update(e,n={}){this.time=e,this.frameNo++;const t=[];if(n.paint===!1){for(let i=0;i<this.capacity;i++)this.write(i);return this.buffer.write(this.data.data),t}let a=this.depthPerFrame;const l=this.cursor;for(let i=0;i<this.capacity&&a>0;i++){const o=(l+i)%this.capacity,r=this.projectors[o];if(r.power<=0||!r.occlude||!this.moved(o))continue;const f=this.cams[o];f.fovY=r.fovY,f.lookAt(r.position,r.target),this.views[o].update(!0),this.drawnVP[o].set(f.viewProj);const p=this.drawnFrom,d=o*7;p[d]=r.position[0],p[d+1]=r.position[1],p[d+2]=r.position[2],p[d+3]=r.target[0],p[d+4]=r.target[1],p[d+5]=r.target[2],p[d+6]=r.fovY,this.drawn[o]=!0,t.push(this.depthPasses[o]),a--,this.cursor=(o+1)%this.capacity}for(let i=0;i<this.capacity;i++)this.write(i);return this.buffer.write(this.data.data),t.unshift(this.paint),t}moved(e){if(!this.drawn[e])return!0;const n=this.projectors[e],t=this.drawnFrom,a=e*7,l=Math.hypot(n.position[0]-t[a],n.position[1]-t[a+1],n.position[2]-t[a+2]),i=Math.hypot(n.target[0]-t[a+3],n.target[1]-t[a+4],n.target[2]-t[a+5]);return l>.02||i>.05||Math.abs(n.fovY-t[a+6])>1e-4}scratch=new Xe;write(e){const n=this.projectors[e],t=this.scratch;t.near=zn,t.far=1/0,t.fovY=n.fovY,t.lookAt(n.position,n.target),t.update(1,1);const a=n.target[0]-n.position[0],l=n.target[1]-n.position[1],i=n.target[2]-n.position[2],o=Math.hypot(a,l,i)||1,r=n.mapping;let f=[0,0,0,0],p=[0,0,0,0],d=[0,0,0,1],m=[0,0,0,0];r.kind==="cylinder"?(f=[1,r.axis[0],r.axis[1],r.repeats],p=[r.foot,r.height,0,0]):r.kind==="plane"&&(f=[2,0,0,0],p=[r.origin[0],r.origin[1],r.origin[2],r.height],d=[r.right[0],r.right[1],r.right[2],r.aspect],m=[r.down[0],r.down[1],r.down[2],0]);const h=this.paintEvery===1||!this.painted[e]||(e+this.frameNo)%this.paintEvery===0;n.power>0&&(this.painted[e]=!0),this.data.set(e,{viewProj:t.viewProj,depthViewProj:this.drawn[e]?this.drawnVP[e]:t.viewProj,pos:n.position,power:n.power,tint:n.tint,occlude:n.occlude&&this.drawn[e]?1:0,axis:[a/o,l/o,i/o],haze:n.haze,map:f,mapB:p,mapU:d,mapV:m,paint:[n.program,n.nextProgram,n.blend,n.seed],clock:[n.clock??this.time,h?1:0,n.body?1:0,0]})}}const Sa=720,Pa=4,H={name:"Globals",size:288,align:16,fields:[{name:"sunDir",offset:0,size:12,type:"vec3f"},{name:"waterY",offset:12,size:4,type:"f32"},{name:"sunColor",offset:16,size:12,type:"vec3f"},{name:"time",offset:28,size:4,type:"f32"},{name:"skyZenith",offset:32,size:12,type:"vec3f"},{name:"haze",offset:44,size:4,type:"f32"},{name:"skyHorizon",offset:48,size:12,type:"vec3f"},{name:"reveal",offset:60,size:4,type:"f32"},{name:"ambSky",offset:64,size:12,type:"vec3f"},{name:"dusk",offset:76,size:4,type:"f32"},{name:"ambGround",offset:80,size:12,type:"vec3f"},{name:"night",offset:92,size:4,type:"f32"},{name:"lagoon",offset:96,size:16,type:"vec4f"},{name:"vp",offset:112,size:16,type:"vec4f"},{name:"lightViewProj",offset:128,size:64,type:"mat4x4f"},{name:"trueSun",offset:192,size:12,type:"vec3f"},{name:"aurora",offset:204,size:4,type:"f32"},{name:"glow",offset:208,size:12,type:"vec3f"},{name:"stars",offset:220,size:4,type:"f32"},{name:"moonDir",offset:224,size:12,type:"vec3f"},{name:"moonLit",offset:236,size:4,type:"f32"},{name:"palace",offset:240,size:16,type:"vec4f"},{name:"skyTint",offset:256,size:16,type:"vec4f"},{name:"skyExtra",offset:272,size:16,type:"vec4f"}]},$={name:"SkyCurtainArgs",size:32,align:4,fields:[{name:"az",offset:0,size:4,type:"f32"},{name:"n0",offset:4,size:4,type:"f32"},{name:"bright",offset:8,size:4,type:"f32"},{name:"base",offset:12,size:4,type:"f32"},{name:"seed",offset:16,size:4,type:"f32"},{name:"oval",offset:20,size:4,type:"f32"},{name:"foldAmp",offset:24,size:4,type:"f32"},{name:"surge",offset:28,size:4,type:"f32"}]},W={name:"SkyClouds",size:32,align:16,fields:[{name:"col",offset:0,size:12,type:"vec3f"},{name:"alpha",offset:12,size:4,type:"f32"},{name:"through",offset:16,size:4,type:"f32"}]},ja={name:"VOut",size:80,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"world",offset:16,size:12,type:"vec3f"},{name:"n",offset:32,size:12,type:"vec3f"},{name:"uv",offset:48,size:8,type:"vec2f"},{name:"mat",offset:56,size:4,type:"u32"},{name:"ls",offset:64,size:12,type:"vec3f"}]},La={name:"Surf",size:48,align:16,fields:[{name:"albedo",offset:0,size:12,type:"vec3f"},{name:"n",offset:16,size:12,type:"vec3f"},{name:"rough",offset:28,size:4,type:"f32"},{name:"ao",offset:32,size:4,type:"f32"}]},Ga=`struct Frame {
  viewProj: mat4x4f,
  _p1: mat4x4f,
  _p2: mat4x4f,
  _p3: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f, time: f32,
  _p9: vec3f, _p10: f32,
  _p11: vec3f, _p12: f32,
  _p13: vec3f, _p14: u32,
  res: vec2f, _p16: vec2f,
  _p17: vec2f, _p18: f32, _p19: f32,
  _p20: vec4f,
  user: vec4f,
  viewProjRel: mat4x4f,
  _p23: mat4x4f,
  _p24: mat4x4f,
  camLo: vec3f,
}`,Aa=`struct Globals {
  sunDir: vec3f,
  waterY: f32,
  sunColor: vec3f,
  time: f32,
  skyZenith: vec3f,
  haze: f32,
  skyHorizon: vec3f,
  reveal: f32,
  ambSky: vec3f,
  dusk: f32,
  ambGround: vec3f,
  night: f32,
  lagoon: vec4f,
  _p13: vec4f,
  lightViewProj: mat4x4f,
  trueSun: vec3f,
  aurora: f32,
  glow: vec3f,
  _p18: f32,
  moonDir: vec3f,
  moonLit: f32,
  palace: vec4f,
  skyTint: vec4f,
}`,en=`fn fbm2(p: vec2f, octaves: i32) -> f32 {
  var s = 0.0;
  var a = 0.5;
  var q = p;
  for (var i = 0; i < octaves; i++) {
    s += a * noise2(q);
    q = q * 2.03 + vec2f(17.1, 9.3);
    a *= 0.5;
  }
  return s / (1.0 - a * 2.0 + 1e-4);
}`,pe=`fn smin(a: f32, b: f32, k: f32) -> f32 {
  let h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}`,de=`fn lagoonSdf(xz: vec2f) -> f32 {
  let q = (xz - G.lagoon.xy) / G.lagoon.zw;
  let wobble = sin(xz.y * 0.071) * 2.2 + sin(xz.y * 0.19 + 1.3) * 0.9 + sin(xz.x * 0.11 + 0.4) * 0.7;
  let main = (length(q) - 1.0) * G.lagoon.z + wobble;
  let cq = (xz - vec2f(14.0, 25.6)) / vec2f(32.0, 6.2);
  let cw = sin(xz.x * 0.14 + 0.7) * 0.45 + sin(xz.y * 0.21) * 0.25;
  let cove = (length(cq) - 1.0) * 6.2 + cw;
  return smin(main, cove, 6.0);
}`,V=`fn skyHg(mu: f32, g: f32) -> f32 {
  let g2 = g * g;
  return (1.0 - g2) / (4.0 * SKY_PI * pow(max(1.0 + g2 - 2.0 * g * mu, 1e-4), 1.5));
}`,N=`fn skyColor(dir0: vec3f) -> vec3f {
  let dir = normalize(dir0);
  let y = max(dir.y, 0.0);
  let airmass = 1.0 / (y + 0.075);
  let horizonT = 1.0 - exp(-0.15 * airmass);
  let midT = pow(y, 0.36);
  let zenithMix = saturate(mix(midT, 1.0 - horizonT * 0.88, 0.36));
  var c = mix(G.skyHorizon, G.skyZenith, zenithMix);
  let twi = (1.0 - G.night * 0.80) * (0.45 + 0.55 * G.dusk);
  let ozoneBand = exp(-pow((y - 0.32) * 3.4, 2.0));
  c += vec3f(0.010, 0.046, 0.155) * ozoneBand * twi * 0.45;
  let level = normalize(vec2f(dir.x, dir.z) + vec2f(1e-5, 0.0));
  let sunFlat = normalize(vec2f(G.trueSun.x, G.trueSun.z) + vec2f(1e-5, 0.0));
  let azDot = dot(level, sunFlat);
  let toward = azDot * 0.5 + 0.5;
  let anti = 1.0 - toward;
  let lowBroad = exp(-y * 5.8);
  let lowTight = exp(-y * 15.0);
  let glowAz = pow(toward, 2.8);
  let glowTightAz = pow(toward, 8.0);
  c += G.glow * (lowBroad * glowAz * 0.28 + lowTight * glowTightAz * 0.38);
  let sunMu = dot(dir, G.trueSun);
  let sunVis = smoothstep(-0.20, 0.04, G.trueSun.y);
  let mieBroad = skyHg(sunMu, 0.72) * 0.16;
  let mieTight = skyHg(sunMu, 0.93) * 0.085;
  let horizonBoost = 0.45 + 0.85 * exp(-y * 5.0);
  c += G.glow * (mieBroad + mieTight) * horizonBoost * (0.24 + 0.76 * sunVis);
  let venusPresence = (1.0 - smoothstep(0.42, 0.82, G.dusk)) * (0.42 + 0.58 * smoothstep(0.0, 0.24, G.dusk));
  let antiPow = pow(anti, 1.7);
  let shadowRise = mix(0.035, 0.115, smoothstep(0.0, 0.44, G.dusk));
  let earthShadowBand = (1.0 - smoothstep(shadowRise * 0.3, shadowRise * 1.45, y)) * antiPow * venusPresence;
  c *= mix(vec3f(1.0), vec3f(0.42, 0.48, 0.72), earthShadowBand * 0.68);
  let venusArch = exp(-pow((y - (shadowRise + 0.068)) * 9.5, 2.0)) * antiPow * venusPresence;
  c += G.skyTint.rgb * venusArch * 0.26;
  if (G.moonLit > 0.005) {
    let moonMu = dot(dir, G.moonDir);
    let moonHalo = skyHg(moonMu, 0.78) * 0.018 + pow(saturate(moonMu), 28.0) * 0.015;
    c += vec3f(0.55, 0.72, 1.0) * moonHalo * G.moonLit * smoothstep(-0.08, 0.12, G.moonDir.y);
  }
  if (G.night > 0.01) {
    let airglow = exp(-y * 4.4) * (1.0 - exp(-y * 26.0));
    c += vec3f(0.14, 0.34, 0.26) * airglow * 0.026 * G.night;
    if (G.aurora > 0.01) {
      let aurBounce = exp(-y * 2.8) * (0.45 + 0.55 * smoothstep(-0.4, 0.7, -dir.z + dir.x * 0.35));
      c += vec3f(0.04, 0.22, 0.16) * aurBounce * 0.055 * G.aurora;
    }
  }
  let below = smoothstep(0.01, -0.10, dir.y);
  let groundMist = mix(G.skyHorizon * vec3f(0.58, 0.60, 0.68), G.skyZenith * 0.6 + G.skyHorizon * 0.4, 0.35);
  c = mix(c, groundMist, below);
  return c;
}`,Y=`fn haze(c: vec3f, p: vec3f) -> vec3f {
  let to = p - frame.camPos;
  let d = length(to);
  let dir = to / max(d, 1e-3);
  let f = 1.0 - exp(-d * G.haze);
  return mix(c, skyColor(vec3f(dir.x, max(dir.y, 0.0) * 0.4, dir.z)), f);
}`,me=`fn sunShadow(p: vec3f, n: vec3f) -> f32 {
  let q = p + n * 0.12;
  let c = G.lightViewProj * vec4f(q, 1.0);
  let ndc = c.xyz / c.w;
  let uv = ndc.xy * vec2f(0.5, -0.5) + 0.5;
  if (any(uv < vec2f(0.0)) || any(uv > vec2f(1.0)) || ndc.z <= 0.0) { return 1.0; }
  let cmp = ndc.z + 0.00025;
  let texel = 1.0 / vec2f(textureDimensions(shadowMap));
  var s = 0.0;
  s += textureSampleCompareLevel(shadowMap, samp_shadow, uv + texel * vec2f(-1.0, -1.0), cmp) * 0.0625;
  s += textureSampleCompareLevel(shadowMap, samp_shadow, uv + texel * vec2f( 0.0, -1.0), cmp) * 0.125;
  s += textureSampleCompareLevel(shadowMap, samp_shadow, uv + texel * vec2f( 1.0, -1.0), cmp) * 0.0625;
  s += textureSampleCompareLevel(shadowMap, samp_shadow, uv + texel * vec2f(-1.0,  0.0), cmp) * 0.125;
  s += textureSampleCompareLevel(shadowMap, samp_shadow, uv,                              cmp) * 0.25;
  s += textureSampleCompareLevel(shadowMap, samp_shadow, uv + texel * vec2f( 1.0,  0.0), cmp) * 0.125;
  s += textureSampleCompareLevel(shadowMap, samp_shadow, uv + texel * vec2f(-1.0,  1.0), cmp) * 0.0625;
  s += textureSampleCompareLevel(shadowMap, samp_shadow, uv + texel * vec2f( 0.0,  1.0), cmp) * 0.125;
  s += textureSampleCompareLevel(shadowMap, samp_shadow, uv + texel * vec2f( 1.0,  1.0), cmp) * 0.0625;
  return s;
}`,Be=`fn ggx(n: vec3f, v: vec3f, l: vec3f, rough: f32, f0: vec3f) -> vec3f {
  let h = normalize(v + l);
  let nh = saturate(dot(n, h));
  let nv = max(dot(n, v), 1e-3);
  let nl = saturate(dot(n, l));
  let a = rough * rough;
  let a2 = a * a;
  let dd = nh * nh * (a2 - 1.0) + 1.0;
  let D = a2 / (3.14159 * dd * dd);
  let k = a * 0.5;
  let Vis = 1.0 / ((nv * (1.0 - k) + k) * (nl * (1.0 - k) + k));
  let F = f0 + (1.0 - f0) * pow(1.0 - saturate(dot(v, h)), 5.0);
  return D * Vis * F * 0.25 * nl;
}`,Ma=`struct VOut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
  @location(1) n: vec3f,
  @location(2) uv: vec2f,
  @location(3) @interpolate(flat) mat: u32,
  @location(4) ls: vec3f,
}`,vt=`fn octDecode(e: vec2f) -> vec3f {
  var n = vec3f(e.x, e.y, 1.0 - abs(e.x) - abs(e.y));
  let t = saturate(-n.z);
  n.x += select(t, -t, n.x >= 0.0);
  n.y += select(t, -t, n.y >= 0.0);
  return normalize(n);
}`,Ta=`fn vertexAt(vi: u32) -> VOut {
  let b = vi * 7u;
  var o: VOut;
  o.world = vec3f(bitcast<f32>(pv[b]), bitcast<f32>(pv[b + 1u]), bitcast<f32>(pv[b + 2u]));
  o.uv = vec2f(bitcast<f32>(pv[b + 3u]), bitcast<f32>(pv[b + 4u]));
  o.n = octDecode(unpack2x16snorm(pv[b + 5u]));
  let tag = pv[b + 6u];
  o.mat = tag & 255u;
  o.ls = vec3f(f32((tag >> 8u) & 255u), f32((tag >> 16u) & 255u), f32(tag >> 24u)) / 255.0;
  o.pos = clipAtFacing(o.world, o.n);
  return o;
}`,Oa=`@vertex fn vsShadow(@builtin(vertex_index) vi: u32) -> @builtin(position) vec4f {
  let b = vi * 7u;
  return clipAt(vec3f(bitcast<f32>(pv[b]), bitcast<f32>(pv[b + 1u]), bitcast<f32>(pv[b + 2u])));
}`,Ra=`fn weather(p: vec3f, n: vec3f, base: vec3f, pix: f32) -> vec3f {
  let h = p.y;
  var c = base * (0.9 + 0.2 * fbm2(vec2f(p.x + p.z * 0.7, p.y) * 0.18, 3));
  c *= 1.0 - 0.12 * (1.0 - smoothstep(0.0, 3.0, h));
  if (abs(n.y) < 0.6 && pix < 0.15) {
    let along = dot(p.xz, vec2f(-n.z, n.x));
    let streak = smoothstep(0.55, 0.95, noise2(vec2f(along * 2.3, floor(h / 4.0) * 7.1))) * (0.5 + 0.5 * noise2(vec2f(along * 0.5, h * 0.3)));
    c *= 1.0 - 0.1 * streak * (1.0 - smoothstep(0.08, 0.15, pix));
  }
  return c;
}`,Ca=`fn lagoonLight(p: vec3f, n: vec3f) -> f32 {
  let above = p.y - G.waterY;
  if (above < 0.0 || above > 9.0) { return 0.0; }
  let shore = lagoonSdf(p.xz);
  let near = 1.0 - smoothstep(0.0, 10.0, shore);
  let facing = saturate(0.35 - n.y * 0.5 + 0.3);
  let t = G.time;
  let q = p.xz * 0.9 + vec2f(p.y * 0.4, 0.0);
  let c = pow(abs(sin(q.x * 1.7 + t * 1.1 + 1.7 * sin(q.y * 1.3 + t * 0.7)) * sin(q.y * 1.9 - t * 0.9 + 1.3 * sin(q.x * 1.1 - t * 0.5))), 3.0);
  return c * near * facing * (1.0 - above / 9.0);
}`,Ea=`@fragment fn fs(i: VOut) -> @location(0) vec4f {
  let p = i.world;
  if (clipBelowWater(p) || hash12(floor(i.pos.xy)) > G.reveal) { discard; }
  if ((i.mat == COFFER && p.y > 25.6) || (i.mat == PODIUM && p.y > 30.0 && length(p.xz - G.palace.xy) < 17.6)) { discard; }
  let v = normalize(frame.camPos - p);
  let dist = length(frame.camPos - p);
  let duv = fwidth(i.uv);
  let pix = dist * 1.2 / max(frame.res.y, 1.0);
  var s: Surf;
  s.n = normalize(i.n) * select(1.0, -1.0, dot(i.n, v) < 0.0);
  s.rough = 0.85;
  s.ao = 1.0;
  let m = i.mat;
  if (m == SALMON || m == SHAFT) {
    let nf = 24.0;
    let ph = fract(i.uv.x * nf) - 0.5;
    let fade = 1.0 - smoothstep(0.25, 0.6, duv.x * nf);
    let up = vec3f(0.0, 1.0, 0.0);
    let T = normalize(cross(up, s.n) + vec3f(1e-5, 0.0, 0.0));
    let ch = saturate(abs(ph) / 0.42);
    let tilt = select(ph / 0.42 * 0.75, 0.0, ch >= 1.0) * fade;
    s.n = normalize(s.n - T * tilt);
    s.ao = 1.0 - 0.18 * (1.0 - ch * ch) * fade;
    s.albedo = select(OCHRE, SALMONC, m == SALMON);
    s.albedo *= 0.92 + 0.16 * noise2(vec2f(i.uv.x * 6.0, p.y * 0.25));
  } else if (m == CAPITAL || m == TRIM || m == URN) {
    s.albedo = TRIMC;
  } else if (m == DOME) {
    s.albedo = DOMEC * (0.94 + 0.12 * noise2(p.xz * 0.15));
    s.rough = 0.7;
  } else if (m == RELIEF || m == FIGURE) {
    s.albedo = vec3f(0.72, 0.6, 0.45);
  } else if (m == COFFER) {
    let az = i.uv.x * 32.0;
    let el = saturate((p.y - 25.4) / 18.0);
    let row = el * 9.0;
    let cu = abs(fract(az) - 0.5);
    let cv = abs(fract(row) - 0.5);
    let well = smoothstep(0.32, 0.26, max(cu, cv)) * step(row, 8.5);
    let rose = smoothstep(0.12, 0.06, length(vec2f(cu, cv)));
    s.albedo = mix(TRIMC, CREAM * 0.8, well) + vec3f(0.12, 0.09, 0.04) * rose * well;
    s.ao = 1.0 - 0.45 * well * (1.0 - rose);
  } else if (m == PAVING) {
    let q = abs(fract(i.uv / 1.2) - 0.5);
    let j = smoothstep(0.47, 0.49, max(q.x, q.y)) * (1.0 - smoothstep(0.02, 0.06, pix));
    let slab = hash12(floor(i.uv / 1.2));
    s.albedo = vec3f(0.5, 0.44, 0.36) * (0.9 + 0.2 * slab) * (1.0 - 0.35 * j);
  } else if (m == PODIUM) {
    s.albedo = vec3f(0.56, 0.48, 0.38);
  } else if (m == PLANT) {
    let g = noise2(p.xz * 1.7 + p.y);
    s.albedo = mix(vec3f(0.05, 0.11, 0.03), vec3f(0.14, 0.2, 0.05), g);
    s.rough = 0.9;
  } else if (m == SOIL) {
    s.albedo = vec3f(0.07, 0.05, 0.035);
  } else if (m == SOFFIT) {
    s.albedo = CREAM * 0.92;
  } else if (m == HALL) {
    s.albedo = vec3f(0.56, 0.45, 0.32);
  } else {
    s.albedo = CREAM;
  }
  if (m != PLANT && m != SOIL && m != SALMON) { s.albedo = weather(p, s.n, s.albedo, pix); }
  let n = s.n;
  let l = G.sunDir;
  let ndl = dot(n, l);
  var vis = 1.0;
  if (ndl > 0.0) { vis = sunShadow(p, normalize(i.n)); }
  let occl = i.ls.y * s.ao;
  let sky = i.ls.z;
  let amb = ambient(n) * occl * mix(0.25, 1.0, sky);
  var c = s.albedo * (G.sunColor * saturate(ndl) * vis + amb);
  c += G.sunColor * vis * ggx(n, v, l, s.rough, vec3f(0.035)) * occl;
  let inside = 1.0 - smoothstep(16.0, 23.0, length(p.xz - G.palace.xy));
  c += s.albedo * (G.sunColor + LAMP * G.night * 0.15) * lagoonLight(p, n) * 0.35 * occl;
  c += s.albedo * vec3f(1.0, 0.72, 0.45) * inside * 0.12 * (1.0 - G.night) * select(0.5, 1.0, m == COFFER);
  if (G.night > 0.0) {
    let flood = i.ls.x;
    let foot = 1.0 - smoothstep(2.0, 14.0, p.y);
    let k = flood * (0.45 + 0.55 * saturate(n.y * -0.5 + 0.6)) * (0.35 + 0.65 * foot) + inside * 0.08 * select(0.3, 1.0, m == COFFER);
    c += s.albedo * LAMP * (G.night * k * 0.16 * occl);
  }
  if (G.palace.w > 0.0) { c += projectionTake(s.albedo) * projectedLight(p, n) * (mix(0.55, 1.0, occl) * G.palace.w); }
  c = haze(c, p);
  return vec4f(c, 1.0);
}`,Fe=R({id:"worlds/eric-palace-lagoon/shaders/palace.wgsl",label:"palace",code:Ga+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(2) var samp_linear: sampler;
@group(0) @binding(3) var samp_repeat: sampler;
@group(0) @binding(5) var samp_shadow: sampler_comparison;
fn fromEye(p: vec3f) -> vec3f { return (p - frame.camPos) - frame.camLo; }
fn clipAt(p: vec3f) -> vec4f { return frame.viewProjRel * vec4f(fromEye(p), 1.0); }
`+vn+`
fn clipAtFacing(p: vec3f, n: vec3f) -> vec4f { return clipRelFacing(fromEye(p), n); }
`+Aa+`
@group(1) @binding(0) var<uniform> G: Globals;
@group(1) @binding(1) var shadowMap: texture_depth_2d;
`+K+`
`+te+`
`+en+`
`+pe+`
`+de+`
const SKY_PI = 3.14159265;
`+V+`
`+N+`
`+Y+`
`+me+`
fn ambient(n: vec3f) -> vec3f {
  return mix(G.ambGround, G.ambSky, n.y * 0.5 + 0.5);
}
`+Be+`
const LAMP = vec3f(1.0, 0.66, 0.36);
fn clipBelowWater(p: vec3f) -> bool { return frame.user.x > 0.5 && p.y < G.waterY - 0.02; }
`+re+`
@group(3) @binding(0) var<storage, read> projectors: array<Projector>;
@group(3) @binding(1) var projectorImage: texture_2d_array<f32>;
@group(3) @binding(2) var projectorDepth: texture_depth_2d_array;
const PROJ_MAX = 16u;
const PROJ_TAU = 6.28318531;
fn projectorCount() -> u32 { return min(arrayLength(&projectors), PROJ_MAX); }
`+xe+`
fn projectorUV(ndc: vec2f) -> vec2f { return ndc * vec2f(0.5, -0.5) + 0.5; }
`+ke+`
`+Se+`
`+Pe+`
`+je+`
fn projectionTake(albedo: vec3f) -> vec3f {
  return mix(albedo, vec3f(dot(albedo, vec3f(0.333))), 0.5) * 1.1;
}
@group(2) @binding(0) var<storage, read> pv: array<u32>;
 const TRIM = 1u; const SALMON = 2u; const CAPITAL = 3u; const DOME = 4u; const RELIEF = 5u;
const FIGURE = 6u; const COFFER = 7u; const PAVING = 8u; const SHAFT = 9u; const PLANT = 10u; const URN = 11u;
const PODIUM = 12u; const SOIL = 13u; const SOFFIT = 14u; const HALL = 15u;
`+Ma+`
`+vt+`
`+Ta+`
@vertex fn vs(@builtin(vertex_index) vi: u32) -> VOut { return vertexAt(vi); }
`+Oa+`
const CREAM = vec3f(0.74, 0.58, 0.40);
const TRIMC = vec3f(0.80, 0.66, 0.47);
const SALMONC = vec3f(0.60, 0.20, 0.13);
const OCHRE = vec3f(0.70, 0.52, 0.32);
const DOMEC = vec3f(0.76, 0.62, 0.38);
`+Ra+`
`+Ca+`
struct Surf { albedo: vec3f, n: vec3f, rough: f32, ao: f32 }
`+Ea,files:["worlds/eric-palace-lagoon/shaders/palace.wgsl","worlds/eric-palace-lagoon/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-palace-lagoon/shaders/sky.wgsl","packages/core/src/rooms/projection/light.wgsl"],runs:[1,2,4,17,2,22,21,2,29,25,2,34,26,2,38,27,2,41,28,2,55,34,1,7,58,1,32,61,1,37,66,1,52,83,1,71,91,1,80,96,3,15,97,3,20,101,3,43,104,3,48,109,3,55,112,3,60,117,3,67,122,3,74,128,3,82,135,3,91,140,3,99,148,3,109,153,1,143,160,1,153,197,1,191,198,1,193,199,4,21,215,4,38,218,4,42,220,4,45,221,4,48,225,4,54,226,4,57,228,4,60,233,4,66,242,4,77,256,4,92,259,4,96,261,4,100,270,4,110,277,4,119,283,4,127,286,0,16,287,0,18,290,0,23,298,0,32,305,0,40,317,0,53,318,0,56,322,0,62,327,0,69,338,0,82,349,0,94,350,0,96,353,0,102,359,0,110,364,0,116,383,0,136,400,0,154,413,0,169,423,0,181,426,0,185,428,0,188,432,0,194],reflect:{structs:{Frame:E,Globals:H,SkyCurtainArgs:$,SkyClouds:W,Projector:oe,VOut:ja,Surf:La},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},projectors:{name:"projectors",group:3,binding:0,kind:"storage",type:"array<Projector,0>",elemStruct:"Projector",access:"read"},pv:{name:"pv",group:2,binding:0,kind:"storage",type:"array<u32,0>",elem:"u32",access:"read"},shadowMap:{name:"shadowMap",group:1,binding:1,kind:"texture",type:"texture_depth_2d",texture:{dim:"2d",sample:"depth",multisampled:!1}},projectorImage:{name:"projectorImage",group:3,binding:1,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},projectorDepth:{name:"projectorDepth",group:3,binding:2,kind:"texture",type:"texture_depth_2d_array",texture:{dim:"2d-array",sample:"depth",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs",stage:"vertex",resources:["pv","frame"],overrides:[]},{name:"vsShadow",stage:"vertex",resources:["pv","frame"],overrides:[]},{name:"fs",stage:"fragment",resources:["frame","G","shadowMap","samp_shadow","projectors","projectorDepth","projectorImage","samp_linear","samp_repeat"],overrides:[],targets:1,targetLocations:[0]}],overrides:{}}}),Ba={name:"GOut",size:32,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"world",offset:16,size:12,type:"vec3f"}]},Ia=`struct Frame {
  viewProj: mat4x4f,
  _p1: mat4x4f,
  proj: mat4x4f,
  _p3: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f, time: f32,
  camFwd: vec3f, _p10: f32,
  camRight: vec3f, _p12: f32,
  camUp: vec3f, _p14: u32,
  _p15: vec2f, _p16: vec2f,
  _p17: vec2f, _p18: f32, _p19: f32,
  _p20: vec4f,
  user: vec4f,
  viewProjRel: mat4x4f,
  _p23: mat4x4f,
  _p24: mat4x4f,
  camLo: vec3f,
}`,Da=`struct Globals {
  sunDir: vec3f,
  waterY: f32,
  sunColor: vec3f,
  time: f32,
  skyZenith: vec3f,
  haze: f32,
  skyHorizon: vec3f,
  _p7: f32,
  ambSky: vec3f,
  dusk: f32,
  ambGround: vec3f,
  night: f32,
  lagoon: vec4f,
  vp: vec4f,
  lightViewProj: mat4x4f,
  trueSun: vec3f,
  aurora: f32,
  glow: vec3f,
  stars: f32,
  moonDir: vec3f,
  moonLit: f32,
  palace: vec4f,
  skyTint: vec4f,
  skyExtra: vec4f,
}`,Le=`fn groundsMask(xz: vec2f) -> f32 {
  let uv = xz - G.palace.xy;
  return smoothstep(-120.0, -102.0, uv.x) * (1.0 - smoothstep(38.0, 52.0, uv.x)) * (1.0 - smoothstep(140.0, 158.0, abs(uv.y)));
}`,Ge=`fn segDist(p: vec2f, a: vec2f, b: vec2f) -> f32 {
  let ab = b - a;
  let t = saturate(dot(p - a, ab) / dot(ab, ab));
  return length(p - a - ab * t);
}`,Ae=`fn wingDist(xz: vec2f) -> f32 {
  let q = vec2f(xz.x - G.palace.x, abs(xz.y - G.palace.y));
  var d = 1e9;
  d = min(d, segDist(q, vec2f(-29.2, 30.9), vec2f(-23.8, 45.0)));
  d = min(d, segDist(q, vec2f(-23.8, 45.0), vec2f(-16.6, 56.4)));
  d = min(d, segDist(q, vec2f(-16.6, 56.4), vec2f(-7.4, 66.3)));
  d = min(d, segDist(q, vec2f(-7.4, 66.3), vec2f(2.2, 73.6)));
  d = min(d, segDist(q, vec2f(2.2, 73.6), vec2f(12.9, 79.1)));
  d = min(d, segDist(q, vec2f(12.9, 79.1), vec2f(30.5, 79.3)));
  d = min(d, segDist(q, vec2f(30.5, 79.3), vec2f(31.8, 104.7)));
  d = min(d, length(q - vec2f(13.3, 105.3)));
  return d;
}`,Me=`fn podiumDist(xz: vec2f) -> f32 {
  let d = xz - G.palace.xy;
  let seg = 0.78539816;
  let a = atan2(d.y, d.x);
  let rel = a - seg * (floor(a / seg) + 0.5);
  return length(d) * cos(rel) - 33.4;
}`,Te=`fn terrainHeight(xz: vec2f) -> f32 {
  let x = xz.x;
  let z = xz.y;
  var h = sin(x * 0.045 + 0.5) * 0.9 + sin(z * 0.06 + x * 0.02) * 0.7 + sin(z * 0.13 - 0.7) * 0.25 + 0.3;
  h += smoothstep(130.0, 280.0, -x) * (12.0 + 7.0 * sin(z * 0.011 + 0.8));
  h += smoothstep(150.0, 320.0, x) * (9.0 + 6.0 * sin(z * 0.013 + 2.1));
  h += smoothstep(170.0, 320.0, abs(z - G.palace.y)) * (7.0 + 4.0 * sin(x * 0.017 + 0.3));
  h *= 1.0 - groundsMask(xz);
  let underPodium = 1.0 - smoothstep(-1.5, 1.5, podiumDist(xz));
  let underWing = 1.0 - smoothstep(5.5, 10.5, wingDist(xz));
  h = mix(h, -0.58, max(underPodium, underWing));
  let s = lagoonSdf(xz);
  let bed = G.waterY - 0.35;
  h = mix(bed, h, smoothstep(0.0, 5.5, s));
  if (s < 0.0) { h = bed - min(2.0, -s * 0.12); }
  return h;
}`,Fa=`fn skyVn(x: f32) -> f32 {
  let i = floor(x);
  let f = fract(x);
  return mix(skyH11(i), skyH11(i + 1.0), f * f * (3.0 - 2.0 * f));
}`,qa=`fn skyCrepuscular(dir: vec3f) -> vec3f {
  let strength = G.skyExtra.y;
  if (strength <= 0.005 || dir.y <= -0.02) { return vec3f(0.0); }
  let sunMu = dot(dir, G.trueSun);
  if (sunMu < 0.12) { return vec3f(0.0); }
  let up = vec3f(0.0, 1.0, 0.0);
  let sunRight = normalize(cross(up, G.trueSun) + vec2f(1e-5, 0.0).xyy);
  let sunUp = cross(G.trueSun, sunRight);
  let sx = dot(dir, sunRight);
  let sy = dot(dir, sunUp);
  let ang = atan2(sy, sx);
  let r = sqrt(sx * sx + sy * sy);
  let drift = G.time * 0.008;
  let shaftA = noise2(vec2f(ang * 6.5 + drift, r * 1.1 + 2.3));
  let shaftB = noise2(vec2f(ang * 14.0 - drift * 1.2, r * 1.8 + 9.1));
  let beams = smoothstep(0.42, 0.90, shaftA * 0.68 + shaftB * 0.32);
  let fan = pow(saturate(sunMu), 3.4) * (1.0 - smoothstep(0.996, 0.9996, sunMu));
  let above = smoothstep(-0.01, 0.06, dir.y) * exp(-max(dir.y, 0.0) * 2.5);
  return G.glow * vec3f(1.0, 0.74, 0.46) * beams * fan * above * strength * 0.18;
}`,Ha=`fn sunDisc(dir0: vec3f) -> vec3f {
  let dir = normalize(dir0);
  if (dir.y < -0.015 || G.trueSun.y < -0.04) { return vec3f(0.0); }
  let sd = dot(dir, G.trueSun);
  const SUN_R = 0.0135;
  let cosLimit = cos(SUN_R * 3.0);
  if (sd < cosLimit) { return vec3f(0.0); }
  let a = acos(clamp(sd, -1.0, 1.0));
  let r = a / SUN_R;
  let horizonClip = smoothstep(-0.004, 0.007, dir.y);
  let lowExt = exp(-vec3f(0.14, 0.46, 1.15) / max(dir.y + 0.07, 0.07) * 0.14);
  let sunTint = mix(vec3f(1.0, 0.80, 0.48), vec3f(1.0, 0.36, 0.12), 1.0 - smoothstep(0.0, 0.14, G.trueSun.y));
  var disc = 0.0;
  if (r < 1.0) {
    let mu = sqrt(max(0.0, 1.0 - r * r));
    let limb = 1.0 - 0.55 * (1.0 - mu) - 0.22 * (1.0 - mu) * (1.0 - mu);
    disc = limb * smoothstep(1.0, 0.91, r);
  }
  let corona = exp(-r * r * 1.45) * 0.42;
  let fade = 1.0 - smoothstep(0.20, 0.34, G.dusk);
  return sunTint * lowExt * (disc * 20.0 + corona * 2.0) * horizonClip * fade;
}`,$a=`fn skyMareBlob(d: vec3f, cx: f32, cy: f32, cz: f32, rad: f32, warp: f32) -> f32 {
  let dist = length(d - vec3f(cx, cy, cz));
  return 1.0 - smoothstep(rad * 0.72, rad * 1.12, dist + warp * rad * 0.34);
}`,Wa=`fn moonDisc(dir0: vec3f) -> vec3f {
  let dir = normalize(dir0);
  if (G.moonLit <= 0.005 || dir.y < -0.02) { return vec3f(0.0); }
  let m = normalize(G.moonDir);
  let md = dot(dir, m);
  let horizonFade = smoothstep(-0.01, 0.05, dir.y);
  let glow = (pow(saturate(md), 700.0) * 0.22 + pow(saturate(md), 85.0) * 0.032) * vec3f(0.76, 0.85, 1.0);
  const MOON_R = 0.0195;
  if (md < cos(MOON_R * 1.15)) {
    return glow * G.moonLit * horizonFade;
  }
  var e1 = cross(vec3f(0.0, 1.0, 0.0), m);
  if (dot(e1, e1) < 1e-6) { e1 = vec3f(1.0, 0.0, 0.0); }
  e1 = normalize(e1);
  let e2 = cross(m, e1);
  let q = vec2f(dot(dir, e1), dot(dir, e2)) / sin(MOON_R);
  let rr = dot(q, q);
  if (rr >= 1.0) {
    return glow * G.moonLit * horizonFade;
  }
  let z = sqrt(max(0.0, 1.0 - rr));
  let edgeAA = smoothstep(1.0, 0.94, rr);
  let nrm = normalize(e1 * q.x + e2 * q.y - m * z);
  let d = normalize(vec3f(q.x, q.y, z));
  let warp = (fbm2(q * 3.2 + vec2f(4.1, 2.7), 3) - 0.5) * 0.85 + (noise2(q * 9.5 + 1.3) - 0.5) * 0.25;
  var mare = 0.0;
  mare = max(mare, skyMareBlob(d, -0.23,  0.54, 0.81, 0.34, warp));
  mare = max(mare, skyMareBlob(d,  0.26,  0.47, 0.84, 0.22, warp));
  mare = max(mare, skyMareBlob(d,  0.51,  0.15, 0.85, 0.26, warp));
  mare = max(mare, skyMareBlob(d, -0.68,  0.22, 0.70, 0.36, warp));
  mare = max(mare, skyMareBlob(d,  0.82,  0.29, 0.49, 0.17, warp));
  mare = max(mare, skyMareBlob(d, -0.27, -0.36, 0.89, 0.22, warp));
  mare = max(mare, skyMareBlob(d,  0.76, -0.14, 0.63, 0.24, warp));
  let fine = fbm2(q * 11.0 + vec2f(7.3, 1.9), 3);
  let tycho = length(q - vec2f(-0.14, -0.66));
  let tychoRays = exp(-tycho * 3.6) * (0.28 + 0.72 * pow(noise2(vec2f(atan2(q.y + 0.66, q.x + 0.14) * 7.0, tycho * 4.0)), 2.5));
  let albedo = mix(0.96, 0.44, mare * 0.92) * (0.85 + 0.28 * fine) + tychoRays * 0.24;
  let sunDir = normalize(G.trueSun);
  let relief = (noise2(q * 24.0 + 3.7) - 0.5) * 0.14;
  let ci = dot(nrm, sunDir) + relief * (1.0 - abs(dot(nrm, sunDir)));
  let lit = select(0.0, ci / max(ci + z * 0.85, 0.08), ci > 0.0) * smoothstep(-0.04, 0.06, ci);
  let earthshine = 0.025 * G.skyExtra.w * (0.8 + 0.2 * albedo);
  let moonCol = mix(vec3f(1.0, 0.91, 0.78), vec3f(0.94, 0.96, 1.0), smoothstep(0.05, 0.35, m.y));
  let disc = moonCol * (lit * albedo * 3.8 + earthshine * vec3f(0.65, 0.78, 1.0)) * edgeAA;
  return (disc + glow) * G.moonLit * horizonFade;
}`,Va=`fn skyGalNoise(l: f32, b: f32, scale: f32, off: vec2f, octaves: i32) -> f32 {
  let w = smoothstep(2.35, 3.05, abs(l));
  let n1 = fbm2(vec2f(l * 2.2, b * 5.8) * scale + off, octaves);
  if (w <= 0.001) { return n1; }
  let l2 = select(l - SKY_PI, l + SKY_PI, l < 0.0);
  let n2 = fbm2(vec2f(l2 * 2.2, b * 5.8) * scale + off + vec2f(37.4, -19.2), octaves);
  return mix(n1, n2, w);
}`,Na=`fn milkyWay(dir: vec3f) -> vec3f {
  let mw = G.skyExtra.x;
  if (mw <= 0.005 || dir.y <= 0.005) { return vec3f(0.0); }
  const GAL_N = vec3f(0.6428, 0.5198, 0.5620);
  const GAL_C = vec3f(-0.3210, 0.8350, -0.4470);
  const GAL_Y = vec3f(-0.6957, 0.1745, 0.6968);
  let b = asin(clamp(dot(dir, GAL_N), -1.0, 1.0));
  let near = smoothstep(0.68, 0.18, abs(b));
  if (near <= 0.001) { return vec3f(0.0); }
  let l = atan2(dot(dir, GAL_Y), dot(dir, GAL_C));
  let core = exp(-l * l * 0.65);
  let broadBand = exp(-b * b / (0.056 + 0.028 * core));
  let tightBand = exp(-b * b / 0.017);
  let cloudA = skyGalNoise(l, b, 1.10, vec2f(2.4, 1.1), 3);
  let dustRaw = skyGalNoise(l + (cloudA - 0.5) * 0.26, b + (cloudA - 0.5) * 0.06, 1.85, vec2f(14.2, -3.5), 3);
  let nebN = skyGalNoise(l, b, 1.45, vec2f(-7.3, 6.1), 2);
  let rift = smoothstep(0.45, 0.72, dustRaw) * exp(-pow((b - 0.015 * sin(l * 2.5)) / 0.09, 2.0));
  let knots = smoothstep(0.30, 0.82, cloudA * 0.72 + nebN * 0.28);
  let river = (broadBand * (0.30 + 0.98 * knots) + tightBand * (0.28 + 0.58 * core)) * (1.0 - 0.78 * rift);
  let baseCol = mix(vec3f(0.38, 0.48, 0.98), vec3f(1.0, 0.86, 0.74), smoothstep(0.22, 0.84, knots + core * 0.35));
  let pinkMask = smoothstep(0.56, 0.82, nebN) * exp(-b * b / 0.024) * (1.0 - 0.5 * rift);
  let tealMask = smoothstep(0.58, 0.84, 1.0 - dustRaw * 0.6 + nebN * 0.4) * exp(-b * b / 0.032) * (1.0 - pinkMask);
  let nebulae = vec3f(1.0, 0.38, 0.68) * pinkMask * (0.30 + 0.34 * core) + vec3f(0.26, 0.82, 0.94) * tealMask * 0.14;
  let ext = exp(-0.18 / max(dir.y + 0.04, 0.04)) * smoothstep(0.01, 0.16, dir.y);
  let moonWash = 1.0 - 0.55 * pow(saturate(dot(dir, G.moonDir)), 8.0) * G.moonLit;
  return (baseCol * river * (0.58 + 0.58 * core) + nebulae) * 0.185 * mw * near * ext * moonWash;
}`,Ya=`fn skyBvColor(t: f32) -> vec3f {
  return mix(
    mix(vec3f(0.60, 0.76, 1.0), vec3f(1.0, 0.98, 0.95), smoothstep(0.0, 0.42, t)),
    vec3f(1.0, 0.70, 0.42),
    smoothstep(0.46, 1.0, t)
  );
}`,Ua=`fn starLayer(uv: vec2f, face: f32, scale: f32, thresh: f32, intensity: f32, sigma: f32, haloGain: f32, low: f32, seedOff: f32) -> vec3f {
  let g = uv * scale;
  let cell = floor(g);
  let key = cell + vec2f(face * 37.3 + seedOff, face * 19.7 - seedOff * 0.6);
  let pick = hash12(key * 1.73 + vec2f(11.3, 5.7));
  if (pick < thresh) { return vec3f(0.0); }
  let h = hash22(key);
  let normMag = (pick - thresh) / max(1.0 - thresh, 1e-4);
  let at = cell + 0.15 + 0.70 * h;
  let d = length(g - at);
  let s2 = sigma * sigma;
  let d2 = d * d;
  if (d2 > s2 * 14.0) { return vec3f(0.0); }
  let core = exp(-d2 / s2);
  let halo = exp(-d2 / (s2 * 10.0)) * haloGain * normMag * normMag;
  let tw = 1.0 + (0.06 + 0.34 * low) * (0.6 * sin(G.time * (3.2 + h.x * 4.5) + pick * 62.0) + 0.4 * sin(G.time * (5.7 + h.y * 3.8) + h.x * 41.0));
  let mag = pow(normMag, 3.1) * intensity;
  return skyBvColor(h.y) * (core + halo) * mag * max(tw, 0.35);
}`,Ja=`fn starField(dir0: vec3f) -> vec3f {
  let dir = normalize(dir0);
  if (G.stars <= 0.005 || dir.y <= 0.005) { return vec3f(0.0); }
  let a = abs(dir);
  var uv: vec2f;
  var face: f32;
  if (a.x > a.y && a.x > a.z) { uv = dir.zy / a.x; face = sign(dir.x); }
  else if (a.y > a.z) { uv = dir.xz / a.y; face = 2.0 * sign(dir.y); }
  else { uv = dir.xy / a.z; face = 3.0 * sign(dir.z); }
  let low = smoothstep(0.55, 0.02, dir.y);
  let ext = smoothstep(0.01, 0.22, dir.y) * exp(-0.16 / max(dir.y + 0.06, 0.06));
  let moonMask = smoothstep(0.9993, 0.9978, dot(dir, G.moonDir));
  let pxAng = 1.25 / max(G.vp.w, 720.0);
  let sHero = clamp(68.0 * pxAng * 0.62, 0.045, 0.090);
  let sMid  = clamp(150.0 * pxAng * 0.56, 0.065, 0.125);
  let sDust = clamp(295.0 * pxAng * 0.52, 0.095, 0.165);
  const GAL_N = vec3f(0.6428, 0.5198, 0.5620);
  let galProx = exp(-pow(dot(dir, GAL_N), 2.0) * 14.0);
  let heroVis = smoothstep(0.0, 0.52, G.stars);
  let midVis  = smoothstep(0.24, 0.82, G.stars);
  let dustVis = smoothstep(0.48, 1.0, G.stars);
  var c = vec3f(0.0);
  c += starLayer(uv, face,  68.0, 0.945, 3.6, sHero, 0.14, low,  0.0) * heroVis;
  c += starLayer(uv, face, 150.0, 0.925, 1.35, sMid, 0.00, low, 17.4) * midVis;
  if (!inReflection()) {
    c += starLayer(uv, face, 295.0, 0.900, 0.42 * (0.65 + 0.95 * galProx), sDust, 0.00, low, 43.1) * dustVis;
  }
  return c * ext * moonMask;
}`,Ka=`fn skySubstorm(t: f32, lag: f32) -> f32 {
  let cyc = 54.0;
  let u = fract((t - lag + 40.0) / cyc) * cyc;
  let onset = 1.0 - exp(-u / 1.5);
  let decay = exp(-max(u - 3.5, 0.0) / 15.0);
  let wave2 = 0.18 * (0.5 + 0.5 * sin((t - lag) * 0.08 + 1.1));
  return saturate(onset * decay * 0.88 + wave2);
}`,Xa=`fn skyAuroraFold(a: f32, tFold: f32, seed: f32, amp: f32, expan: f32) -> f32 {
  let s = seed * 37.0;
  var y = sin(a * 0.0042 + s + tFold * 0.012) * 28.0
        + sin(a * 0.0115 - s * 1.7 - tFold * 0.026) * 14.5;
  let ph = SKY_TAU * skyVn(a * 0.0042 + s * 2.3);
  y += sin(a * 0.036 - s + tFold * 0.075) * 8.5;
  y += sin(a * 0.072 + s * 3.1 + tFold * 0.14 + ph) * 5.8 * (0.45 + 0.60 * skyVn(a * 0.0095 + s)) * (0.85 + 0.30 * expan);
  return y * amp;
}`,Za=`fn skyRayComb(x: f32, cell: f32, t: f32, seed: f32, fw: f32) -> f32 {
  let invCell = 1.0 / cell;
  let ci = floor(x * invCell);
  var sum = 0.0;
  for (var j = -1; j <= 1; j++) {
    let c = ci + f32(j);
    let h = skyH11(c * 1.37 + seed);
    let centre = (c + 0.15 + 0.7 * h) * cell;
    let w = cell * (0.10 + 0.24 * skyH11(c * 2.71 + seed * 1.9));
    let ww = max(w, fw * 0.9);
    let tt = t * (0.26 + 0.48 * h) + h * 9.0;
    let tf = floor(tt);
    let fr = tt - tf;
    let amp = mix(skyH11(c * 3.1 + tf + seed), skyH11(c * 3.1 + tf + 1.0 + seed), fr * fr * (3.0 - 2.0 * fr));
    let d = (x - centre) / ww;
    sum += amp * amp * exp(-d * d) * (w / ww);
  }
  return sum;
}`,Qa=`fn skyAuroraEmission(
  along: f32,
  alt: f32,
  dist: f32,
  path: f32,
  broad: f32,
  base: f32,
  seed: f32,
  surge: f32,
  t: f32
) -> vec3f {
  let x0 = alt - base;
  if (x0 < -12.0 || x0 > 288.0) { return vec3f(0.0); }
  let s = seed * 91.7;
  let fw = max(dist * 0.0024, 0.16);
  let ax = along - t * (2.8 + 2.1 * seed) * (1.0 + 1.2 * surge);
  let fine = skyRayComb(ax, 4.8, t * (1.0 + 0.7 * surge), s, fw);
  let wide = pow(skyVn(ax * 0.075 + t * 0.18 + s + 3.0), 1.6) * 1.25;
  let bundles = smoothstep(0.12, 0.82, skyVn(ax * 0.016 + s));
  let R = (fine * 0.92 + wide * 0.88) * (0.44 + 0.86 * bundles);
  let broadside = smoothstep(0.06, 0.58, broad);
  let m = mix(1.0, 0.56 + 1.85 * R, 0.72 * mix(0.35, 1.0, broadside));
  let x = max(x0, 0.0);
  let soft = min(1.2 + dist * 0.0032, 3.6);
  let edge = smoothstep(base - 2.6 * soft, base + 1.6, alt);
  let topH = 58.0 + 100.0 * wide * (0.5 + bundles);
  let rise = 1.0 - exp(-(x + 0.5) * 0.667);
  let hemBoost = 1.0 + (1.85 + 1.35 * surge) * exp(-x * 0.357);
  let sheet = 0.82 * rise * exp(-x * 0.0217) * hemBoost;
  let streamer = rise * exp(-x / max(topH, 1.0));
  let topCap = smoothstep(285.0, 180.0, x);
  let green = edge * (sheet * (0.55 + 0.45 * m) + streamer * m * 0.48);
  let vz = (x - (126.0 + 26.0 * bundles)) * 0.0217;
  let violet = edge * exp(-vz * vz) * (0.35 + 0.65 * streamer * m) * 0.22;
  let crown = smoothstep(102.0, 168.0, x) * exp(-max(x - 168.0, 0.0) * 0.0151)
            * (0.13 + 0.19 * surge) * (0.85 + 0.15 * m);
  let pink = edge * exp(-x / (3.6 * soft)) * (0.025 + 0.13 * surge * surge) * (0.7 + 0.3 * m);
  const C_TEAL   = vec3f(0.03, 0.78, 0.62);
  const C_GREEN  = vec3f(0.06, 0.96, 0.34);
  const C_VIOLET = vec3f(0.34, 0.11, 0.92);
  const C_CROWN  = vec3f(0.78, 0.12, 0.68);
  const C_HEM    = vec3f(1.00, 0.22, 0.72);
  let bodyCol = mix(C_TEAL, C_GREEN, smoothstep(3.0, 44.0, x));
  let pSqrt = sqrt(max(path, 0.0));
  let col = (bodyCol * green + C_HEM * pink) * path
          + C_VIOLET * violet * (pSqrt * 1.45)
          + C_CROWN * crown * (sqrt(pSqrt) * 1.95);
  let patches = mix(
    0.54,
    (0.30 + 0.70 * smoothstep(0.20, 0.80, skyVn(along * 0.0058 + s + t * 0.005)))
      * smoothstep(0.16, 0.46, skyVn(along * 0.0019 + s * 3.0 + t * 0.0018)),
    broadside
  );
  let wave = 1.0 + broadside * surge * 0.72 * pow(max(sin(along * 0.016 - t * 1.05 + s), 0.0), 4.0);
  let flame = 1.0 + 0.55 * surge * pow(max(sin(x * 0.14 - t * 8.0 + SKY_TAU * skyVn(ax * 0.07 + s)), 0.0), 4.0)
            * smoothstep(5.0, 28.0, x) * smoothstep(125.0, 65.0, x);
  let flick = 0.88 + 0.12 * skyVn(along * 0.020 + t * 1.3 + s * 0.3);
  let ends = smoothstep(1450.0, 780.0, abs(along));
  let thin = mix(1.0, 0.22, (1.0 - broadside) * smoothstep(120.0, 580.0, dist));
  return col * topCap * patches * wave * flame * flick * ends * thin;
}`,es=`fn skyAuroraAlt(r: f32, dirY: f32) -> f32 {
  let u = r * (2.0 * SKY_R_EARTH * dirY + r);
  return u / (sqrt(SKY_R_EARTH * SKY_R_EARTH + u) + SKY_R_EARTH);
}`,ns=`fn skyQuadInterval(negA: f32, B: f32, c: f32, rMin: f32, rMax: f32) -> vec2f {
  if (negA < 1e-9) {
    if (abs(B) < 1e-6) {
      return select(vec2f(1.0, 0.0), vec2f(rMin, rMax), c >= 0.0);
    }
    let root = -c / B;
    return select(vec2f(rMin, min(rMax, root)), vec2f(max(rMin, root), rMax), B > 0.0);
  }
  let disc = B * B + 4.0 * negA * c;
  if (disc <= 0.0) { return vec2f(1.0, 0.0); }
  let s = sqrt(disc);
  var rLo: f32;
  var rHi: f32;
  if (B >= 0.0) {
    let denom = B + s;
    rHi = denom / (2.0 * negA);
    rLo = select(-2.0 * c / denom, 0.0, denom < 1e-8);
  } else {
    let denom = B - s;
    rLo = denom / (2.0 * negA);
    rHi = -2.0 * c / denom;
  }
  return vec2f(max(rMin, rLo), min(rMax, rHi));
}`,ts=`fn evalCurtainSpan(
  rStart: f32,
  rEnd: f32,
  dir: vec3f,
  da: f32,
  dn: f32,
  n0: f32,
  oval: f32,
  base: f32,
  seed: f32,
  foldAmp: f32,
  tFold: f32,
  surge: f32,
  t: f32
) -> vec3f {
  if (rEnd <= rStart + 0.5) { return vec3f(0.0); }
  const STEPS = 6;
  let ds = (rEnd - rStart) / f32(STEPS);
  let inv2Oval = 0.5 / oval;
  let horizLen = max(length(dir.xz), 1e-4);
  let zenithBlend = smoothstep(0.18, 0.58, dir.y);
  var r0 = rStart;
  var a0 = r0 * da;
  let flat0 = mix(0.22, 1.0, smoothstep(560.0, 140.0, abs(a0)));
  var f0 = r0 * dn - (n0 + a0 * a0 * inv2Oval + skyAuroraFold(a0, tFold, seed, foldAmp, surge) * flat0);
  var acc = vec3f(0.0);
  for (var i = 0; i < STEPS; i++) {
    let r1 = rStart + ds * f32(i + 1);
    let a1 = r1 * da;
    let flat1 = mix(0.22, 1.0, smoothstep(560.0, 140.0, abs(a1)));
    let f1 = r1 * dn - (n0 + a1 * a1 * inv2Oval + skyAuroraFold(a1, tFold, seed, foldAmp, surge) * flat1);
    let rMid = 0.5 * (r0 + r1);
    let w = 6.2 + rMid * 0.012;
    let invW = 1.0 / w;
    let df = f1 - f0;
    let x0 = f0 * invW;
    let x1 = f1 * invW;
    let s0 = x0 * inverseSqrt(1.0 + x0 * x0);
    let s1 = x1 * inverseSqrt(1.0 + x1 * x1);
    let xMid = 0.5 * (x0 + x1);
    let m2 = 1.0 + xMid * xMid;
    let rawPath = select(
      0.5 * abs(s1 - s0) * ds / max(abs(df), 1e-4),
      0.5 * (ds * invW) * inverseSqrt(m2 * m2 * m2),
      abs(df) < 1e-3 * w
    );
    if (rawPath > 0.025) {
      let w0 = 1.0 / (1.0 + x0 * x0);
      let w1 = 1.0 / (1.0 + x1 * x1);
      let uWeighted = w1 / max(w0 + w1, 1e-5);
      let crossMask = saturate(-x0 * x1 * 1.5);
      let uRoot = clamp(-f0 / select(df, 1.0, abs(df) < 1e-5), 0.0, 1.0);
      let uHit = mix(uWeighted, uRoot, crossMask);
      let rHit = mix(r0, r1, uHit);
      let altHit = skyAuroraAlt(rHit, dir.y);
      if (altHit >= base - 12.0 && altHit <= base + 288.0) {
        let maxPath = mix(3.6, 1.9, smoothstep(140.0, 680.0, rMid));
        let path = rawPath * inverseSqrt(1.0 + (rawPath / maxPath) * (rawPath / maxPath));
        let aHit = rHit * da;
        let arcSlope = aHit / oval;
        let horizBroad = abs(dn - da * arcSlope) / max(sqrt(1.0 + arcSlope * arcSlope) * horizLen, 1e-4);
        let broad = mix(horizBroad, 1.0, zenithBlend);
        acc += skyAuroraEmission(aHit, altHit, rHit, path, broad, base, seed, surge, t);
      }
    }
    r0 = r1;
    f0 = f1;
  }
  return acc;
}`,as=`fn evalAuroraCurtain(
  dir: vec3f,
  rMin: f32,
  rMax: f32,
  azRad: f32,
  n0: f32,
  bright: f32,
  base: f32,
  seed: f32,
  oval: f32,
  foldAmp: f32,
  surge: f32,
  t: f32
) -> vec3f {
  let sn = sin(azRad);
  let cs = cos(azRad);
  let north = vec2f(sn, -cs);
  let east = vec2f(cs, sn);
  let da = dot(dir.xz, east);
  let dn = dot(dir.xz, north);
  let drift = 16.0 * sin(t * 0.012 + seed * 9.0) + 9.0 * sin(t * 0.029 + seed * 4.0);
  let nPos = n0 + drift - 26.0 * surge;
  let amp = foldAmp * (1.0 + 0.32 * surge);
  let tFold = t * (0.85 + 0.45 * seed);
  let margin = 52.0 * amp + 26.0;
  let negA = da * da / (2.0 * oval);
  let B = dn;
  let C = -nPos;
  let outer = skyQuadInterval(negA, B, C + margin, rMin, rMax);
  if (outer.y <= outer.x + 0.5) { return vec3f(0.0); }
  let inner = skyQuadInterval(negA, B, C - margin, outer.x, outer.y);
  let split = inner.y > inner.x + 18.0;
  let spans = select(1, 2, split);
  var acc = vec3f(0.0);
  for (var k = 0; k < spans; k++) {
    let r0 = select(outer.x, inner.y, k == 1);
    let r1 = select(select(outer.y, inner.x, split), outer.y, k == 1);
    acc += evalCurtainSpan(r0, r1, dir, da, dn, nPos, oval, base, seed, amp, tFold, surge, t);
  }
  return acc * bright * (1.0 + 0.40 * surge);
}`,ss=`struct SkyCurtainArgs {
  az: f32,
  n0: f32,
  bright: f32,
  base: f32,
  seed: f32,
  oval: f32,
  foldAmp: f32,
  surge: f32,
}`,os=`fn skyCurtain(k: i32, push: f32, baseSurge: f32) -> SkyCurtainArgs {
  if (k == 0) { return SkyCurtainArgs(0.18, 152.0 + push, 1.12, 97.0, 0.17, 1950.0, 1.00, baseSurge * 1.00); }
  if (k == 1) { return SkyCurtainArgs(-0.40, 46.0 + push * 1.15, 0.84, 103.0, 0.43, 2150.0, 1.05, baseSurge * 0.78); }
  if (k == 2) { return SkyCurtainArgs(1.08, 198.0 + push * 0.80, 0.88, 98.0, 0.71, 2050.0, 0.96, baseSurge * 0.68); }
  return SkyCurtainArgs(2.68, 232.0 + push * 1.05, 0.72, 104.0, 0.61, 2250.0, 0.92, baseSurge * 0.52);
}`,rs=`fn auroraLight(dir0: vec3f) -> vec3f {
  let dir = normalize(dir0);
  if (G.aurora <= 0.005 || dir.y <= 0.008) { return vec3f(0.0); }
  let t = G.time;
  let reach = G.skyExtra.z;
  let push = (1.0 - reach) * 195.0;
  let baseSurge = skySubstorm(t, 0.0);
  let b = SKY_R_EARTH * dir.y;
  let b2 = b * b;
  let rMin = -b + sqrt(b2 + 88.0 * (2.0 * SKY_R_EARTH + 88.0));
  let rMax = -b + sqrt(b2 + 360.0 * (2.0 * SKY_R_EARTH + 360.0));
  var c = vec3f(0.0);
  let curtains = select(4, 0, G.aurora <= 0.0);
  for (var k = 0; k < curtains; k++) {
    let q = skyCurtain(k, push, baseSurge);
    c += evalAuroraCurtain(dir, rMin, rMax, q.az, q.n0, q.bright, q.base, q.seed, q.oval, q.foldAmp, q.surge, t);
  }
  let raw = c * G.aurora * 0.34;
  let lum = skyLuma(raw);
  let compressed = raw / (1.0 + lum * 0.28);
  let airExt = exp(-vec3f(0.11, 0.17, 0.28) / max(dir.y + 0.065, 0.065) * 0.18);
  let horizonFade = smoothstep(0.008, 0.095, dir.y);
  return compressed * airExt * horizonFade;
}`,is=`fn skyShellDist(hKm: f32, dirY: f32) -> f32 {
  let b = SKY_R_EARTH * dirY;
  return -b + sqrt(b * b + hKm * (2.0 * SKY_R_EARTH + hKm));
}`,ls=`fn evalClouds(dir: vec3f) -> SkyClouds {
  let cover = G.skyTint.w;
  if (cover <= 0.01 || dir.y <= 0.006) {
    return SkyClouds(vec3f(0.0), 0.0, 1.0);
  }
  let wind = vec2f(0.011, 0.0042) * G.time;
  let sunMu = dot(dir, G.trueSun);
  let moonMu = dot(dir, G.moonDir);
  let horizonHaze = smoothstep(0.006, 0.14, dir.y);
  let sunHighLit = smoothstep(-0.18, 0.03, G.trueSun.y);
  let sunMidLit  = smoothstep(-0.12, 0.05, G.trueSun.y);
  let sunFlat = normalize(vec2f(G.trueSun.x, G.trueSun.z) + vec2f(1e-5, 0.0));
  let level = normalize(vec2f(dir.x, dir.z) + vec2f(1e-5, 0.0));
  let towardSun = dot(level, sunFlat) * 0.5 + 0.5;
  var outCol = vec3f(0.0);
  var T = 1.0;
  let tHigh = skyShellDist(9.5, dir.y);
  let pHigh = dir.xz * tHigh * 0.022 + wind * 2.1;
  let qHigh = vec2f(pHigh.x * 0.72 + pHigh.y * 0.69, -pHigh.x * 0.69 + pHigh.y * 0.72);
  let warpH = fbm2(qHigh * vec2f(0.52, 1.75), 2);
  let cHighRaw = fbm2(qHigh * vec2f(0.85, 3.2) + vec2f(warpH * 1.15, 0.0), 3);
  let dHigh = smoothstep(0.45 - 0.14 * cover, 0.78, cHighRaw) * (0.45 + 0.55 * cover);
  if (dHigh > 0.005) {
    let aHigh = (1.0 - exp(-dHigh * 1.15)) * exp(-tHigh / 200.0) * horizonHaze * 0.74;
    let hgHigh = skyHg(sunMu, 0.60) * 1.35 + 0.30;
    let sunCirrus = G.glow * mix(vec3f(1.0, 0.44, 0.48), vec3f(1.0, 0.78, 0.44), pow(towardSun, 1.8)) * hgHigh * sunHighLit * 0.58;
    let moonCirrus = vec3f(0.56, 0.72, 0.98) * (skyHg(moonMu, 0.65) * 0.45 + 0.14) * G.moonLit * 0.11;
    let ambCirrus = mix(G.skyZenith * 0.85 + G.skyHorizon * 0.30, G.skyTint.rgb * 0.38 + G.skyHorizon * 0.34, (1.0 - G.night) * 0.55);
    let aurCirrus = vec3f(0.06, 0.38, 0.30) * G.aurora * 0.045;
    let lHigh = sunCirrus + moonCirrus + ambCirrus + aurCirrus;
    outCol = lHigh * aHigh;
    T *= 1.0 - aHigh;
  }
  let tMid = skyShellDist(3.2, dir.y);
  let pMid = dir.xz * tMid * 0.056 + wind;
  let wMid = fbm2(pMid * 0.50 + vec2f(3.7, -1.9), 2);
  let nMid = fbm2(pMid * vec2f(0.95, 1.65) + vec2f(wMid * 0.90, -wMid * 0.45), 3);
  let loMid = 0.61 - 0.36 * cover;
  let dMid = smoothstep(loMid, loMid + 0.28, nMid);
  if (dMid > 0.005) {
    var selfShadow = 0.62;
    var edgeRim = dMid * 0.55;
    if (cover > 0.22) {
      let lightHoriz = normalize(select(G.moonDir.xz, G.trueSun.xz, G.dusk < 0.55) + vec2f(1e-5, 0.0));
      let nLit = fbm2((pMid + lightHoriz * 0.28) * vec2f(0.95, 1.65) + vec2f(wMid * 0.90, -wMid * 0.45), 3);
      let dLit = smoothstep(loMid, loMid + 0.28, nLit);
      selfShadow = exp(-max(dLit, 0.0) * 2.6);
      edgeRim = saturate(dMid - dLit * 0.82) * 2.2;
    }
    let od = dMid * 2.6 / max(dir.y, 0.16);
    let aMid = (1.0 - exp(-od * 0.58)) * exp(-tMid / 72.0) * horizonHaze * 0.88;
    let silver = G.glow * vec3f(1.0, 0.72, 0.38) * (skyHg(sunMu, 0.70) * 1.2 + 0.28) * (selfShadow * 0.55 + edgeRim * 1.2) * sunMidLit * 0.74;
    let under = G.glow * vec3f(1.0, 0.40, 0.28) * pow(towardSun, 1.45) * (0.22 + 0.78 * selfShadow)
              * smoothstep(-0.15, 0.03, G.trueSun.y) * (1.0 - smoothstep(0.06, 0.38, dir.y)) * 0.58;
    let moonEdge = vec3f(0.68, 0.82, 1.0) * (skyHg(moonMu, 0.70) * 0.55 + 0.12) * (selfShadow * 0.5 + edgeRim * 0.95) * G.moonLit * 0.15;
    let bodyAmb = mix(G.skyZenith * 0.58 + G.skyHorizon * 0.16, G.skyTint.rgb * 0.22 + G.skyZenith * 0.52, (1.0 - G.night) * 0.55)
                * (0.28 + 0.72 * selfShadow);
    let aurRim = vec3f(0.05, 0.34, 0.26) * (0.30 + 0.70 * selfShadow) * G.aurora * 0.055;
    let lMid = silver + under + moonEdge + bodyAmb + aurRim;
    outCol = lMid * aMid + outCol * (1.0 - aMid);
    T *= 1.0 - aMid;
  }
  let alpha = 1.0 - T;
  let unpremul = outCol / max(alpha, 1e-4);
  return SkyClouds(unpremul, alpha, T);
}`,cs=`fn skyFull(dir0: vec3f) -> vec3f {
  let dir = normalize(dir0);
  var c = skyColor(dir) + skyCrepuscular(dir);
  var celestial = sunDisc(dir) + moonDisc(dir);
  if (dir.y > 0.004) {
    let mw = milkyWay(dir);
    let st = starField(dir);
    let aur = auroraLight(dir);
    let aurVeil = 1.0 / (1.0 + skyLuma(aur) * 2.8);
    celestial += (mw + st) * aurVeil + aur;
  }
  let cl = evalClouds(dir);
  let scatterThrough = celestial * mix(cl.through, 1.0, 0.14 * (1.0 - cl.alpha));
  return mix(c, cl.col, cl.alpha) + scatterThrough;
}`,gn=`fn onWalk(xz: vec2f) -> f32 {
  let edge = 1.6 + 0.25 * noise2(vec2f(xz.y * 0.8, 3.0));
  let along = abs(xz.y - G.palace.y);
  let straight = (1.0 - smoothstep(edge - 0.25, edge, abs(xz.x))) * (1.0 - smoothstep(70.0, 73.0, along)) * smoothstep(32.0, 36.0, -xz.y + 70.0);
  var dApp = segDist(xz, vec2f(-13.2, 61.2), vec2f(-6.27, 53.30));
  dApp = min(dApp, segDist(xz, vec2f(-6.27, 53.30), vec2f(-3.1, 49.7)));
  dApp = min(dApp, segDist(xz, vec2f(-3.1, 49.7), vec2f(0.2, 44.0)));
  dApp = min(dApp, segDist(xz, vec2f(0.2, 44.0), vec2f(0.65, 37.0)));
  dApp = min(dApp, segDist(xz, vec2f(0.65, 37.0), vec2f(1.45, 30.2)));
  let approach = 1.0 - smoothstep(1.65, 2.05, dApp);
  return max(straight, approach);
}`,ht=`fn lanternPools(xz: vec2f) -> f32 {
  let along = xz.y - G.palace.y;
  if (abs(xz.x) > 14.0 || abs(along) > 80.0 || abs(along) < 28.0) { return 0.0; }
  let k0 = floor(along / LANTERN_STEP) * LANTERN_STEP;
  return lanternPair(xz.x, along, k0) + lanternPair(xz.x, along, k0 + LANTERN_STEP);
}`,gt=`fn lanternPair(x: f32, along: f32, k: f32) -> f32 {
  if (abs(k) < 36.0 || abs(k) > 70.0 || abs(k - 50.25) < 3.0) { return 0.0; }
  let da = distance(vec2f(x, along), vec2f(LANTERN_X, k));
  let db = distance(vec2f(x, along), vec2f(-LANTERN_X, k));
  return 0.9 / (1.0 + da * da * 0.5) + 0.9 / (1.0 + db * db * 0.5);
}`,fs=`@vertex fn vsGround(@builtin(vertex_index) vi: u32) -> GOut {
  let quad = vi / 6u;
  let corner = vi % 6u;
  let cells = GRID - 1u;
  let qx = quad % cells;
  let qz = quad / cells;
  let gx = qx + ((26u >> corner) & 1u);
  let gz = qz + ((52u >> corner) & 1u);
  let t = vec2f(f32(gx), f32(gz)) / f32(cells) * 2.0 - 1.0;
  let xz = CENTRE + vec2f(warp(t.x), warp(t.y));
  let p = vec3f(xz.x, terrainHeight(xz), xz.y);
  var o: GOut;
  o.world = p;
  o.pos = clipAt(p);
  return o;
}`,ps=`fn groundNormal(xz: vec2f) -> vec3f {
  let e = 0.35;
  let hx = terrainHeight(xz + vec2f(e, 0.0)) - terrainHeight(xz - vec2f(e, 0.0));
  let hz = terrainHeight(xz + vec2f(0.0, e)) - terrainHeight(xz - vec2f(0.0, e));
  return normalize(vec3f(-hx, 2.0 * e, -hz));
}`,ds=`fn meadowAlbedo(xz: vec2f) -> vec3f {
  let meadowPatch = fbm2(xz * 0.035, 4);
  let fine = noise2(xz * 0.6);
  var c = mix(vec3f(0.10, 0.17, 0.035), vec3f(0.20, 0.25, 0.06), meadowPatch);
  c = mix(c, vec3f(0.30, 0.25, 0.08), smoothstep(0.62, 0.8, meadowPatch) * 0.6);
  return c * (0.85 + 0.3 * fine);
}`,ms=`@fragment fn fsGround(i: GOut) -> @location(0) vec4f {
  let p = i.world;
  if (clipBelowWater(p)) { discard; }
  let xz = p.xz;
  let n = groundNormal(xz);
  let shore = lagoonSdf(xz);
  var albedo = meadowAlbedo(xz);
  var rough = 0.95;
  let grounds = groundsMask(xz);
  albedo = mix(albedo, vec3f(0.16, 0.22, 0.07) * (0.9 + 0.2 * noise2(xz * 0.4)), grounds * 0.6);
  let onPath = onWalk(xz);
  let gravel = vec3f(0.42, 0.37, 0.3) * (0.8 + 0.35 * noise2(xz * 9.0)) * (0.9 + 0.2 * noise2(xz * 1.3));
  albedo = mix(albedo, gravel, onPath);
  let wing = 1.0 - smoothstep(4.2, 4.8, wingDist(xz));
  let slabs = abs(fract(xz / 1.4) - 0.5);
  let joint = smoothstep(0.46, 0.49, max(slabs.x, slabs.y));
  albedo = mix(albedo, vec3f(0.5, 0.45, 0.37) * (0.9 + 0.15 * hash12(floor(xz / 1.4))) * (1.0 - 0.3 * joint), wing);
  rough = mix(rough, 0.8, wing);
  let wet = 1.0 - smoothstep(0.0, 2.5, shore);
  albedo = mix(albedo, vec3f(0.12, 0.1, 0.07), wet);
  if (p.y < G.waterY) { albedo = vec3f(0.08, 0.075, 0.05) * (0.8 + 0.4 * noise2(xz * 0.7)); }
  let vis = select(1.0, sunShadow(p, n), dot(n, G.sunDir) > 0.0);
  var c = albedo * (G.sunColor * saturate(dot(n, G.sunDir)) * vis + ambient(n));
  if (G.night > 0.0) {
    c += albedo * LAMP * lanternPools(xz) * G.night;
  }
  if (G.palace.w > 0.0 && distance(xz, G.palace.xy) < 160.0) { c += projectionTake(albedo) * projectedLight(p, n) * G.palace.w; }
  return vec4f(haze(c, p), 1.0);
}`,us=`@vertex fn vsSky(@builtin(vertex_index) vi: u32) -> SOut {
  let uv = vec2f(f32((vi << 1u) & 2u), f32(vi & 2u));
  var o: SOut;
  o.pos = vec4f(uv * 2.0 - 1.0, 0.0, 1.0);
  return o;
}`,vs=`@fragment fn fsSky(i: SOut) -> @location(0) vec4f {
  let dir = viewRay(viewUV(i.pos));
  return vec4f(skyFull(dir), 1.0);
}`,kn=R({id:"worlds/eric-palace-lagoon/shaders/ground.wgsl",label:"ground",code:Ia+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(2) var samp_linear: sampler;
@group(0) @binding(3) var samp_repeat: sampler;
@group(0) @binding(5) var samp_shadow: sampler_comparison;
fn fromEye(p: vec3f) -> vec3f { return (p - frame.camPos) - frame.camLo; }
fn clipAt(p: vec3f) -> vec4f { return frame.viewProjRel * vec4f(fromEye(p), 1.0); }
`+hn+`
`+Da+`
@group(1) @binding(0) var<uniform> G: Globals;
@group(1) @binding(1) var shadowMap: texture_depth_2d;
`+K+`
`+Qn+`
`+te+`
`+en+`
`+pe+`
`+de+`
`+Le+`
`+Ge+`
`+Ae+`
`+Me+`
`+Te+`
const SKY_PI = 3.14159265;
const SKY_TAU = 6.28318531;
const SKY_R_EARTH = 6360.0;
`+V+`
fn skyH11(x: f32) -> f32 {
  var p = fract(x * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}
`+Fa+`
fn skyLuma(c: vec3f) -> f32 {
  return dot(c, vec3f(0.2126, 0.7152, 0.0722));
}
`+N+`
`+qa+`
`+Ha+`
`+$a+`
`+Wa+`
`+Va+`
`+Na+`
`+Ya+`
`+Ua+`
`+Ja+`
`+Ka+`
`+Xa+`
`+Za+`
`+Qa+`
`+es+`
`+ns+`
`+ts+`
`+as+`
`+ss+`
`+os+`
`+rs+`
struct SkyClouds {
  col: vec3f,
  alpha: f32,
  through: f32,
}
`+is+`
`+ls+`
`+cs+`
`+Y+`
`+me+`
fn ambient(n: vec3f) -> vec3f {
  return mix(G.ambGround, G.ambSky, n.y * 0.5 + 0.5);
}
const LAMP = vec3f(1.0, 0.66, 0.36);
fn clipBelowWater(p: vec3f) -> bool { return frame.user.x > 0.5 && p.y < G.waterY - 0.02; }
fn inReflection() -> bool { return frame.user.x > 0.5; }
fn viewUV(pos: vec4f) -> vec2f { return (pos.xy - G.vp.xy) / max(G.vp.zw, vec2f(1.0)); }
`+gn+`
const LANTERN_STEP = 7.0;
const LANTERN_X = 3.6;
`+ht+`
`+gt+`
`+re+`
@group(3) @binding(0) var<storage, read> projectors: array<Projector>;
@group(3) @binding(1) var projectorImage: texture_2d_array<f32>;
@group(3) @binding(2) var projectorDepth: texture_depth_2d_array;
const PROJ_MAX = 16u;
const PROJ_TAU = 6.28318531;
fn projectorCount() -> u32 { return min(arrayLength(&projectors), PROJ_MAX); }
`+xe+`
fn projectorUV(ndc: vec2f) -> vec2f { return ndc * vec2f(0.5, -0.5) + 0.5; }
`+ke+`
`+Se+`
`+Pe+`
`+je+`
fn projectionTake(albedo: vec3f) -> vec3f {
  return mix(albedo, vec3f(dot(albedo, vec3f(0.333))), 0.5) * 1.1;
}
override GRID: u32 = 384u;
const CENTRE = vec2f(10.0, -14.0);
const REACH = 1100.0;
fn warp(t: f32) -> f32 { return REACH * (0.13 * t + 0.87 * t * t * t); }
struct GOut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
}
`+fs+`
`+ps+`
`+ds+`
`+ms+`
struct SOut { @builtin(position) pos: vec4f }
`+us+`
`+vs,files:["worlds/eric-palace-lagoon/shaders/ground.wgsl","worlds/eric-palace-lagoon/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-palace-lagoon/shaders/sky.wgsl","packages/core/src/rooms/projection/light.wgsl"],runs:[1,2,4,17,2,22,21,2,29,25,2,34,26,2,38,27,2,41,28,2,84,29,2,87,32,1,7,60,1,37,70,1,52,87,1,71,95,1,80,100,1,86,109,1,96,122,1,111,132,1,122,136,1,127,137,1,129,140,1,133,146,3,15,149,3,20,153,3,25,159,3,32,164,3,38,167,3,43,170,3,48,175,3,55,178,3,60,183,3,67,188,3,74,194,3,82,201,3,91,206,3,99,214,3,109,219,3,116,239,3,138,261,3,162,265,3,167,276,3,179,285,3,189,289,3,195,298,3,205,302,3,211,306,3,216,311,3,223,319,3,232,322,3,236,325,3,240,328,3,244,332,3,250,336,3,255,338,3,258,342,3,263,346,3,269,353,3,277,372,3,297,375,3,301,381,3,308,384,3,312,388,3,317,390,3,320,393,3,324,401,3,339,409,3,348,418,3,359,437,3,379,450,3,393,454,3,398,457,3,402,459,3,405,468,3,415,474,3,422,479,3,428,484,3,434,494,3,445,496,3,448,498,3,451,502,3,456,526,3,481,547,3,503,551,3,508,557,3,515,560,3,520,572,3,533,573,3,535,579,3,542,591,3,555,596,3,561,616,3,582,621,3,588,624,3,592,626,3,595,627,3,597,637,3,608,647,3,620,648,3,622,649,3,624,650,3,626,651,3,628,653,3,631,656,3,635,660,3,640,664,3,645,665,3,649,670,3,655,673,3,659,677,3,665,682,3,671,686,3,676,691,3,682,695,3,687,700,3,693,702,3,697,719,3,716,728,3,726,735,3,734,737,3,737,745,3,746,748,3,750,752,3,756,754,3,760,755,3,763,763,3,773,767,1,143,774,1,153,797,1,191,798,1,193,799,1,195,800,1,197,801,1,201,805,1,206,813,1,215,815,1,218,821,1,225,822,1,227,827,4,21,843,4,38,846,4,42,848,4,45,849,4,48,853,4,54,854,4,57,856,4,60,861,4,66,870,4,77,884,4,92,887,4,96,889,4,100,898,4,110,905,4,119,911,4,127,914,0,8,917,0,13,918,0,15,922,0,20,928,0,27,938,0,38,944,0,46,951,0,54,959,0,63,961,0,66,964,0,70,969,0,76,974,0,82,977,0,86,980,0,91],reflect:{structs:{Frame:E,Globals:H,SkyCurtainArgs:$,SkyClouds:W,Projector:oe,GOut:Ba,SOut:{name:"SOut",size:16,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"}]}},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},projectors:{name:"projectors",group:3,binding:0,kind:"storage",type:"array<Projector,0>",elemStruct:"Projector",access:"read"},shadowMap:{name:"shadowMap",group:1,binding:1,kind:"texture",type:"texture_depth_2d",texture:{dim:"2d",sample:"depth",multisampled:!1}},projectorImage:{name:"projectorImage",group:3,binding:1,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},projectorDepth:{name:"projectorDepth",group:3,binding:2,kind:"texture",type:"texture_depth_2d_array",texture:{dim:"2d-array",sample:"depth",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vsGround",stage:"vertex",resources:["G","frame"],overrides:["GRID"]},{name:"vsSky",stage:"vertex",resources:[],overrides:[]},{name:"fsGround",stage:"fragment",resources:["frame","G","shadowMap","samp_shadow","projectors","projectorDepth","projectorImage","samp_linear","samp_repeat"],overrides:[],targets:1,targetLocations:[0]},{name:"fsSky",stage:"fragment",resources:["G","frame"],overrides:[],targets:1,targetLocations:[0]}],overrides:{GRID:{type:"u32"}}}}),hs={name:"BOut",size:64,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"world",offset:16,size:12,type:"vec3f"},{name:"n",offset:32,size:12,type:"vec3f"},{name:"col",offset:48,size:12,type:"vec3f"},{name:"t",offset:60,size:4,type:"f32"}]},gs=`struct Frame {
  _p0: mat4x4f,
  _p1: mat4x4f,
  _p2: mat4x4f,
  _p3: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f, time: f32,
  camFwd: vec3f, _p10: f32,
  _p11: vec3f, _p12: f32,
  _p13: vec3f, _p14: u32,
  _p15: vec2f, _p16: vec2f,
  _p17: vec2f, _p18: f32, _p19: f32,
  _p20: vec4f,
  _p21: vec4f,
  viewProjRel: mat4x4f,
  _p23: mat4x4f,
  _p24: mat4x4f,
  camLo: vec3f,
}`,yt=`struct Globals {
  sunDir: vec3f,
  waterY: f32,
  sunColor: vec3f,
  time: f32,
  skyZenith: vec3f,
  haze: f32,
  skyHorizon: vec3f,
  _p7: f32,
  ambSky: vec3f,
  dusk: f32,
  ambGround: vec3f,
  night: f32,
  lagoon: vec4f,
  _p13: vec4f,
  lightViewProj: mat4x4f,
  trueSun: vec3f,
  aurora: f32,
  glow: vec3f,
  _p18: f32,
  moonDir: vec3f,
  moonLit: f32,
  palace: vec4f,
  skyTint: vec4f,
}`,ys=`struct BOut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
  @location(1) n: vec3f,
  @location(2) col: vec3f,
  @location(3) t: f32,
}`,xs=`fn windAt(xz: vec2f, t: f32) -> vec2f {
  let gust = fbm2(xz * 0.045 - vec2f(t * 0.32, t * 0.06), 3);
  let flutter = noise2(xz * 0.9 + vec2f(t * 1.7, 0.0)) - 0.5;
  return vec2f(0.35, 0.12) * (0.25 + 1.5 * gust) + vec2f(flutter, -flutter * 0.6) * 0.18;
}`,_s=`fn _weft_orig_vs(vi: u32, ii: u32) -> BOut {
  let eye = frame.camPos.xz;
  let base = floor(eye / CELL) - f32(SIDE / 2u);
  let cell = base + vec2f(f32(ii % SIDE), f32(ii / SIDE));
  let jitter = hash22(cell * 1.31 + 7.0);
  let xz = (cell + jitter) * CELL;
  let rel = xz - eye;
  if (HOLE > 0.0 && max(abs(rel.x), abs(rel.y)) < HOLE) { return collapsed(); }
  let reach = f32(SIDE) * CELL * 0.5;
  let fade = select(1.0, 1.0 - smoothstep(reach * 0.6, reach * 0.98, length(rel)), FADES);
  if (fade <= 0.0) { return collapsed(); }
  if (onWalk(xz) > 0.05 || podiumDist(xz) < 0.3 || wingDist(xz) < 5.0) { return collapsed(); }
  let shore = lagoonSdf(xz);
  if (shore < 1.6 + jitter.x * 1.5) { return collapsed(); }
  let ground = terrainHeight(xz);
  let to = vec3f(xz.x, ground, xz.y) - frame.camPos;
  if (dot(to, frame.camFwd) < -1.5) { return collapsed(); }
  let h0 = hash12(cell + 3.7);
  let meadowPatch = fbm2(xz * 0.07, 3);
  let height = HEIGHT * (0.45 + 0.9 * meadowPatch + 0.35 * h0) * mix(0.25, 1.0, fade) * (0.6 + 0.4 * smoothstep(1.5, 6.0, shore));
  let flowerPick = hash12(cell * 0.73 + 11.0);
  let flowers = smoothstep(0.55, 0.75, fbm2(xz * 0.05 + 30.0, 3));
  let isFlower = flowerPick < 0.035 + 0.09 * flowers;
  let yaw = h0 * 6.2832;
  let face = vec2f(cos(yaw), sin(yaw));
  let side = vec2f(-face.y, face.x);
  let k = min(vi / 2u, 3u);
  let t = f32(k) / 3.0;
  let s = select(select(-1.0, 1.0, (vi & 1u) == 1u), 0.0, vi >= 6u);
  var w = WIDTH * (1.0 - t * 0.75) * (0.8 + 0.5 * h0);
  if (isFlower && k == 2u) { w = 0.028; }
  let wind = windAt(xz, G.time) * (0.6 + 0.6 * hash12(cell + 9.1));
  let lean = (wind + (jitter - 0.5) * 0.3) * height * pow(t, 1.6);
  let droop = dot(lean, lean) / max(height, 0.05) * 0.4;
  let p = vec3f(xz.x + side.x * w * s + lean.x, ground + height * t - droop, xz.y + side.y * w * s + lean.y);
  var o: BOut;
  o.world = p;
  o.pos = clipAt(p);
  o.n = normalize(vec3f(face.x, 0.6 + t, face.y) + vec3f(side.x, 0.0, side.y) * s * 0.45);
  var col = mix(vec3f(0.03, 0.06, 0.012), vec3f(0.11, 0.19, 0.035), t);
  col = mix(col, vec3f(0.27, 0.24, 0.07), smoothstep(0.55, 0.85, meadowPatch) * t * 0.7);
  col *= 0.8 + 0.4 * h0;
  if (isFlower && k >= 2u) {
    col = select(vec3f(0.36, 0.2, 0.85), vec3f(1.0, 0.36, 0.03), hash12(cell + 5.5) < 0.6) * select(0.7, 1.0, k == 3u);
  }
  o.col = col;
  o.t = t;
  return o;
}`,ws=`@fragment fn fs(i: BOut) -> @location(0) vec4f {
  let p = i.world;
  var n = normalize(i.n);
  let v = normalize(frame.camPos - p);
  if (dot(n, v) < 0.0) { n = -n; n.y = abs(n.y); }
  let l = G.sunDir;
  let vis = sunShadow(p, vec3f(0.0, 1.0, 0.0));
  let diff = saturate(dot(n, l)) * 0.75 + 0.25;
  let through = pow(saturate(dot(-v, l)), 3.0) * 0.5 * i.t;
  let ao = mix(0.35, 1.0, i.t);
  var c = i.col * (G.sunColor * vis * (diff + through) + ambient(n) * ao);
  c += G.sunColor * vis * pow(saturate(dot(reflect(-l, n), v)), 18.0) * 0.06 * i.t;
  if (G.night > 0.0) { c += i.col * LAMP * lanternPools(p.xz) * G.night * (0.5 + 0.8 * i.t); }
  return vec4f(haze(c, p), 1.0);
}`,bs="@vertex fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> BOut { var _wo = _weft_orig_vs(vi, ii); _wo.pos = _weft_ibias(_wo.pos, ii); return _wo; }",Sn=R({id:"worlds/eric-palace-lagoon/shaders/grass.wgsl",label:"grass",code:gs+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(5) var samp_shadow: sampler_comparison;
fn fromEye(p: vec3f) -> vec3f { return (p - frame.camPos) - frame.camLo; }
fn clipAt(p: vec3f) -> vec4f { return frame.viewProjRel * vec4f(fromEye(p), 1.0); }
`+yt+`
@group(1) @binding(0) var<uniform> G: Globals;
@group(1) @binding(1) var shadowMap: texture_depth_2d;
`+K+`
`+Qn+`
`+te+`
`+en+`
`+pe+`
`+de+`
`+Le+`
`+Ge+`
`+Ae+`
`+Me+`
`+Te+`
const SKY_PI = 3.14159265;
`+V+`
`+N+`
`+Y+`
`+me+`
fn ambient(n: vec3f) -> vec3f {
  return mix(G.ambGround, G.ambSky, n.y * 0.5 + 0.5);
}
const LAMP = vec3f(1.0, 0.66, 0.36);
`+gn+`
const LANTERN_STEP = 7.0;
const LANTERN_X = 3.6;
`+ht+`
`+gt+`
override CELL: f32 = 0.16;
override SIDE: u32 = 256u;
override HOLE: f32 = 0.0;
override WIDTH: f32 = 0.032;
override HEIGHT: f32 = 0.55;
override FADES: bool = true;
`+ys+`
fn collapsed() -> BOut {
  var o: BOut;
  o.pos = vec4f(0.0, 0.0, -1.0, 1.0);
  return o;
}
`+xs+`
`+_s+`
`+ws+`
override WEFT_INST_BIAS: f32 = 0.0;
`+Z+`
`+bs,files:["worlds/eric-palace-lagoon/shaders/grass.wgsl","worlds/eric-palace-lagoon/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-palace-lagoon/shaders/sky.wgsl"],runs:[1,2,4,17,2,22,21,2,29,23,2,34,24,2,38,25,2,41,26,1,7,50,1,32,53,1,37,63,1,52,80,1,71,88,1,80,93,1,86,102,1,96,115,1,111,125,1,122,129,1,127,130,1,129,133,1,133,139,3,15,140,3,20,144,3,43,147,3,48,152,3,55,155,3,60,160,3,67,165,3,74,171,3,82,178,3,91,183,3,99,191,3,109,196,1,143,203,1,153,226,1,191,227,1,201,231,1,206,239,1,215,241,1,218,247,1,225,248,1,227,253,0,7,255,0,10,258,0,14,259,0,16,266,0,24,271,0,31,276,0,37,287,0,49,290,0,53,293,0,57,302,0,68,311,0,78,314,0,82,319,0,88,325,0,95,333,0,104,337,0,109,340,0,113],reflect:{structs:{Frame:E,Globals:H,SkyCurtainArgs:$,SkyClouds:W,BOut:hs},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},shadowMap:{name:"shadowMap",group:1,binding:1,kind:"texture",type:"texture_depth_2d",texture:{dim:"2d",sample:"depth",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs",stage:"vertex",resources:["frame","G"],overrides:["WEFT_INST_BIAS","CELL","SIDE","HOLE","FADES","HEIGHT","WIDTH"]},{name:"fs",stage:"fragment",resources:["frame","G","shadowMap","samp_shadow"],overrides:[],targets:1,targetLocations:[0]}],overrides:{CELL:{type:"f32"},SIDE:{type:"u32"},HOLE:{type:"f32"},WIDTH:{type:"f32"},HEIGHT:{type:"f32"},FADES:{type:"bool"},WEFT_INST_BIAS:{type:"f32"}}}}),zs={name:"WOut",size:32,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"world",offset:16,size:12,type:"vec3f"}]},ks=`struct Frame {
  _p0: mat4x4f,
  _p1: mat4x4f,
  _p2: mat4x4f,
  _p3: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f, time: f32,
  _p9: vec3f, _p10: f32,
  _p11: vec3f, _p12: f32,
  _p13: vec3f, _p14: u32,
  _p15: vec2f, _p16: vec2f,
  _p17: vec2f, _p18: f32, _p19: f32,
  _p20: vec4f,
  _p21: vec4f,
  viewProjRel: mat4x4f,
  _p23: mat4x4f,
  _p24: mat4x4f,
  camLo: vec3f,
}`,Ss=`struct Globals {
  sunDir: vec3f,
  waterY: f32,
  sunColor: vec3f,
  time: f32,
  skyZenith: vec3f,
  haze: f32,
  skyHorizon: vec3f,
  _p7: f32,
  ambSky: vec3f,
  dusk: f32,
  ambGround: vec3f,
  night: f32,
  lagoon: vec4f,
  vp: vec4f,
  lightViewProj: mat4x4f,
  trueSun: vec3f,
  aurora: f32,
  glow: vec3f,
  _p18: f32,
  moonDir: vec3f,
  moonLit: f32,
  palace: vec4f,
  skyTint: vec4f,
}`,Ps=`@vertex fn vs(@builtin(vertex_index) vi: u32) -> WOut {
  let u = f32((26u >> vi) & 1u);
  let v = f32((52u >> vi) & 1u);
  let lo = min(G.lagoon.xy - G.lagoon.zw - 8.0, vec2f(-26.0, 14.0));
  let hi = max(G.lagoon.xy + G.lagoon.zw + 8.0, vec2f(52.0, 38.0));
  let p = vec3f(mix(lo.x, hi.x, u), G.waterY, mix(lo.y, hi.y, v));
  var o: WOut;
  o.world = p;
  o.pos = clipAt(p);
  return o;
}`,js=`fn swell(xz: vec2f, t: f32, d: vec2f, f: f32, a: f32, sp: f32) -> vec2f {
  return d * cos(dot(xz, d) * f + t * sp) * f * a;
}`,Ls=`fn waterNormal(xz: vec2f, t: f32, dist: f32) -> vec3f {
  var g = swell(xz, t, vec2f(0.94, 0.34), 0.55, 0.022, 0.7);
  g += swell(xz, t, vec2f(0.62, -0.78), 0.9, 0.014, 0.95);
  g += swell(xz, t, vec2f(-0.2, 0.98), 1.6, 0.009, 1.3);
  g += swell(xz, t, vec2f(0.99, -0.12), 2.7, 0.006, 1.7);
  let fine = 1.0 - smoothstep(20.0, 120.0, dist);
  let e = 0.15;
  let q = xz * 2.2 + vec2f(t * 0.6, t * 0.25);
  let nx = noise2(q + vec2f(e, 0.0)) - noise2(q - vec2f(e, 0.0));
  let nz = noise2(q + vec2f(0.0, e)) - noise2(q - vec2f(0.0, e));
  let gust = smoothstep(0.35, 0.8, fbm2(xz * 0.03 - vec2f(t * 0.05, 0.0), 2));
  g += vec2f(nx, nz) * (0.05 + 0.12 * gust) * fine;
  return normalize(vec3f(-g.x, 1.0, -g.y));
}`,Gs=`@fragment fn fs(i: WOut) -> @location(0) vec4f {
  let p = i.world;
  let to = p - frame.camPos;
  let dist = length(to);
  let v = -to / max(dist, 1e-3);
  let n = waterNormal(p.xz, G.time, dist);
  let depth = max(G.waterY - terrainHeight(p.xz), 0.0);
  let dims = vec2f(textureDimensions(refl));
  let off = n.xz * vec2f(1.0, -1.0) * G.vp.w * 0.07 / (1.0 + dist * 0.02);
  let lo = G.vp.xy + 0.5;
  let hi = G.vp.xy + G.vp.zw - 0.5;
  let px = clamp(i.pos.xy + off, lo, hi);
  var mirrored = textureSampleLevel(refl, samp_linear, px / dims, 0.0).rgb;
  let r = reflect(-v, n);
  mirrored = select(skyColor(vec3f(r.x, max(r.y, 0.01), r.z)), mirrored, dot(mirrored, vec3f(1.0)) > 1e-4);
  let cosv = max(dot(n, v), 0.0);
  let absorb = exp(-depth * vec3f(1.1, 0.55, 0.62) / max(cosv, 0.2));
  let bed = vec3f(0.07, 0.065, 0.04) * (G.sunColor * 0.5 + ambient(vec3f(0.0, 1.0, 0.0)));
  let deep = vec3f(0.012, 0.045, 0.04) * (G.sunColor * 0.35 + G.ambSky * 1.4);
  let body = mix(deep, bed, absorb);
  let fres = 0.02 + 0.98 * pow(1.0 - cosv, 5.0);
  var c = mix(body, mirrored, saturate(fres * 1.1 + 0.08));
  let vis = sunShadow(p, vec3f(0.0, 1.0, 0.0));
  let spec = pow(saturate(dot(r, G.sunDir)), 900.0) * 60.0 + pow(saturate(dot(r, G.sunDir)), 90.0) * 0.6;
  c += G.sunColor * spec * vis;
  let shallow = smoothstep(0.0, 0.12, depth);
  c = mix(bed * 1.2, c, shallow);
  return vec4f(haze(c, p), 1.0);
}`,As=R({id:"worlds/eric-palace-lagoon/shaders/water.wgsl",label:"water",code:ks+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(2) var samp_linear: sampler;
@group(0) @binding(5) var samp_shadow: sampler_comparison;
fn fromEye(p: vec3f) -> vec3f { return (p - frame.camPos) - frame.camLo; }
fn clipAt(p: vec3f) -> vec4f { return frame.viewProjRel * vec4f(fromEye(p), 1.0); }
`+Ss+`
@group(1) @binding(0) var<uniform> G: Globals;
@group(1) @binding(1) var shadowMap: texture_depth_2d;
`+K+`
`+te+`
`+en+`
`+pe+`
`+de+`
`+Le+`
`+Ge+`
`+Ae+`
`+Me+`
`+Te+`
const SKY_PI = 3.14159265;
`+V+`
`+N+`
`+Y+`
`+me+`
fn ambient(n: vec3f) -> vec3f {
  return mix(G.ambGround, G.ambSky, n.y * 0.5 + 0.5);
}
@group(2) @binding(0) var refl: texture_2d<f32>;
struct WOut { @builtin(position) pos: vec4f, @location(0) world: vec3f }
`+Ps+`
`+js+`
`+Ls+`
`+Gs,files:["worlds/eric-palace-lagoon/shaders/water.wgsl","worlds/eric-palace-lagoon/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-palace-lagoon/shaders/sky.wgsl"],runs:[1,2,4,17,2,22,21,2,29,24,2,34,25,2,38,26,2,41,27,1,7,51,1,32,54,1,37,59,1,52,76,1,71,84,1,80,89,1,86,98,1,96,111,1,111,121,1,122,125,1,127,126,1,129,129,1,133,135,3,15,136,3,20,140,3,43,143,3,48,148,3,55,151,3,60,156,3,67,161,3,74,167,3,82,174,3,91,179,3,99,187,3,109,192,1,143,199,1,153,222,0,7,223,0,10,224,0,12,227,0,16,235,0,25,238,0,30,239,0,32,243,0,37,252,0,47,259,0,56,266,0,64,267,0,67,272,0,73,274,0,76,277,0,80],reflect:{structs:{Frame:E,Globals:H,SkyCurtainArgs:$,SkyClouds:W,WOut:zs},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},shadowMap:{name:"shadowMap",group:1,binding:1,kind:"texture",type:"texture_depth_2d",texture:{dim:"2d",sample:"depth",multisampled:!1}},refl:{name:"refl",group:2,binding:0,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs",stage:"vertex",resources:["G","frame"],overrides:[]},{name:"fs",stage:"fragment",resources:["frame","G","refl","samp_linear","shadowMap","samp_shadow"],overrides:[],targets:1,targetLocations:[0]}],overrides:{}}}),Ms={name:"LOut",size:48,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"world",offset:16,size:12,type:"vec3f"},{name:"n",offset:32,size:12,type:"vec3f"},{name:"glass",offset:44,size:4,type:"u32"}]},Ts={name:"HOut",size:32,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"q",offset:16,size:8,type:"vec2f"},{name:"k",offset:24,size:4,type:"f32"}]},xt=`struct Frame {
  _p0: mat4x4f,
  _p1: mat4x4f,
  _p2: mat4x4f,
  _p3: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f, time: f32,
  _p9: vec3f, _p10: f32,
  camRight: vec3f, _p12: f32,
  camUp: vec3f, _p14: u32,
  _p15: vec2f, _p16: vec2f,
  _p17: vec2f, _p18: f32, _p19: f32,
  _p20: vec4f,
  user: vec4f,
  viewProjRel: mat4x4f,
  _p23: mat4x4f,
  _p24: mat4x4f,
  camLo: vec3f,
}`,Os=`fn lanternFoot(i: u32) -> vec3f {
  let side = select(-LANTERN_X, LANTERN_X, (i & 1u) == 1u);
  let slot = i / 2u;
  var k: f32;
  if (slot < 1u) { k = 42.0; } else if (slot < 4u) { k = 49.0 + 7.0 * f32(slot); } else { k = -(42.0 + 7.0 * f32(slot - 4u)); }
  let xz = vec2f(side, G.palace.y + k);
  if (lagoonSdf(xz) < 1.5 || onWalk(xz) > 0.1) { return vec3f(xz.x, -50.0, xz.y); }
  return vec3f(xz.x, terrainHeight(xz), xz.y);
}`,Rs=`struct LOut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
  @location(1) n: vec3f,
  @location(2) @interpolate(flat) glass: u32,
}`,Cs=`fn _weft_orig_vs(vi: u32, ii: u32) -> LOut {
  let foot = lanternFoot(ii);
  var local: vec3f;
  var nl: vec3f;
  var glass = 0u;
  if (vi < GLOBE_VERTS) {
    let q = vi / 6u;
    let c = vi % 6u;
    let gx = q % SEG + ((26u >> c) & 1u);
    let gy = q / SEG + ((52u >> c) & 1u);
    let lon = f32(gx) / f32(SEG) * 6.2831853;
    let lat = (f32(gy) / f32(RINGS) - 0.5) * 3.14159265;
    let s = vec3f(cos(lat) * cos(lon), sin(lat), cos(lat) * sin(lon));
    local = s * GLOBE_R + vec3f(0.0, POST_H + GLOBE_R * 0.8, 0.0);
    nl = s;
    glass = 1u;
  } else {
    let k = vi - GLOBE_VERTS;
    let face = (k % 36u) / 6u;
    let corner = k % 6u;
    let u = f32((26u >> corner) & 1u) * 2.0 - 1.0;
    let v = f32((52u >> corner) & 1u) * 2.0 - 1.0;
    let axisN = face / 2u;
    let sgn = select(-1.0, 1.0, (face & 1u) == 1u);
    var cube: vec3f;
    if (axisN == 0u) { cube = vec3f(sgn, u, v); } else if (axisN == 1u) { cube = vec3f(u, sgn, v); } else { cube = vec3f(u, v, sgn); }
    let y01 = cube.y * 0.5 + 0.5;
    let w = mix(0.06, 0.035, y01);
    local = vec3f(cube.x * w, y01 * POST_H, cube.z * w);
    nl = vec3f(select(0.0, cube.x, axisN == 0u), select(0.0, cube.y, axisN == 1u), select(0.0, cube.z, axisN == 2u));
  }
  var o: LOut;
  o.world = foot + local;
  o.n = nl;
  o.glass = glass;
  o.pos = clipAt(o.world);
  return o;
}`,Es=`@fragment fn fs(i: LOut) -> @location(0) vec4f {
  let p = i.world;
  if (clipBelowWater(p)) { discard; }
  let n = normalize(i.n);
  let v = normalize(frame.camPos - p);
  if (i.glass == 1u) {
    let lit = LAMP * (0.6 + 3.4 * pow(saturate(dot(n, v)), 1.5)) * G.night * 1.4;
    let day = ambient(n) * 0.5 + G.sunColor * saturate(dot(n, G.sunDir)) * 0.2;
    return vec4f(haze(lit + day, p), 1.0);
  }
  let bronze = vec3f(0.11, 0.075, 0.045);
  var c = bronze * (G.sunColor * saturate(dot(n, G.sunDir)) * sunShadow(p, n) + ambient(n));
  c += G.sunColor * ggx(n, v, G.sunDir, 0.4, vec3f(0.5, 0.36, 0.22));
  c += bronze * LAMP * G.night * 2.0 * smoothstep(POST_H - 0.6, POST_H, p.y - terrainHeight(p.xz));
  return vec4f(haze(c, p), 1.0);
}`,Bs=`fn _weft_orig_vsHalo(vi: u32, ii: u32) -> HOut {
  let at = lanternFoot(ii) + vec3f(0.0, POST_H + GLOBE_R * 0.8, 0.0);
  let u = f32((26u >> vi) & 1u) * 2.0 - 1.0;
  let v = f32((52u >> vi) & 1u) * 2.0 - 1.0;
  let s = 0.9;
  var o: HOut;
  o.pos = clipAt(at + (frame.camRight * u + frame.camUp * v) * s);
  o.q = vec2f(u, v);
  o.k = G.night * (0.85 + 0.15 * noise2(vec2f(G.time * 2.3, f32(ii) * 7.1)));
  return o;
}`,Is=`@fragment fn fsHalo(i: HOut) -> @location(0) vec4f {
  let r2 = dot(i.q, i.q);
  let g = exp(-r2 * 7.0) * 0.6 + exp(-r2 * 2.2) * 0.12;
  return vec4f(LAMP * g * i.k * smoothstep(1.0, 0.8, r2), 0.0);
}`,Ds="@vertex fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> LOut { var _wo = _weft_orig_vs(vi, ii); _wo.pos = _weft_ibias(_wo.pos, ii); return _wo; }",_t="@vertex fn vsHalo(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> HOut { var _wo = _weft_orig_vsHalo(vi, ii); _wo.pos = _weft_ibias(_wo.pos, ii); return _wo; }",Pn=R({id:"worlds/eric-palace-lagoon/shaders/lanterns.wgsl",label:"lanterns",code:xt+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(5) var samp_shadow: sampler_comparison;
fn fromEye(p: vec3f) -> vec3f { return (p - frame.camPos) - frame.camLo; }
fn clipAt(p: vec3f) -> vec4f { return frame.viewProjRel * vec4f(fromEye(p), 1.0); }
`+yt+`
@group(1) @binding(0) var<uniform> G: Globals;
@group(1) @binding(1) var shadowMap: texture_depth_2d;
`+K+`
`+te+`
`+pe+`
`+de+`
`+Le+`
`+Ge+`
`+Ae+`
`+Me+`
`+Te+`
const SKY_PI = 3.14159265;
`+V+`
`+N+`
`+Y+`
`+me+`
fn ambient(n: vec3f) -> vec3f {
  return mix(G.ambGround, G.ambSky, n.y * 0.5 + 0.5);
}
`+Be+`
const LAMP = vec3f(1.0, 0.66, 0.36);
fn clipBelowWater(p: vec3f) -> bool { return frame.user.x > 0.5 && p.y < G.waterY - 0.02; }
`+gn+`
const LANTERN_X = 3.6;
const SEG = 10u;
const RINGS = 6u;
const GLOBE_VERTS = 360u;
const POST_H = 1.15;
const GLOBE_R = 0.17;
`+Os+`
`+Rs+`
`+Cs+`
`+Es+`
struct HOut { @builtin(position) pos: vec4f, @location(0) q: vec2f, @location(1) k: f32 }
`+Bs+`
`+Is+`
override WEFT_INST_BIAS: f32 = 0.0;
`+Z+`
`+Ds+`
`+_t,files:["worlds/eric-palace-lagoon/shaders/lanterns.wgsl","worlds/eric-palace-lagoon/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-palace-lagoon/shaders/sky.wgsl"],runs:[1,2,4,17,2,22,21,2,29,23,2,34,24,2,38,25,2,41,26,1,7,50,1,32,53,1,37,58,1,52,64,1,71,72,1,80,77,1,86,86,1,96,99,1,111,109,1,122,113,1,127,114,1,129,117,1,133,123,3,15,124,3,20,128,3,43,131,3,48,136,3,55,139,3,60,144,3,67,149,3,74,155,3,82,162,3,91,167,3,99,175,3,109,180,1,143,187,1,153,224,1,191,225,1,193,226,1,201,230,1,206,238,1,216,239,0,6,241,0,9,244,0,14,250,0,21,253,0,25,259,0,32,276,0,50,297,0,72,303,0,79,310,0,87,313,0,92,322,0,102,330,0,111],reflect:{structs:{Frame:E,Globals:H,SkyCurtainArgs:$,SkyClouds:W,LOut:Ms,HOut:Ts},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},shadowMap:{name:"shadowMap",group:1,binding:1,kind:"texture",type:"texture_depth_2d",texture:{dim:"2d",sample:"depth",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs",stage:"vertex",resources:["G","frame"],overrides:["WEFT_INST_BIAS"]},{name:"vsHalo",stage:"vertex",resources:["G","frame"],overrides:["WEFT_INST_BIAS"]},{name:"fs",stage:"fragment",resources:["frame","G","shadowMap","samp_shadow"],overrides:[],targets:1,targetLocations:[0]},{name:"fsHalo",stage:"fragment",resources:[],overrides:[],targets:1,targetLocations:[0]}],overrides:{WEFT_INST_BIAS:{type:"f32"}}}}),[ee,ne]=ae.at,sn=55,jn=6,Ln=140,Fs=12,Ce=Math.PI/180,Ee=(s,e,n)=>[ee+s*Math.cos(e*Ce),n,ne+s*Math.sin(e*Ce)],qs={kind:"cylinder",axis:[ee,ne],repeats:8,foot:0,height:24},Hs={kind:"throw"},yn=[1,.94,.86],Gn=20.5,An=s=>Ee(16.5,s,It.archCrown+2.5),qe=(s,e)=>({stations:[{at:Ee(15.2,s,Gn),aim:An(s+25)},{at:Ee(15.5,s+12,Gn+1),aim:An(s+37)}],fovY:58*Ce,level:.85,tint:yn,haze:.18,programs:e,mapping:Hs}),He=(s,e,n,t)=>({stations:[{at:Ee(s,e,n),aim:[ee,15,ne]},{at:Ee(s+3,e+9,n+2),aim:[ee,14,ne]}],fovY:44*Ce,level:1.1,tint:yn,haze:1,programs:t,mapping:qs}),$e=(s,e,n,t)=>({stations:[{at:s,aim:[ee+e,6,ne+n]},{at:[s[0]+4,s[1]+1.5,s[2]+3*Math.sign(n)],aim:[ee+e+5,6,ne+n+3*Math.sign(n)]}],fovY:50*Ce,level:.9,tint:yn,haze:.8,programs:t,mapping:{kind:"throw"}}),mn=[qe(-30,[4,0,3,4,7]),qe(60,[0,3,7,0]),qe(150,[3,7,0,6]),qe(240,[7,0,3,4]),He(44,62,15,[2,6,5,3]),He(46,-8,17,[6,3,2,5]),He(44,188,15,[5,2,6,3]),He(44,250,15,[3,5,6,2]),$e([ee+18,12,ne+46],-14,58,[1,0,7,1]),$e([ee+30,12,ne+58],8,76,[0,7,1,0]),$e([ee+18,12,ne-46],-14,-58,[7,1,0,7]),$e([ee+30,12,ne-58],8,-76,[0,1,7,0])],$s=mn.length,Mn=s=>{const e=Math.min(1,Math.max(0,s));return e*e*(3-2*e)},Tn=(s,e,n)=>[s[0]+(e[0]-s[0])*n,s[1]+(e[1]-s[1])*n,s[2]+(e[2]-s[2])*n];function Ws(s,e){for(let n=0;n<mn.length&&n<s.capacity;n++){const t=mn[n],a=s.projectors[n],l=n*13.7,i=e+l,o=Math.floor(i/sn),r=i-o*sn,f=t.programs.length;a.program=t.programs[(o%f+f)%f],a.nextProgram=t.programs[((o+1)%f+f)%f],a.blend=Mn((r-(sn-jn))/jn),a.blend>=1&&(a.program=a.nextProgram,a.blend=0),a.seed=n*.618034%1;const p=e+n*23.1,d=Math.floor(p/Ln),m=Mn((p-d*Ln)/Fs),h=t.stations[d%2],g=t.stations[(d+1)%2];a.position=Tn(h.at,g.at,m),a.target=Tn(h.aim,g.aim,m),a.fovY=t.fovY;const w=Math.hypot(a.target[0]-a.position[0],a.target[1]-a.position[1],a.target[2]-a.position[2]);a.power=t.level*(w*w+4)/100,a.tint=t.tint,a.haze=t.haze,a.occlude=!0,a.body=!0,a.mapping=t.mapping}}const Vs={name:"PathUniforms",size:32,align:16,fields:[{name:"player",offset:0,size:16,type:"vec4f"},{name:"meta",offset:16,size:16,type:"vec4f"}]},Ns={name:"PathHalo",size:32,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"col",offset:16,size:16,type:"vec4f"}]},Ys={name:"VOut",size:96,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"world",offset:16,size:12,type:"vec3f"},{name:"n",offset:32,size:12,type:"vec3f"},{name:"uv",offset:48,size:8,type:"vec2f"},{name:"col",offset:64,size:12,type:"vec3f"},{name:"mat",offset:76,size:4,type:"u32"},{name:"extra",offset:80,size:4,type:"f32"}]},Us={name:"HOut",size:48,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"q",offset:16,size:8,type:"vec2f"},{name:"col",offset:32,size:12,type:"vec3f"}]},Js=`struct Frame {
  viewProj: mat4x4f,
  _p1: mat4x4f,
  _p2: mat4x4f,
  _p3: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f, time: f32,
  _p9: vec3f, _p10: f32,
  camRight: vec3f, _p12: f32,
  camUp: vec3f, _p14: u32,
  _p15: vec2f, _p16: vec2f,
  _p17: vec2f, _p18: f32, _p19: f32,
  _p20: vec4f,
  user: vec4f,
  viewProjRel: mat4x4f,
  _p23: mat4x4f,
  _p24: mat4x4f,
  camLo: vec3f,
}`,wt=`struct Globals {
  sunDir: vec3f,
  waterY: f32,
  sunColor: vec3f,
  time: f32,
  skyZenith: vec3f,
  haze: f32,
  skyHorizon: vec3f,
  _p7: f32,
  ambSky: vec3f,
  dusk: f32,
  ambGround: vec3f,
  night: f32,
  _p12: vec4f,
  _p13: vec4f,
  lightViewProj: mat4x4f,
  trueSun: vec3f,
  aurora: f32,
  glow: vec3f,
  _p18: f32,
  moonDir: vec3f,
  moonLit: f32,
  palace: vec4f,
  skyTint: vec4f,
}`,Ks=`struct VOut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
  @location(1) n: vec3f,
  @location(2) uv: vec2f,
  @location(3) col: vec3f,
  @location(4) @interpolate(flat) mat: u32,
  @location(5) extra: f32,
}`,Xs=`@vertex fn vs(@builtin(vertex_index) vi: u32) -> VOut {
  let b = vi * 8u;
  var o: VOut;
  o.world = vec3f(bitcast<f32>(verts[b]), bitcast<f32>(verts[b + 1u]), bitcast<f32>(verts[b + 2u]));
  o.uv = vec2f(bitcast<f32>(verts[b + 3u]), bitcast<f32>(verts[b + 4u]));
  o.n = octDecode(unpack2x16snorm(verts[b + 5u]));
  let cm = verts[b + 6u];
  o.col = vec3f(f32(cm & 255u), f32((cm >> 8u) & 255u), f32((cm >> 16u) & 255u)) / 255.0;
  o.mat = (cm >> 24u) & 255u;
  o.extra = bitcast<f32>(verts[b + 7u]);
  o.pos = clipAtFacing(o.world, o.n);
  return o;
}`,Zs=`@vertex fn vsShadow(@builtin(vertex_index) vi: u32) -> @builtin(position) vec4f {
  let b = vi * 8u;
  return clipAt(vec3f(bitcast<f32>(verts[b]), bitcast<f32>(verts[b + 1u]), bitcast<f32>(verts[b + 2u])));
}`,Qs=`fn azulejoPattern(uv: vec2f) -> vec4f {
  let q = vec2f((uv.x - 0.5) * 1.15, uv.y * 1.15);
  let cell = fract(q) - 0.5;
  let id = floor(q);
  let a = abs(cell);
  let p = vec2f(max(a.x, a.y), min(a.x, a.y));
  let dSq = max(p.x, p.y) - 0.30;
  let dRot = (p.x + p.y) * 0.7071068 - 0.30;
  let star = min(dSq, dRot);
  let inStar = 1.0 - smoothstep(-0.025, 0.025, star);
  let innerOct = 1.0 - smoothstep(-0.025, 0.025, max(dSq, dRot) + 0.11);
  let grout = smoothstep(0.055, 0.008, abs(star));
  let border = smoothstep(0.38, 0.46, abs(uv.x - 0.5));
  let tileHash = hash12(id + vec2f(11.3, 5.7));
  return vec4f(inStar, innerOct, saturate(grout + border * 0.7), tileHash);
}`,eo=`@fragment fn fs(i: VOut) -> @location(0) vec4f {
  let p = i.world;
  if (clipBelowWater(p)) { discard; }
  let n = normalize(i.n);
  let v = normalize(frame.camPos - p);
  let l = G.sunDir;
  let ndl = dot(n, l);
  let vis = select(1.0, sunShadow(p, n), ndl > 0.0);
  let m = i.mat;
  var albedo = i.col;
  var rough = 0.72;
  var f0 = vec3f(0.04);
  var emit = vec3f(0.0);
  if (m == MAT_WOOD) {
    let grainA = noise2(vec2f(i.uv.x * 16.0 + p.y * 0.7, i.uv.y * 4.5 + p.x * 1.1));
    let grainB = noise2(vec2f(p.x * 5.0 + p.z * 2.0, p.z * 7.0 + p.y * 3.0));
    let grain = 0.88 + 0.18 * grainA + 0.08 * grainB;
    albedo *= grain;
    rough = 0.58;
    f0 = vec3f(0.045);
  } else if (m == MAT_BRASS) {
    rough = 0.28;
    f0 = albedo;
  } else if (m == MAT_WASHI) {
    let glowK = 0.40 + 0.60 * G.night;
    let flicker = 0.92 + 0.08 * sin(G.time * 3.1 + i.extra * 5.0);
    let core = 0.65 + 1.8 * pow(saturate(dot(n, v)), 1.3);
    emit = vec3f(1.0, 0.66, 0.28) * glowK * flicker * core * 1.45;
    rough = 0.85;
  } else if (m == MAT_FOLIAGE) {
    albedo *= 0.88 + 0.24 * noise2(p.xz * 7.0 + p.y * 4.0);
    rough = 0.88;
  } else if (m == MAT_TERRACOTTA) {
    albedo *= 0.92 + 0.16 * noise2(p.xz * 5.0 + p.y * 6.0);
    rough = 0.80;
  } else if (m == MAT_INLAY) {
    albedo *= 0.94 + 0.12 * noise2(p.xz * 6.0);
    rough = 0.36;
    f0 = vec3f(0.07);
  } else if (m == MAT_GLOW) {
    let pulse = 0.78 + 0.22 * sin(G.time * 2.2 + i.extra * 3.0 - p.y * 0.25);
    emit = i.col * (1.25 + 1.15 * G.night) * pulse;
    rough = 0.2;
  } else if (m == MAT_AZULEJO) {
    let az = azulejoPattern(i.uv);
    let inStar = az.x;
    let innerOct = az.y;
    let grout = az.z;
    let th = az.w;
    let ivory = vec3f(0.84, 0.77, 0.64);
    let cobalt = vec3f(0.08, 0.20, 0.52);
    let turquoise = vec3f(0.09, 0.52, 0.56);
    let terracotta = vec3f(0.64, 0.27, 0.14);
    let honeyGold = vec3f(0.88, 0.64, 0.22);
    let starFill = mix(cobalt, turquoise, smoothstep(0.35, 0.75, th));
    var tile = mix(ivory, starFill, inStar);
    tile = mix(tile, mix(terracotta, honeyGold, 0.4), innerOct * 0.85);
    albedo = mix(tile, honeyGold, grout * 0.75);
    rough = mix(0.22, 0.40, grout);
    f0 = mix(vec3f(0.08), vec3f(0.65, 0.50, 0.20), grout);
    let nearPortal = smoothstep(16.0, 26.2, p.y);
    let wave = pow(0.5 + 0.5 * sin(i.uv.y * 2.2 - G.time * 2.2), 4.0);
    let guideCol = mix(vec3f(1.0, 0.74, 0.30), vec3f(0.24, 0.90, 0.95), nearPortal * 0.75);
    emit = guideCol * grout * (0.14 + 0.55 * wave) * (0.35 + 0.85 * nearPortal + 0.35 * G.night);
    if (P.player.w > 0.5) {
      let dp = length(p - P.player.xyz);
      let footGlow = exp(-dp * dp * 0.20);
      emit += mix(vec3f(1.0, 0.78, 0.34), vec3f(0.28, 0.92, 0.96), nearPortal * 0.6) * footGlow * (0.18 + 0.55 * grout);
    }
  }
  let diff = G.sunColor * saturate(ndl) * vis + ambient(n);
  var c = albedo * diff + G.sunColor * vis * ggx(n, v, l, rough, f0);
  if (m == MAT_WOOD || m == MAT_INLAY || m == MAT_TERRACOTTA || m == MAT_AZULEJO) {
    c += projectionTake(albedo) * projectedLight(p, n) * G.palace.w;
    if (G.night > 0.0) {
      c += albedo * LAMP * (0.28 * G.night);
    }
  }
  c += emit;
  return vec4f(haze(c, p), 1.0);
}`,no=`fn _weft_orig_vsHalo(vi: u32, ii: u32) -> HOut {
  let h = halos[ii];
  let u = f32((26u >> vi) & 1u) * 2.0 - 1.0;
  let v = f32((52u >> vi) & 1u) * 2.0 - 1.0;
  let s = 1.05 * h.col.w;
  var o: HOut;
  o.pos = clipAt(h.pos.xyz + (frame.camRight * u + frame.camUp * v) * s);
  o.q = vec2f(u, v);
  let flicker = 0.86 + 0.14 * sin(G.time * 2.7 + h.pos.w * 4.3);
  let strength = (0.34 + 0.78 * G.night) * flicker;
  o.col = h.col.rgb * strength;
  return o;
}`,to=`@fragment fn fsHalo(i: HOut) -> @location(0) vec4f {
  let r2 = dot(i.q, i.q);
  if (r2 > 1.0) { discard; }
  let g = exp(-r2 * 6.5) * 0.55 + exp(-r2 * 2.0) * 0.14;
  return vec4f(i.col * g * smoothstep(1.0, 0.72, r2), 0.0);
}`,We=R({id:"worlds/eric-palace-lagoon/path/path.wgsl",label:"path",code:Js+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(2) var samp_linear: sampler;
@group(0) @binding(3) var samp_repeat: sampler;
@group(0) @binding(5) var samp_shadow: sampler_comparison;
fn fromEye(p: vec3f) -> vec3f { return (p - frame.camPos) - frame.camLo; }
fn clipAt(p: vec3f) -> vec4f { return frame.viewProjRel * vec4f(fromEye(p), 1.0); }
`+vn+`
fn clipAtFacing(p: vec3f, n: vec3f) -> vec4f { return clipRelFacing(fromEye(p), n); }
`+wt+`
@group(1) @binding(0) var<uniform> G: Globals;
@group(1) @binding(1) var shadowMap: texture_depth_2d;
`+K+`
`+te+`
const SKY_PI = 3.14159265;
`+V+`
`+N+`
`+Y+`
`+me+`
fn ambient(n: vec3f) -> vec3f {
  return mix(G.ambGround, G.ambSky, n.y * 0.5 + 0.5);
}
`+Be+`
const LAMP = vec3f(1.0, 0.66, 0.36);
fn clipBelowWater(p: vec3f) -> bool { return frame.user.x > 0.5 && p.y < G.waterY - 0.02; }
`+re+`
@group(3) @binding(0) var<storage, read> projectors: array<Projector>;
@group(3) @binding(1) var projectorImage: texture_2d_array<f32>;
@group(3) @binding(2) var projectorDepth: texture_depth_2d_array;
const PROJ_MAX = 16u;
const PROJ_TAU = 6.28318531;
fn projectorCount() -> u32 { return min(arrayLength(&projectors), PROJ_MAX); }
`+xe+`
fn projectorUV(ndc: vec2f) -> vec2f { return ndc * vec2f(0.5, -0.5) + 0.5; }
`+ke+`
`+Se+`
`+Pe+`
`+je+`
fn projectionTake(albedo: vec3f) -> vec3f {
  return mix(albedo, vec3f(dot(albedo, vec3f(0.333))), 0.5) * 1.1;
}
struct PathUniforms {
  player: vec4f,
}
struct PathHalo {
  pos: vec4f,
  col: vec4f,
}
@group(2) @binding(0) var<storage, read> verts: array<u32>;
@group(2) @binding(1) var<uniform> P: PathUniforms;
@group(2) @binding(2) var<storage, read> halos: array<PathHalo>;
const MAT_WOOD = 0u;
const MAT_BRASS = 1u;
const MAT_WASHI = 2u;
const MAT_FOLIAGE = 3u;
const MAT_TERRACOTTA = 4u;
const MAT_AZULEJO = 5u;
const MAT_GLOW = 6u;
const MAT_INLAY = 7u;
`+Ks+`
`+vt+`
`+Xs+`
`+Zs+`
`+Qs+`
`+eo+`
struct HOut {
  @builtin(position) pos: vec4f,
  @location(0) q: vec2f,
  @location(1) col: vec3f,
}
`+no+`
`+to+`
override WEFT_INST_BIAS: f32 = 0.0;
`+Z+`
`+_t,files:["worlds/eric-palace-lagoon/path/path.wgsl","worlds/eric-palace-lagoon/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-palace-lagoon/shaders/sky.wgsl","packages/core/src/rooms/projection/light.wgsl"],runs:[1,2,4,17,2,22,21,2,29,25,2,34,26,2,38,27,2,41,28,2,55,34,1,7,58,1,32,61,1,37,66,1,52,72,3,15,73,3,20,77,3,43,80,3,48,85,3,55,88,3,60,93,3,67,98,3,74,104,3,82,111,3,91,116,3,99,124,3,109,129,1,143,136,1,153,173,1,191,174,1,193,175,4,21,191,4,38,194,4,42,196,4,45,197,4,48,201,4,54,202,4,57,204,4,60,209,4,66,218,4,77,232,4,92,235,4,96,237,4,100,246,4,110,253,4,119,259,4,127,262,0,7,264,0,10,269,0,16,272,0,20,280,0,29,289,0,39,296,0,47,309,0,61,313,0,70,319,0,77,322,0,81,329,0,89,338,0,99,342,0,104,343,0,106,373,0,137,378,0,143,383,0,149,389,0,157,393,0,163,399,0,171,410,0,184,415,0,190,428,0,204,434,0,211],reflect:{structs:{Frame:E,Globals:H,SkyCurtainArgs:$,SkyClouds:W,Projector:oe,PathUniforms:Vs,PathHalo:Ns,VOut:Ys,HOut:Us},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},P:{name:"P",group:2,binding:1,kind:"uniform",type:"PathUniforms",struct:"PathUniforms"},projectors:{name:"projectors",group:3,binding:0,kind:"storage",type:"array<Projector,0>",elemStruct:"Projector",access:"read"},verts:{name:"verts",group:2,binding:0,kind:"storage",type:"array<u32,0>",elem:"u32",access:"read"},halos:{name:"halos",group:2,binding:2,kind:"storage",type:"array<PathHalo,0>",elemStruct:"PathHalo",access:"read"},shadowMap:{name:"shadowMap",group:1,binding:1,kind:"texture",type:"texture_depth_2d",texture:{dim:"2d",sample:"depth",multisampled:!1}},projectorImage:{name:"projectorImage",group:3,binding:1,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},projectorDepth:{name:"projectorDepth",group:3,binding:2,kind:"texture",type:"texture_depth_2d_array",texture:{dim:"2d-array",sample:"depth",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs",stage:"vertex",resources:["verts","frame"],overrides:[]},{name:"vsShadow",stage:"vertex",resources:["verts","frame"],overrides:[]},{name:"vsHalo",stage:"vertex",resources:["halos","frame","G"],overrides:["WEFT_INST_BIAS"]},{name:"fs",stage:"fragment",resources:["frame","G","shadowMap","samp_shadow","P","projectors","projectorDepth","projectorImage","samp_linear","samp_repeat"],overrides:[],targets:1,targetLocations:[0]},{name:"fsHalo",stage:"fragment",resources:[],overrides:[],targets:1,targetLocations:[0]}],overrides:{WEFT_INST_BIAS:{type:"f32"}}}}),ao={color:{srcFactor:"one",dstFactor:"one",operation:"add"},alpha:{srcFactor:"zero",dstFactor:"one",operation:"add"}};function so(s){const{kit:e,scene:n,refl:t,shadow:a,world:l,projection:i}=s;let o=null,r=null,f=null,p=0,d=0;const m=e.storage({label:"lagoon.path.none",size:96}),h=e.storage({label:"lagoon.path.noidx",size:12,usage:["index","copy-dst"]}),g=new fe(()=>o??m),w=new fe(()=>f??m),z=()=>p>0,A=()=>d>0,S=e.uniforms(We.structs.PathUniforms,"lagoon.path.params");S.set({player:[0,-1e3,0,0],meta:[0,0,0,0]});const P={buffer:new fe(()=>r??h),format:"uint32"},D={...l,...i.bindings,verts:g,P:S,halos:w},Q={...l,P:S,halos:w},B=[];B.push(a.draw(We,{label:"lagoon.path.shadow",vertex:"vsShadow",fragment:null,indices:P,bind:{verts:g},count:()=>p,cull:"none",enabled:z}));for(const[c,y]of[[t,"refl"],[n,"main"]])B.push(c.draw(We,{label:`lagoon.path.${y}`,vertex:"vs",fragment:"fs",indices:P,bind:D,count:()=>p,cull:"none",phase:"opaque",depthLayer:"detail",enabled:z})),B.push(c.draw(We,{label:`lagoon.path.halos.${y}`,vertex:"vsHalo",fragment:"fsHalo",bind:Q,count:6,instances:()=>d,cull:"none",depthWrite:!1,blend:ao,phase:"glow",enabled:A}));const ue=Dt.take().then(c=>c??Rt(()=>import("./mesh-BXYtbCtz.js"),__vite__mapDeps([0,1,2,3,4,5])).then(y=>y.buildPathMesh())).then(c=>{o=e.storage({label:"lagoon.path.verts",size:c.verts.byteLength,usage:["storage","copy-dst"],data:new Uint8Array(c.verts)}),r=e.storage({label:"lagoon.path.idx",size:c.indices.byteLength,usage:["index","copy-dst"],data:c.indices});const y=new Float32Array(Math.max(1,c.lanterns.length)*8);c.lanterns.forEach((b,I)=>{y.set([b.pos[0],b.pos[1],b.pos[2],b.phase,b.tint[0],b.tint[1],b.tint[2],b.scale],I*8)}),f=e.storage({label:"lagoon.path.halos",size:y.byteLength,usage:["storage","copy-dst"],data:y}),d=c.lanterns.length,p=c.count});return{ready:Promise.all([ue,...B.map(c=>c.ready())]).then(()=>{}),frame(c){const y=c.player;S.set({player:y?[y[0],y[1],y[2],1]:[0,-1e3,0,0],meta:[d,0,0,0]})}}}const oo={name:"Species",size:128,align:16,fields:[{name:"leaf",offset:0,size:12,type:"vec3f"},{name:"glowLeaves",offset:12,size:4,type:"f32"},{name:"lit",offset:16,size:12,type:"vec3f"},{name:"gloss",offset:28,size:4,type:"f32"},{name:"through",offset:32,size:12,type:"vec3f"},{name:"moss",offset:44,size:4,type:"f32"},{name:"bark",offset:48,size:12,type:"vec3f"},{name:"height",offset:60,size:4,type:"f32"},{name:"bloom",offset:64,size:12,type:"vec3f"},{name:"farCards",offset:76,size:4,type:"f32"},{name:"glow",offset:80,size:12,type:"vec3f"},{name:"trunkVerts",offset:92,size:4,type:"f32"},{name:"tipGlow",offset:96,size:12,type:"vec3f"},{name:"reach",offset:108,size:4,type:"f32"},{name:"bound",offset:112,size:16,type:"vec4f"}]},ro={name:"Tree",size:32,align:16,fields:[{name:"p",offset:0,size:12,type:"vec3f"},{name:"s",offset:12,size:4,type:"f32"},{name:"cs",offset:16,size:4,type:"f32"},{name:"sn",offset:20,size:4,type:"f32"},{name:"sy",offset:24,size:4,type:"f32"},{name:"seed",offset:28,size:4,type:"f32"},{name:"woods",offset:0,size:0,type:"bool"}]},io={name:"LOut",size:128,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"world",offset:16,size:12,type:"vec3f"},{name:"n",offset:32,size:12,type:"vec3f"},{name:"uv",offset:48,size:8,type:"vec2f"},{name:"info",offset:64,size:16,type:"vec4u"},{name:"shade",offset:80,size:16,type:"vec4f"},{name:"fog",offset:96,size:16,type:"vec4f"},{name:"proj",offset:112,size:12,type:"vec3f"}]},lo={name:"Corner",size:96,align:16,fields:[{name:"ok",offset:0,size:0,type:"bool"},{name:"lp",offset:0,size:12,type:"vec3f"},{name:"kind",offset:12,size:4,type:"u32"},{name:"layer",offset:16,size:4,type:"u32"},{name:"uv",offset:24,size:8,type:"vec2f"},{name:"n",offset:32,size:12,type:"vec3f"},{name:"sway",offset:44,size:4,type:"f32"},{name:"ao",offset:48,size:4,type:"f32"},{name:"lobe",offset:64,size:12,type:"vec3f"},{name:"lw",offset:76,size:4,type:"f32"},{name:"along",offset:80,size:4,type:"f32"},{name:"lobeR",offset:84,size:4,type:"f32"}]},co={name:"BOut",size:96,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"world",offset:16,size:12,type:"vec3f"},{name:"n",offset:32,size:12,type:"vec3f"},{name:"uv",offset:48,size:8,type:"vec2f"},{name:"shade",offset:64,size:16,type:"vec4f"},{name:"proj",offset:80,size:12,type:"vec3f"}]},fo={name:"SOut",size:32,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"uv",offset:16,size:8,type:"vec2f"},{name:"layer",offset:24,size:4,type:"u32"}]},po=`struct Frame {
  viewProj: mat4x4f,
  _p1: mat4x4f,
  proj: mat4x4f,
  _p3: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f, time: f32,
  _p9: vec3f, _p10: f32,
  _p11: vec3f, _p12: f32,
  _p13: vec3f, _p14: u32,
  _p15: vec2f, _p16: vec2f,
  _p17: vec2f, _p18: f32, _p19: f32,
  _p20: vec4f,
  user: vec4f,
  viewProjRel: mat4x4f,
  _p23: mat4x4f,
  _p24: mat4x4f,
  camLo: vec3f,
}`,mo=`struct Species {
  leaf: vec3f,
  glowLeaves: f32,
  lit: vec3f,
  gloss: f32,
  through: vec3f,
  moss: f32,
  bark: vec3f,
  height: f32,
  bloom: vec3f,
  farCards: f32,
  glow: vec3f,
  trunkVerts: f32,
  tipGlow: vec3f,
  reach: f32,
  bound: vec4f,
}`,uo=`fn treeAt(ii: u32) -> Tree {
  let a = trees[ii * 2u];
  let b = trees[ii * 2u + 1u];
  return Tree(a.xyz, a.w, cos(b.x), sin(b.x), b.y, b.z, b.w > 0.5);
}`,vo=`fn place(T: Tree, l: vec3f) -> vec3f {
  return T.p + vec3f(l.x * T.cs - l.z * T.sn, l.y * T.sy, l.x * T.sn + l.z * T.cs) * T.s;
}`,ho=`fn notSeen(T: Tree) -> bool {
  let c = T.p + vec3f(0.0, S.bound.x * T.s * T.sy, 0.0);
  let r = S.bound.y * T.s * max(1.0, T.sy);
  if (S.reach > 0.0 && distance(c, frame.camPos) > S.reach + r) { return true; }
  let q = clipAt(c);
  let k = r * max(abs(frame.proj[0][0]), abs(frame.proj[1][1]));
  return q.w < -r || q.x < -q.w - k || q.x > q.w + k || q.y < -q.w - k || q.y > q.w + k;
}`,go=`fn farness(T: Tree) -> f32 {
  if (T.woods) { return 1.0; }
  let d = distance(T.p, frame.camPos) / max(T.s, 0.3);
  var f = smoothstep(S.bound.z, S.bound.w, d);
  if (S.reach > 0.0) { f = max(f, smoothstep(S.reach * 0.7, S.reach, distance(T.p, frame.camPos))); }
  return f;
}`,yo=`fn lobeOf(T: Tree, id: f32, c: vec3f) -> vec4f {
  let h = hash12(vec2f(id * 7.13 + 1.0, T.seed * 91.7));
  let m = 0.9 + 0.2 * fract(h * 7.31);
  return vec4f(c.x * m, c.y, c.z * m, 0.82 + 0.36 * h);
}`,xo=`fn windPush(T: Tree, w: f32, lobe: f32, vi: u32, leafy: bool) -> vec3f {
  let t = G.time;
  let H = S.height * T.s;
  let g = gust(T.p.xz, t);
  let sw = sin(t * 1.1 + T.seed * 6.28) * 0.6 + sin(t * 2.7 + T.seed * 11.0) * 0.25;
  let bend = w * w * H * 0.011 * g * (0.65 + 0.45 * sw);
  var d = vec3f(WIND_DIR.x * bend, -bend * 0.12, WIND_DIR.y * bend);
  if (lobe >= 0.0) {
    let rock = sin(t * 1.7 + lobe * 2.3 + T.seed * 6.28) * 0.018 * H * w * g;
    d += vec3f(WIND_DIR.x * rock - WIND_DIR.y * rock * 0.5, rock * 0.35, WIND_DIR.y * rock + WIND_DIR.x * rock * 0.5);
  }
  if (leafy) {
    d.y += sin(t * 7.0 + f32(vi) * 1.7) * 0.035 * w * g;
  }
  return d;
}`,_o=`fn droneLight(p: vec3f, n: vec3f) -> vec3f {
  if (G.palace.w <= 0.0 || distance(p.xz, G.palace.xy) > 140.0) { return vec3f(0.0); }
  return projectedLight(p, n) * G.palace.w;
}`,wo=`struct LOut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
  @location(1) n: vec3f,
  @location(2) uv: vec2f,
  @location(3) @interpolate(flat) info: vec4u,
  @location(4) shade: vec4f,
  @location(5) fog: vec4f,
  @location(6) proj: vec3f,
}`,bo="struct Corner { ok: bool, lp: vec3f, kind: u32, layer: u32, uv: vec2f, n: vec3f, sway: f32, ao: f32, lobe: vec3f, lw: f32, along: f32, lobeR: f32 }",zo=`fn corner(T: Tree, vi: u32, shadow: bool) -> Corner {
  var o: Corner;
  o.ok = false;
  let card = vi / 6u;
  let k = vi % 6u;
  let keep = card < u32(S.farCards);
  let f = select(farness(T), 1.0, shadow);
  if (!keep && f > 0.999) { return o; }
  let base = card * 5u;
  let v0 = cards[base];
  let v1 = cards[base + 1u];
  let v2 = cards[base + 2u];
  let v3 = cards[base + 3u];
  let v4 = cards[base + 4u];
  let code = u32(v0.w);
  o.kind = code / 1024u;
  o.layer = (code / 64u) % 16u;
  let seg = f32((code / 8u) % 8u);
  let segs = f32(code % 8u);
  let g = select(1.0 - f, mix(1.0, 1.55, f), keep);
  let cx = f32((22u >> k) & 1u);
  let cy = f32((52u >> k) & 1u);
  var c = v0.xyz;
  var a = v1.xyz;
  var b = v2.xyz;
  o.lobe = v4.xyz;
  o.lw = v4.w;
  o.lobeR = fract(max(v4.w, 0.0)) * 16.0;
  if (v4.w >= 0.0) {
    let L = lobeOf(T, floor(v4.w), v4.xyz);
    c = L.xyz + (c - o.lobe) * L.w;
    o.lobe = L.xyz;
    o.lobeR *= L.w;
    a *= L.w;
    b *= L.w;
  }
  if (o.kind >= 2u) {
    a *= g;
    o.uv = vec2f(cx, (seg + cy) / segs);
    o.along = (seg + cy) / segs;
  } else {
    a *= g;
    b *= g;
    o.uv = vec2f(cx, cy);
    o.along = 0.0;
  }
  if (g < 0.01) { return o; }
  o.lp = c + a * (cx * 2.0 - 1.0) + b * (cy * 2.0 - 1.0);
  o.n = v3.xyz;
  o.ao = v3.w;
  o.sway = v2.w;
  o.ok = true;
  return o;
}`,ko=`fn _weft_orig_vsLeaf(vi: u32, ii: u32) -> LOut {
  let T = treeAt(ii);
  if (notSeen(T)) { return collapsedL(); }
  let C = corner(T, vi, false);
  if (!C.ok) { return collapsedL(); }
  var p = place(T, C.lp);
  var push = windPush(T, C.sway, select(-1.0, floor(C.lw), C.lw >= 0.0), vi, true);
  if (C.kind == 2u) {
    let t = G.time;
    let drop = max(0.0, C.lobe.y - C.lp.y) * T.s;
    let phase = -C.lw * 1.618;
    let g = gust(T.p.xz, t);
    let swing = (0.06 * drop + 0.016 * drop * drop) * g * (0.75 + 0.25 * sin(t * 0.9 + phase));
    let side = sin(t * 1.3 + phase * 2.0 + drop * 0.35) * 0.05 * drop;
    push = windPush(T, 0.55, -1.0, vi, false) + vec3f(WIND_DIR.x * swing - WIND_DIR.y * side, swing * -0.1, WIND_DIR.y * swing + WIND_DIR.x * side);
  }
  p += push;
  var o: LOut;
  o.pos = clipAt(p);
  o.world = p;
  o.n = normalize(turn(T, C.n));
  o.uv = C.uv;
  o.info = vec4u(C.kind, C.layer, 0u, 0u);
  var vis = 1.0;
  if (C.lw >= 0.0) {
    let lc = place(T, C.lobe) + push;
    vis = sunShadow(lc + G.sunDir * (C.lobeR * T.s * 1.1 + 0.8), vec3f(0.0, 1.0, 0.0));
  } else {
    vis = sunShadow(p, vec3f(0.0, 1.0, 0.0));
  }
  o.shade = vec4f(C.ao, vis, C.along, T.seed);
  let to = p - frame.camPos;
  let d = length(to);
  let dir = to / max(d, 1e-3);
  o.fog = vec4f(skyColor(vec3f(dir.x, max(dir.y, 0.0) * 0.4, dir.z)), 1.0 - exp(-d * G.haze));
  o.proj = droneLight(p, o.n);
  return o;
}`,So=`fn leafLight(albedo: vec3f, n: vec3f, v: vec3f, ao: f32, vis: f32) -> vec3f {
  let l = G.sunDir;
  let ndl = dot(n, l);
  let key = G.sunColor * vis;
  let lit = smoothstep(-0.3, 0.85, ndl) * mix(0.5, 1.0, ao);
  var c = albedo * S.lit * key * lit;
  let sky = ambient(normalize(n + vec3f(0.0, 0.6, 0.0)));
  let cool = albedo * vec3f(0.82, 1.0, 1.15);
  c += cool * sky * mix(0.35, 1.1, ao) * 1.5;
  let edge = 1.0 - saturate(dot(n, v));
  let back = pow(saturate(dot(-v, l)), 3.0);
  let thru = (0.03 + saturate(-ndl * 0.7 + 0.3) * back * (0.05 + 0.95 * edge * edge)) * ao * ao;
  c += S.through * key * thru;
  c += cool * sky * pow(edge, 3.0) * ao * 0.5;
  c += key * ggx(n, v, l, 0.5, vec3f(0.04)) * S.gloss * ao;
  return c;
}`,Po=`@fragment fn fsLeaf(i: LOut, @builtin(front_facing) front: bool) -> @location(0) vec4f {
  let kind = i.info.x;
  let tex = textureSample(leafTex, samp_linear, i.uv, i.info.y);
  let fw = max(fwidth(tex.r), 1e-4);
  let du = dpdx(i.uv);
  let dv = dpdy(i.uv);
  let sum2 = dot(du, du) + dot(dv, dv);
  let area = abs(du.x * dv.y - du.y * dv.x);
  let long2 = max(0.5 * (sum2 + sqrt(max(sum2 * sum2 - 4.0 * area * area, 0.0))), 1e-14);
  let mip = 0.5 * log2(long2) + log2(f32(textureDimensions(leafTex).x));
  let squash = area / long2;
  let card = kind < 2u;
  let facing = select(1.0, squash, card);
  let thr = mix(0.5, 0.28, saturate(mip / 4.0) * smoothstep(0.35, 0.65, facing)) + (1.0 - smoothstep(0.08, 0.4, facing)) * 0.6;
  let a = (tex.r - thr) / fw + 0.5;
  let p = i.world;
  let cut = a < 0.5 || clipBelowWater(p);
  let v = normalize(frame.camPos - p);
  var n = normalize(i.n);
  if (!front && kind == 3u) { n = -n; }
  let dist = distance(p, frame.camPos);
  let near = 1.0 - smoothstep(8.0, 45.0, dist);
  let tilt = (tex.ba - 0.5) * 2.0;
  n = normalize(n + vec3f(tilt.x, 0.0, tilt.y) * mix(0.08, 0.25, near));
  let seed = i.shade.w;
  let ao = i.shade.x;
  var albedo = S.leaf * (0.85 + 0.3 * seed) * mix(1.0, 0.45 + 0.9 * tex.g, mix(0.3, 0.6, near));
  albedo *= 0.9 + 0.2 * noise2(p.xz * 0.35 + p.y * 0.2);
  if (kind == 1u) { albedo = S.bloom * (0.55 + 0.75 * tex.g) * (0.9 + 0.2 * seed) * mix(1.0, 0.3, G.night); }
  var c = leafLight(albedo, n, v, ao, i.shade.y);
  let t = G.time;
  let night = G.night;
  if (night > 0.0) {
    let pulse = 0.6 + 0.4 * sin(t * 0.8 - p.y * 0.45 + dot(p.xz, vec2f(0.13, 0.09)) + seed * 6.28);
    if (kind == 1u) {
      let fl = hash13(floor(p * 2.7) + vec3f(seed * 17.0));
      let lit = pow(fl, 5.0) * (0.6 + 0.4 * sin(t * (1.3 + fl * 2.0) + fl * 40.0));
      let spark = smoothstep(0.97, 1.0, noise2(p.xz * 3.0 + vec2f(t * 0.7, -t * 0.4)));
      c += S.glow * night * (0.025 + 1.6 * lit * tex.g + 1.5 * spark) * (0.25 + 0.75 * ao) * pulse * (0.4 + 0.6 * tex.g);
    } else if (kind == 2u || kind == 3u) {
      let run = smoothstep(0.6, 1.0, sin(t * 0.6 + seed * 9.0 - i.shade.z * 3.0) * 0.5 + 0.5);
      c += S.tipGlow * night * (smoothstep(0.75, 1.0, i.shade.z) * 0.9 + run * 0.25) * (0.3 + 0.7 * tex.g) * pulse;
    }
    c += S.glow * S.glowLeaves * night * (0.3 + 0.7 * (1.0 - ao)) * pulse * select(0.0, 1.0, kind == 0u);
  }
  c += projectionTake(albedo) * i.proj * mix(0.15, 0.35, ao);
  c = mix(c, i.fog.rgb, i.fog.a);
  if (cut) { discard; }
  return vec4f(c, 1.0);
}`,jo=`struct BOut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
  @location(1) n: vec3f,
  @location(2) uv: vec2f,
  @location(3) shade: vec4f,
  @location(4) proj: vec3f,
}`,Lo=`fn barkAt(T: Tree, vi: u32) -> array<vec4f, 4> {
  let b = vi * 4u;
  var v = array<vec4f, 4>(bark[b], bark[b + 1u], bark[b + 2u], bark[b + 3u]);
  if (v[1].w >= 0.0) {
    let L = lobeOf(T, v[1].w, v[3].xyz);
    v[0] = vec4f(v[0].xyz + (L.xyz - v[3].xyz), v[0].w);
  }
  return v;
}`,Go=`fn _weft_orig_vsBark(vi: u32, ii: u32) -> BOut {
  let T = treeAt(ii);
  if (notSeen(T)) { return collapsedB(); }
  if (vi >= u32(S.trunkVerts) && farness(T) > 0.999) { return collapsedB(); }
  let v = barkAt(T, vi);
  var p = place(T, v[0].xyz);
  p += windPush(T, v[0].w, v[1].w, vi, false);
  var o: BOut;
  o.pos = clipAt(p);
  o.world = p;
  o.n = normalize(turn(T, v[1].xyz));
  o.uv = v[2].xy * T.s;
  o.shade = vec4f(v[2].w, v[2].z * T.s, T.seed, 0.0);
  o.proj = droneLight(p, o.n);
  return o;
}`,Ao=`@fragment fn fsBark(i: BOut) -> @location(0) vec4f {
  let p = i.world;
  var n = normalize(i.n);
  let seed = i.shade.z;
  let q = vec2f(i.uv.x * 2.6, i.uv.y * 0.55 + seed * 17.0);
  let ridge = noise2(q + vec2f(noise2(q * 0.5) * 1.5, 0.0));
  let furrow = smoothstep(0.25, 0.7, ridge);
  var albedo = S.bark * mix(0.45, 1.15, furrow) * (0.88 + 0.24 * noise2(i.uv * vec2f(9.0, 3.0)));
  let up = saturate(n.y * 1.4 + 0.15 * (-n.z));
  let mossy = S.moss * smoothstep(0.35, 0.75, up + 0.35 * noise2(p.xz * 1.7 + p.y)) * (0.6 + 0.4 * furrow);
  albedo = mix(albedo, vec3f(0.05, 0.085, 0.025), mossy);
  let ao = i.shade.x * mix(0.6, 1.0, furrow);
  let l = G.sunDir;
  let vis = sunShadow(p, n);
  var c = albedo * (G.sunColor * vis * saturate(dot(n, l) * 0.85 + 0.15) + ambient(n) * ao * 1.2);
  let speck = smoothstep(0.82, 0.95, noise2(p.xz * 7.0 + p.y * 5.0 + seed * 3.0));
  c += vec3f(0.12, 0.55, 0.42) * G.night * mossy * speck * 0.5;
  c += projectionTake(albedo) * i.proj;
  c = haze(c, p);
  if (clipBelowWater(p)) { discard; }
  return vec4f(c, 1.0);
}`,Mo=`struct SOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
  @location(1) @interpolate(flat) layer: u32,
}`,To=`fn _weft_orig_vsBarkShadow(vi: u32, ii: u32) -> vec4f {
  let T = treeAt(ii);
  if (notSeen(T)) { return vec4f(0.0, 0.0, -2.0, 1.0); }
  let v = barkAt(T, vi);
  return clipAt(place(T, v[0].xyz));
}`,Oo=`fn _weft_orig_vsLeafShadow(vi: u32, ii: u32) -> SOut {
  var o: SOut;
  o.pos = vec4f(0.0, 0.0, -2.0, 1.0);
  let T = treeAt(ii);
  if (notSeen(T)) { return o; }
  let C = corner(T, vi, true);
  if (!C.ok) { return o; }
  o.pos = clipAt(place(T, C.lp));
  o.uv = C.uv;
  o.layer = C.layer;
  return o;
}`,Ro=`@fragment fn fsLeafShadow(i: SOut) {
  let tex = textureSample(leafTex, samp_linear, i.uv, i.layer);
  if (tex.r < 0.4) { discard; }
}`,Co="@vertex fn vsLeaf(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> LOut { var _wo = _weft_orig_vsLeaf(vi, ii); _wo.pos = _weft_ibias(_wo.pos, ii); return _wo; }",Eo="@vertex fn vsBark(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> BOut { var _wo = _weft_orig_vsBark(vi, ii); _wo.pos = _weft_ibias(_wo.pos, ii); return _wo; }",Bo="@vertex fn vsBarkShadow(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> @builtin(position) vec4f { return _weft_ibias(_weft_orig_vsBarkShadow(vi, ii), ii); }",Io="@vertex fn vsLeafShadow(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> SOut { var _wo = _weft_orig_vsLeafShadow(vi, ii); _wo.pos = _weft_ibias(_wo.pos, ii); return _wo; }",Oe=R({id:"worlds/eric-palace-lagoon/trees/trees.wgsl",label:"trees",code:po+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(2) var samp_linear: sampler;
@group(0) @binding(3) var samp_repeat: sampler;
@group(0) @binding(5) var samp_shadow: sampler_comparison;
fn fromEye(p: vec3f) -> vec3f { return (p - frame.camPos) - frame.camLo; }
fn clipAt(p: vec3f) -> vec4f { return frame.viewProjRel * vec4f(fromEye(p), 1.0); }
`+wt+`
@group(1) @binding(0) var<uniform> G: Globals;
@group(1) @binding(1) var shadowMap: texture_depth_2d;
`+K+`
`+$t+`
`+te+`
const SKY_PI = 3.14159265;
`+V+`
`+N+`
`+Y+`
`+me+`
fn ambient(n: vec3f) -> vec3f {
  return mix(G.ambGround, G.ambSky, n.y * 0.5 + 0.5);
}
`+Be+`
fn clipBelowWater(p: vec3f) -> bool { return frame.user.x > 0.5 && p.y < G.waterY - 0.02; }
`+re+`
@group(3) @binding(0) var<storage, read> projectors: array<Projector>;
@group(3) @binding(1) var projectorImage: texture_2d_array<f32>;
@group(3) @binding(2) var projectorDepth: texture_depth_2d_array;
const PROJ_MAX = 16u;
const PROJ_TAU = 6.28318531;
fn projectorCount() -> u32 { return min(arrayLength(&projectors), PROJ_MAX); }
`+xe+`
fn projectorUV(ndc: vec2f) -> vec2f { return ndc * vec2f(0.5, -0.5) + 0.5; }
`+ke+`
`+Se+`
`+Pe+`
`+je+`
fn projectionTake(albedo: vec3f) -> vec3f {
  return mix(albedo, vec3f(dot(albedo, vec3f(0.333))), 0.5) * 1.1;
}
`+mo+`
@group(2) @binding(0) var<uniform> S: Species;
@group(2) @binding(1) var<storage, read> trees: array<vec4f>;
@group(2) @binding(2) var<storage, read> cards: array<vec4f>;
@group(2) @binding(3) var<storage, read> bark: array<vec4f>;
@group(2) @binding(4) var leafTex: texture_2d_array<f32>;
const WIND_DIR = vec2f(0.94, 0.34);
struct Tree { p: vec3f, s: f32, cs: f32, sn: f32, sy: f32, seed: f32, woods: bool }
`+uo+`
`+vo+`
fn turn(T: Tree, n: vec3f) -> vec3f {
  return vec3f(n.x * T.cs - n.z * T.sn, n.y / T.sy, n.x * T.sn + n.z * T.cs);
}
`+ho+`
`+go+`
`+yo+`
fn gust(xz: vec2f, t: f32) -> f32 {
  return 0.35 + 0.65 * noise2(xz * 0.022 - WIND_DIR * t * 0.32);
}
`+xo+`
`+_o+`
`+wo+`
`+bo+`
`+zo+`
fn collapsedL() -> LOut {
  var o: LOut;
  o.pos = vec4f(0.0, 0.0, -2.0, 1.0);
  return o;
}
`+ko+`
`+So+`
`+Po+`
`+jo+`
fn collapsedB() -> BOut {
  var o: BOut;
  o.pos = vec4f(0.0, 0.0, -2.0, 1.0);
  return o;
}
`+Lo+`
`+Go+`
`+Ao+`
`+Mo+`
`+To+`
`+Oo+`
`+Ro+`
override WEFT_INST_BIAS: f32 = 0.0;
`+Z+`
`+Co+`
`+Eo+`
`+Bo+`
`+Io,files:["worlds/eric-palace-lagoon/trees/trees.wgsl","worlds/eric-palace-lagoon/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-palace-lagoon/shaders/sky.wgsl","packages/core/src/rooms/projection/light.wgsl"],runs:[1,2,4,17,2,22,21,2,29,25,2,34,26,2,38,27,2,41,28,1,7,52,1,32,55,1,37,60,1,47,71,3,15,72,3,20,76,3,43,79,3,48,84,3,55,87,3,60,92,3,67,97,3,74,103,3,82,110,3,91,115,3,99,123,3,109,128,1,143,135,1,153,172,1,193,173,4,21,189,4,38,192,4,42,194,4,45,195,4,48,199,4,54,200,4,57,202,4,60,207,4,66,216,4,77,230,4,92,233,4,96,235,4,100,244,4,110,251,4,119,257,4,127,260,0,15,278,0,34,279,0,36,280,0,38,282,0,41,283,0,43,284,0,45,289,0,51,295,0,58,303,0,67,307,0,72,310,0,77,315,0,84,318,0,88,326,0,97,334,0,107,338,0,113,348,0,124,349,0,128,368,0,148,369,0,150,386,0,168,403,0,186,408,0,192,414,0,199,431,0,218,446,0,235,450,0,240,452,0,243,455,0,247,459,0,252,463,0,257,467,0,264,479,0,277,480,0,279,482,0,282,490,0,291,491,0,293,493,0,297,496,0,301,498,0,305,503,0,311,506,0,315,508,0,318,513,0,325,521,0,334,526,0,341,535,0,351,538,0,355,551,0,369,555,0,374,559,0,379,566,0,387,573,0,396,578,0,402,584,0,409,596,0,422,600,0,427],reflect:{structs:{Frame:E,Globals:H,SkyCurtainArgs:$,SkyClouds:W,Projector:oe,Species:oo,Tree:ro,LOut:io,Corner:lo,BOut:co,SOut:fo},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},S:{name:"S",group:2,binding:0,kind:"uniform",type:"Species",struct:"Species"},projectors:{name:"projectors",group:3,binding:0,kind:"storage",type:"array<Projector,0>",elemStruct:"Projector",access:"read"},trees:{name:"trees",group:2,binding:1,kind:"storage",type:"array<vec4f,0>",elem:"vec4f",access:"read"},cards:{name:"cards",group:2,binding:2,kind:"storage",type:"array<vec4f,0>",elem:"vec4f",access:"read"},bark:{name:"bark",group:2,binding:3,kind:"storage",type:"array<vec4f,0>",elem:"vec4f",access:"read"},shadowMap:{name:"shadowMap",group:1,binding:1,kind:"texture",type:"texture_depth_2d",texture:{dim:"2d",sample:"depth",multisampled:!1}},projectorImage:{name:"projectorImage",group:3,binding:1,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},projectorDepth:{name:"projectorDepth",group:3,binding:2,kind:"texture",type:"texture_depth_2d_array",texture:{dim:"2d-array",sample:"depth",multisampled:!1}},leafTex:{name:"leafTex",group:2,binding:4,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vsLeaf",stage:"vertex",resources:["trees","S","frame","cards","G","shadowMap","samp_shadow","projectors","projectorDepth","projectorImage","samp_linear","samp_repeat"],overrides:["WEFT_INST_BIAS"]},{name:"vsBark",stage:"vertex",resources:["trees","S","frame","bark","G","projectors","projectorDepth","samp_shadow","projectorImage","samp_linear","samp_repeat"],overrides:["WEFT_INST_BIAS"]},{name:"vsBarkShadow",stage:"vertex",resources:["trees","S","frame","bark"],overrides:["WEFT_INST_BIAS"]},{name:"vsLeafShadow",stage:"vertex",resources:["trees","S","frame","cards"],overrides:["WEFT_INST_BIAS"]},{name:"fsLeaf",stage:"fragment",resources:["leafTex","samp_linear","frame","G","S"],overrides:[],targets:1,targetLocations:[0]},{name:"fsBark",stage:"fragment",resources:["S","G","shadowMap","samp_shadow","frame"],overrides:[],targets:1,targetLocations:[0]},{name:"fsLeafShadow",stage:"fragment",resources:["leafTex","samp_linear"],overrides:[],targets:0}],overrides:{WEFT_INST_BIAS:{type:"f32"}}}}),Do={name:"Leafy",size:16,align:8,fields:[{name:"cover",offset:0,size:4,type:"f32"},{name:"shade",offset:4,size:4,type:"f32"},{name:"tilt",offset:8,size:8,type:"vec2f"}]},Fo=`fn h2(p: vec2f) -> f32 {
  var p3 = fract(vec3f(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}`,qo=`fn leafShape(u: f32, v: f32, kind: u32, w: f32) -> vec3f {
  if (u <= 0.0 || u >= 1.0) { return vec3f(0.0); }
  if (kind == 0u) {
    let d = vec2f(u - 0.45, v);
    let rho = length(d) / w;
    let phi = atan2(d.y, d.x);
    let lobes = 0.6 + 0.4 * pow(abs(cos(phi * 2.5)), 0.7);
    let notch = 1.0 - 0.45 * smoothstep(2.3, 3.1, abs(phi));
    let vein = 1.0 - 0.12 * smoothstep(0.05, 0.0, abs(sin(phi * 2.5)) * rho);
    return vec3f(select(0.0, 1.0, rho < lobes * notch), (0.8 + 0.25 * rho) * vein, clamp(v / w, -1.0, 1.0));
  }
  if (kind == 4u) {
    let av = abs(v);
    let stem = av < 0.03 * (1.0 - 0.6 * u);
    let k = fract(u * 6.0 - av * 1.6);
    let bumps = 0.8 + 0.2 * sin(u * 90.0 + av * 60.0);
    let twig = k < 0.45 && av < w * (1.0 - u * 0.7) * bumps;
    return vec3f(select(0.0, 1.0, stem || twig), 0.75 + 0.3 * u - 0.25 * av / w, clamp(v / w, -1.0, 1.0));
  }
  if (kind == 7u) {
    let inside = abs(v - u * u * 0.04) < w * (1.0 - u * 0.5);
    return vec3f(select(0.0, 1.0, inside), 0.7 + 0.35 * u, 0.0);
  }
  let s = select(u, pow(u, 0.75), kind == 3u);
  let half = max(w * pow(sin(s * 3.14159), 0.8) * (1.0 - 0.25 * u * u * u), 1e-3);
  var shade = (0.84 + 0.22 * u) * (1.0 - 0.1 * smoothstep(0.15, 0.0, abs(v) / half));
  if (kind == 2u) { shade += 0.28 * exp(-pow(v / half - 0.35, 2.0) * 18.0) * u; }
  return vec3f(select(0.0, 1.0, abs(v) < half && u > 0.02), shade, clamp(v / half, -1.0, 1.0));
}`,Ho=`fn whorls(p: vec2f, kind: u32) -> Leafy {
  var G = 6.0;
  var n = 6.0;
  var L = 0.62;
  var W = 0.24;
  switch (kind) {
    case 0u: { G = 5.0; n = 5.0; L = 0.6; W = 0.4; }
    case 1u: { G = 8.0; n = 7.0; L = 0.62; W = 0.2; }
    case 3u: { G = 6.0; n = 6.0; L = 0.78; W = 0.09; }
    case 4u: { G = 5.0; n = 5.0; L = 0.85; W = 0.22; }
    case 7u: { G = 5.0; n = 30.0; L = 0.85; W = 0.035; }
    default: {}
  }
  var hit = Leafy(0.0, 0.5, vec2f(0.0));
  for (var lay = 0u; lay < 2u; lay++) {
    let off = select(0.0, 0.5, lay == 1u);
    let g = p * G - off;
    let first = floor(g - 0.5);
    for (var j = 0u; j < 4u; j++) {
      let cell = first + vec2f(f32(j % 2u), f32(j / 2u));
      let hs = cell + f32(lay) * 37.0 + f32(kind) * 11.0;
      let h1 = h2(hs);
      let h3 = h2(hs * 1.7 + 5.2);
      let h4 = h2(hs * 2.3 + 1.9);
      let tip = cell + 0.5 + (vec2f(h1, h3) - 0.5) * 0.5;
      let rc = length((tip + off) / G - 0.5);
      if (rc > 0.4 + 0.08 * (h4 - 0.5) || h4 < 0.1) { continue; }
      let sc = (0.8 + 0.4 * h3) * (1.0 - 0.35 * smoothstep(0.2, 0.42, rc));
      let d = (g - tip) / sc;
      if (length(d) > L * 1.15) { continue; }
      let a0 = h1 * 6.283;
      let nw = n + floor(h3 * 3.0) - 1.0;
      for (var k = 0.0; k < nw; k += 1.0) {
        let lr = h2(vec2f(k, h1 * 13.7 + f32(lay)));
        let dir = a0 + (k + (lr - 0.5) * 0.8) * 6.283 / nw;
        let axis = vec2f(cos(dir), sin(dir));
        let ll = L * (0.7 + 0.3 * fract(lr * 7.13));
        let u = dot(d, axis) / ll + 0.12;
        let v = dot(d, vec2f(-axis.y, axis.x)) / ll - (fract(lr * 3.31) - 0.5) * 0.5 * u * u;
        let s = leafShape(u, v, kind, W);
        if (s.x > 0.5) {
          hit = Leafy(1.0, s.y * (0.72 + 0.32 * lr) * (0.9 + 0.2 * h4) * 0.6 + 0.2, axis * (u - 0.45) * 0.6 + vec2f(-axis.y, axis.x) * s.z * 0.35);
        }
      }
    }
  }
  return hit;
}`,$o=`fn strand(p: vec2f) -> Leafy {
  let v = p.y;
  let x = p.x - 0.5 - 0.04 * sin(v * 9.0 + 1.3);
  let ax = abs(x);
  var hit = Leafy(0.0, 0.5, vec2f(0.0));
  if (ax < 0.022) { hit = Leafy(1.0, 0.35, vec2f(0.0)); }
  let side = select(-1.0, 1.0, x > 0.0);
  let k = v * 26.0 + select(0.0, 0.5, x > 0.0);
  for (var j = -1; j <= 1; j++) {
    let cell = floor(k) + f32(j);
    let hh = h2(vec2f(cell, side * 3.1));
    if (hh < 0.12) { continue; }
    let v0 = (cell - select(0.0, 0.5, x > 0.0)) / 26.0;
    let ang = 0.42 + 0.25 * hh;
    let axis = vec2f(sin(ang) * side, cos(ang));
    let d = vec2f(x, v - v0);
    let len = 0.11 + 0.08 * h2(vec2f(cell, 7.7 + side));
    let u = dot(d, axis) / len;
    let w = dot(d, vec2f(-axis.y, axis.x)) / len;
    let s = leafShape(u, w, 3u, 0.17);
    if (s.x > 0.5) { hit = Leafy(1.0, s.y * (0.75 + 0.3 * hh), axis * (u - 0.4) * 0.5 + vec2f(-axis.y, axis.x) * s.z * 0.4); }
  }
  return hit;
}`,Wo=`fn blossom(p: vec2f) -> Leafy {
  var hit = Leafy(0.0, 0.5, vec2f(0.0));
  let q = p - 0.5;
  let edge = 0.44 + 0.05 * sin(atan2(q.y, q.x) * 5.0 + 1.0);
  if (length(q) > edge) { return hit; }
  let G = 7.0;
  for (var lay = 0u; lay < 2u; lay++) {
    let off = select(0.0, 0.5, lay == 1u);
    let g = p * G - off;
    let first = floor(g - 0.5);
    for (var j = 0u; j < 4u; j++) {
      let cell = first + vec2f(f32(j % 2u), f32(j / 2u));
      let hs = cell + f32(lay) * 19.0;
      let h1 = h2(hs);
      let h3 = h2(hs * 1.9 + 3.3);
      if (h3 < 0.15) { continue; }
      let c = cell + 0.5 + (vec2f(h1, h3) - 0.5) * 0.6;
      let R = 0.42 + 0.2 * h1;
      let d = (g - c) / R;
      let r = length(d);
      let th = atan2(d.y, d.x) + h1 * 6.283;
      let petal = 0.68 + 0.32 * abs(cos(th * 2.5));
      if (r < petal) {
        let heart = r < 0.2;
        hit = Leafy(1.0, select(0.45 + 0.55 * r / petal, 0.18, heart), d * 0.35);
      }
    }
  }
  return hit;
}`,Vo=`fn frond(p: vec2f) -> Leafy {
  let x = p.x - 0.5;
  let ax = abs(x);
  let v = p.y;
  let outline = select(0.5 + 0.5 * v / 0.33, 1.0 - (v - 0.33) / 0.67, v > 0.33);
  let half = 0.48 * pow(saturate(outline), 0.7);
  let along = ax / max(half, 1e-3);
  let k = fract(v * 17.0 - ax * 1.8 + select(0.0, 0.5, x < 0.0));
  let pinnule = 0.65 + 0.35 * abs(sin(ax * 95.0));
  let w = 0.4 * (1.0 - along * 0.85) * pinnule;
  let pinna = abs(k - 0.5) < w && along < 1.0;
  let rib = ax < 0.02 && v < 0.98;
  return Leafy(select(0.0, 1.0, pinna || rib), 0.35 + 0.5 * (1.0 - along) * (0.7 + 0.3 * pinnule), vec2f(x * 0.9, (k - 0.5) * 0.5));
}`,No=`fn sampleLayer(q: vec2f, layer: u32) -> Leafy {
  switch (layer) {
    case 5u: { return strand(q); }
    case 6u: { return blossom(q); }
    case 8u: { return frond(q); }
    default: { return whorls(q, layer); }
  }
}`,Yo=`@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let N = textureDimensions(leafOut).x;
  if (id.x >= N || id.y >= N) { return; }
  let layer = id.z;
  let p = (vec2f(id.xy) + 0.5) / f32(N);
  var cov = 0.0;
  var shade = 0.0;
  var tilt = vec2f(0.0);
  var hits = 0.0;
  for (var s = 0u; s < 4u; s++) {
    let q = p + (vec2f(f32(s % 2u), f32(s / 2u)) - 0.5) * 0.5 / f32(N);
    let w = sampleLayer(q, layer);
    if (w.cover > 0.0) {
      cov += 0.25;
      shade += w.shade;
      tilt += w.tilt;
      hits += 1.0;
    }
  }
  let k = 1.0 / max(hits, 1.0);
  textureStore(leafOut, id.xy, layer, vec4f(cov, select(0.5, shade * k, hits > 0.0), clamp(tilt * k * 0.5 + 0.5, vec2f(0.0), vec2f(1.0))));
}`,Uo=R({id:"worlds/eric-palace-lagoon/trees/leaves.wgsl",label:"leaves",code:`@group(2) @binding(0) var leafOut: texture_storage_2d_array<rgba8unorm, write>;
`+Fo+`
`+qo+`
struct Leafy { cover: f32, shade: f32, tilt: vec2f }
`+Ho+`
`+$o+`
`+Wo+`
`+Vo+`
`+No+`
`+Yo,files:["worlds/eric-palace-lagoon/trees/leaves.wgsl"],runs:[1,0,7,2,0,9,7,0,17,10,0,21,19,0,31,27,0,40,36,0,50,37,0,54,85,0,105,91,0,112,98,0,120,109,0,133,112,0,137,139,0,167,153,0,182,161,0,191,166,0,197],reflect:{structs:{Leafy:Do},bindings:{leafOut:{name:"leafOut",group:2,binding:0,kind:"storageTexture",type:"texture_storage_2d_array<rgba8unorm>",access:"write",format:"rgba8unorm",texture:{dim:"2d-array",sample:"float",multisampled:!1}}},entries:[{name:"main",stage:"compute",resources:["leafOut"],overrides:[],workgroupSize:[8,8,1]}],overrides:{}}}),Jo={name:"GOut",size:64,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"q",offset:16,size:8,type:"vec2f"},{name:"col",offset:32,size:12,type:"vec3f"},{name:"core",offset:44,size:4,type:"f32"},{name:"world",offset:48,size:12,type:"vec3f"}]},Ko=`struct Globals {
  _p0: vec3f,
  waterY: f32,
  _p2: vec3f,
  time: f32,
  skyZenith: vec3f,
  haze: f32,
  skyHorizon: vec3f,
  _p7: f32,
  _p8: vec3f,
  dusk: f32,
  _p10: vec3f,
  night: f32,
  _p12: vec4f,
  _p13: vec4f,
  _p14: mat4x4f,
  trueSun: vec3f,
  aurora: f32,
  glow: vec3f,
  _p18: f32,
  moonDir: vec3f,
  moonLit: f32,
  _p21: vec4f,
  skyTint: vec4f,
}`,Xo=`struct GOut {
  @builtin(position) pos: vec4f,
  @location(0) q: vec2f,
  @location(1) col: vec3f,
  @location(2) @interpolate(flat) core: f32,
  @location(3) world: vec3f,
}`,Zo=`fn billboard(c: vec3f, h: f32, k: u32) -> vec4f {
  let cx = f32((22u >> k) & 1u) * 2.0 - 1.0;
  let cy = f32((52u >> k) & 1u) * 2.0 - 1.0;
  return vec4f(cx, cy, 0.0, 0.0);
}`,Qo=`fn _weft_orig_vsLantern(vi: u32, ii: u32) -> GOut {
  let on = smoothstep(0.12, 0.55, G.night);
  if (on <= 0.0) { return collapsedG(); }
  let a = lanterns[ii * 2u];
  let b = lanterns[ii * 2u + 1u];
  let t = G.time;
  let sw = vec3f(sin(t * 1.3 + b.w * 6.28), 0.0, cos(t * 1.05 + b.w * 4.1)) * 0.07;
  let c = a.xyz + sw;
  let d = distance(c, frame.camPos);
  if (d > 260.0) { return collapsedG(); }
  let halo = a.w * (7.0 + d * 0.035);
  let q = billboard(c, halo, vi % 6u).xy;
  let p = c + (frame.camRight * q.x + frame.camUp * q.y) * halo;
  var o: GOut;
  o.pos = clipAt(p);
  o.q = q;
  let breathe = 0.8 + 0.2 * sin(t * 0.9 + b.w * 17.0);
  o.col = b.rgb * on * breathe;
  o.core = a.w / halo;
  o.world = p;
  return o;
}`,er=`fn _weft_orig_vsSeed(vi: u32, ii: u32) -> GOut {
  let on = smoothstep(0.3, 0.8, G.night);
  if (on <= 0.0) { return collapsedG(); }
  let e = ii % EMITTERS;
  let a = emitters[e * 2u];
  let b = emitters[e * 2u + 1u];
  let h = vec4f(hash12(vec2f(f32(ii), 1.7)), hash12(vec2f(f32(ii), 5.3)), hash12(vec2f(f32(ii), 9.1)), hash12(vec2f(f32(ii), 13.9)));
  let t = G.time;
  let period = 9.0 + 7.0 * h.x;
  let cyc = t / period + h.y;
  let life = fract(cyc);
  let gen = floor(cyc);
  let r1 = hash12(vec2f(f32(ii) + gen * 13.1, 2.2));
  let r2 = hash12(vec2f(f32(ii) + gen * 7.7, 4.4));
  let r3 = hash12(vec2f(f32(ii) + gen * 3.3, 6.6));
  let ang = r1 * 6.2832;
  let rad = sqrt(r2) * a.w * 0.8;
  var p = a.xyz + vec3f(cos(ang) * rad, (r3 - 0.5) * a.w * 0.6, sin(ang) * rad);
  let rise = life * (5.0 + 4.0 * h.z);
  p += vec3f(0.0, rise, 0.0);
  p += vec3f(0.94, 0.0, 0.34) * life * life * 4.0;
  p += vec3f(sin(t * 0.9 + h.w * 6.28), 0.0, cos(t * 0.7 + h.w * 6.28)) * (0.3 + 0.6 * life);
  let d = distance(p, frame.camPos);
  if (d > 220.0) { return collapsedG(); }
  let halo = 0.05 * (6.0 + d * 0.04);
  let q = billboard(p, halo, vi % 6u).xy;
  let wp = p + (frame.camRight * q.x + frame.camUp * q.y) * halo;
  var o: GOut;
  o.pos = clipAt(wp);
  o.q = q;
  let twinkle = 0.65 + 0.35 * sin(t * 6.0 + h.w * 40.0);
  o.col = mix(b.rgb, vec3f(1.0, 0.95, 0.85) * length(b.rgb) * 0.6, 0.3) * on * sin(life * 3.14159) * twinkle * 0.8;
  o.core = 0.05 / halo;
  o.world = wp;
  return o;
}`,nr=`@fragment fn fsGlow(i: GOut) -> @location(0) vec4f {
  let r = length(i.q);
  if (r > 1.0 || clipBelowWater(i.world)) { discard; }
  let core = smoothstep(i.core * 1.2, i.core * 0.5, r) * 5.0;
  let halo = exp(-r * r * 9.0) * 0.55 + exp(-r * r * 40.0) * 0.6;
  let c = i.col * (core + halo) * (1.0 - smoothstep(0.7, 1.0, r));
  return vec4f(c * exp(-distance(i.world, frame.camPos) * G.haze), 0.0);
}`,tr="@vertex fn vsLantern(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> GOut { var _wo = _weft_orig_vsLantern(vi, ii); _wo.pos = _weft_ibias(_wo.pos, ii); return _wo; }",ar="@vertex fn vsSeed(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> GOut { var _wo = _weft_orig_vsSeed(vi, ii); _wo.pos = _weft_ibias(_wo.pos, ii); return _wo; }",On=R({id:"worlds/eric-palace-lagoon/trees/glow.wgsl",label:"glow",code:xt+`
@group(0) @binding(0) var<uniform> frame: Frame;
fn fromEye(p: vec3f) -> vec3f { return (p - frame.camPos) - frame.camLo; }
fn clipAt(p: vec3f) -> vec4f { return frame.viewProjRel * vec4f(fromEye(p), 1.0); }
`+Ko+`
@group(1) @binding(0) var<uniform> G: Globals;
`+K+`
const SKY_PI = 3.14159265;
`+V+`
`+N+`
`+Y+`
fn clipBelowWater(p: vec3f) -> bool { return frame.user.x > 0.5 && p.y < G.waterY - 0.02; }
@group(2) @binding(0) var<storage, read> lanterns: array<vec4f>;
@group(2) @binding(1) var<storage, read> emitters: array<vec4f>;
override EMITTERS: u32 = 1u;
`+Xo+`
fn collapsedG() -> GOut {
  var o: GOut;
  o.pos = vec4f(0.0, 0.0, -2.0, 1.0);
  return o;
}
`+Zo+`
`+Qo+`
`+er+`
`+nr+`
override WEFT_INST_BIAS: f32 = 0.0;
`+Z+`
`+tr+`
`+ar,files:["worlds/eric-palace-lagoon/trees/glow.wgsl","worlds/eric-palace-lagoon/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-palace-lagoon/shaders/sky.wgsl"],runs:[1,2,4,17,2,22,21,2,29,23,2,38,24,2,41,25,1,7,49,1,32,51,1,37,56,3,15,57,3,20,61,3,43,64,3,48,69,3,55,72,3,60,77,3,67,82,3,74,88,3,82,95,3,91,100,3,99,108,3,109,113,1,143,120,1,193,121,0,8,122,0,10,123,0,13,124,0,15,131,0,23,136,0,30,141,0,36,147,0,43,151,0,48,157,0,55,163,0,62,175,0,75,181,0,82,199,0,101,202,0,105,207,0,111],reflect:{structs:{Frame:E,Globals:H,SkyCurtainArgs:$,SkyClouds:W,GOut:Jo},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},lanterns:{name:"lanterns",group:2,binding:0,kind:"storage",type:"array<vec4f,0>",elem:"vec4f",access:"read"},emitters:{name:"emitters",group:2,binding:1,kind:"storage",type:"array<vec4f,0>",elem:"vec4f",access:"read"},shadowMap:{name:"shadowMap",group:1,binding:1,kind:"texture",type:"texture_depth_2d",texture:{dim:"2d",sample:"depth",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vsLantern",stage:"vertex",resources:["G","lanterns","frame"],overrides:["WEFT_INST_BIAS"]},{name:"vsSeed",stage:"vertex",resources:["G","emitters","frame"],overrides:["WEFT_INST_BIAS","EMITTERS"]},{name:"fsGlow",stage:"fragment",resources:["frame","G"],overrides:[],targets:1,targetLocations:[0]}],overrides:{EMITTERS:{type:"u32"},WEFT_INST_BIAS:{type:"f32"}}}}),sr=20,Ve=512,or=36,Rn={color:{srcFactor:"one",dstFactor:"one",operation:"add"},alpha:{srcFactor:"zero",dstFactor:"one",operation:"add"}},rr={oak:[55,115],cypress:[45,95],monterey:[55,115],willow:[50,105],jacaranda:[45,95],cherry:[40,85],shrub:[20,45],pine:[50,100],fern:[12,26]},ir={shrub:160,fern:45},on=()=>globalThis.__groveOff===!0;let lr=null;function cr(){return lr??=new Promise((s,e)=>{const n=new Worker(new URL("/portalverse/assets/grove.worker-CM-8F2aF.js",import.meta.url),{type:"module"});n.onmessage=t=>{n.terminate(),t.data.grown?s(t.data.grown):e(new Error(t.data.error??"the grove did not grow"))},n.onerror=t=>{n.terminate(),e(new Error(t.message))},n.postMessage({})})}function Cn(s,e,n,t){const a=Math.cos(s.yaw),l=Math.sin(s.yaw);return[s.x+(e*a-t*l)*s.s,s.y+n*s.sy*s.s,s.z+(e*l+t*a)*s.s]}function fr(s){const e=s.base*s.h,n=s.shape==="shrub"?s.h*.5:(e+s.h)/2,t=s.shape==="shrub"?s.h*.5:(s.h-e)/2;return[n,Math.max(s.r,t)*.85]}function En(s){const e=new Float32Array(Math.max(1,s.length)*8);return s.forEach((n,t)=>e.set([n.x,n.y,n.z,n.s,n.yaw,n.sy,n.seed,n.woods?1:0],t*8)),e}function pr(s){const{kit:e,scene:n,refl:t,shadow:a,world:l}=s,i={...l,...s.projection.bindings},o=e.texture({label:"grove.leaves",format:"rgba8unorm",size:[Ve,Ve,wn],mips:"full",view:"2d-array",usage:["sample","storage","render"]}),r=e.compute(Uo,{label:"grove.leaves",threads:[Ve,Ve,wn],bind:{leafOut:o}}),f=le.map(()=>null),p=[],d=e.storage({label:"grove.none",size:sr*4*6}),m=le.map(()=>null);let h=!1;const g=[];le.forEach((c,y)=>{const b=c.shape==="shrub"||c.shape==="fern",I=nn.filter(M=>M.species===c.name&&!M.woods),U=nn.filter(M=>M.species===c.name&&M.woods);if(!I.length&&!U.length&&!b)return;const[x,L]=rr[c.name]??[50,100],G=e.uniforms(Oe.structs.Species,`grove.${c.name}`).set({leaf:c.leafCol,glowLeaves:c.glowLeaves,lit:c.leafLit,gloss:c.gloss,through:c.through,moss:c.moss,bark:c.bark,height:c.h,bloom:c.bloom,glow:c.glow,tipGlow:c.tipGlow,reach:ir[c.name]??0,bound:[c.h*.5,Math.hypot(c.r,c.h*.5)*1.15+1,x,L]});m[y]=G;const F={cards:new fe(()=>p[y]?.cards??d),bark:new fe(()=>p[y]?.bark??d)},k=M=>()=>{const u=f[y];return u?(M?u.farCards:u.cardCount)*6:0},ie=M=>()=>{const u=f[y];return u?M?u.trunkVerts:u.barkCount:0},_e=()=>h&&!on();for(const[M,u]of[["hero",I],["woods",U]]){if(!u.length&&!(b&&M==="hero"))continue;const _={buf:e.storage({label:`grove.${c.name}.${M}`,data:En(u),usage:["storage","copy-dst"]}),n:u.length};b&&M==="hero"&&g.push({name:c.name,inst:_});const C=new fe(()=>_.buf),T=()=>_.n,O=M==="woods",q={...i,S:G,trees:C,cards:F.cards,bark:F.bark,leafTex:o};for(const[ve,Ie]of[[n,"main"],[t,"refl"]]){const zt=Ie==="refl"&&(b||O);Ie==="refl"&&c.shape==="fern"||ve.draw(Oe,{label:`grove.${c.name}.${M}.leaves.${Ie}`,vertex:"vsLeaf",fragment:"fsLeaf",bind:q,count:k(O),instances:T,cull:"none",enabled:_e,phase:"opaque"}),!zt&&c.shape!=="fern"&&ve.draw(Oe,{label:`grove.${c.name}.${M}.bark.${Ie}`,vertex:"vsBark",fragment:"fsBark",bind:q,count:ie(O),instances:T,cull:"none",enabled:_e,phase:"opaque"})}if(!O&&c.shape!=="fern"){const ve={S:G,trees:C,cards:F.cards,bark:F.bark,leafTex:o};a.draw(Oe,{label:`grove.${c.name}.bark.shadow`,vertex:"vsBarkShadow",fragment:null,bind:ve,count:ie(!1),instances:T,cull:"none",enabled:_e}),a.draw(Oe,{label:`grove.${c.name}.leaves.shadow`,vertex:"vsLeafShadow",fragment:"fsLeafShadow",bind:ve,count:k(!0),instances:T,cull:"none",enabled:_e})}}});const w=nn.filter(c=>!c.woods),z=w.filter(c=>(le[he(c.species)].lanterns??0)>0),A=z.reduce((c,y)=>c+(le[he(y.species)].lanterns??0),0),S=e.storage({label:"grove.lanterns",size:Math.max(1,A)*32,usage:["storage","copy-dst"]}),P=w.filter(c=>le[he(c.species)].seeds),D=new Float32Array(Math.max(1,P.length)*8);P.forEach((c,y)=>{const b=le[he(c.species)],[I,U]=fr(b),x=b.name==="willow"?b.tipGlow:b.glow;D.set([...Cn(c,0,I,0),U*c.s,x[0],x[1],x[2],0],y*8)});const Q=e.storage({label:"grove.emitters",data:D,usage:["storage","copy-dst"]}),B={G:l.G,lanterns:S,emitters:Q};for(const[c,y]of[[n,"main"],[t,"refl"]])A>0&&c.draw(On,{label:`grove.lanterns.${y}`,vertex:"vsLantern",fragment:"fsGlow",bind:B,count:6,instances:A,cull:"none",depthWrite:!1,blend:Rn,phase:"glow",enabled:()=>h&&!on()}),P.length>0&&c.draw(On,{label:`grove.seeds.${y}`,vertex:"vsSeed",fragment:"fsGlow",bind:B,count:6,instances:P.length*or,cull:"none",depthWrite:!1,blend:Rn,phase:"glow",constants:{EMITTERS:P.length},enabled:()=>!on()});return{ready:(async()=>{const[c,y]=await Promise.all([cr(),Ft(),Promise.all([e.ready([r]),Gt(e,["rgba8unorm"])]).then(()=>{e.run([r]),At(e,o)})]);for(const x of c){const L=he(x.name),G=Bn(e,`grove.${x.name}.cards`,x.cards),F=Bn(e,`grove.${x.name}.bark`,x.bark);p[L]={cards:G,bark:F},f[L]=x,m[L]?.set({farCards:x.farCards,trunkVerts:x.trunkVerts}),await Zn()}const b=new Float32Array(Math.max(1,A)*8);let I=0,U=1;for(const x of z){const L=le[he(x.species)],G=f[he(x.species)];if(!G)continue;const F=L.name==="oak"?[1.6,.85,.36]:[L.glow[0]*.7+.5,L.glow[1]*.7+.35,L.glow[2]*.7+.25];for(let k=0;k<G.lanterns.length/4&&I<A;k++,I++){const ie=Cn(x,G.lanterns[k*4],G.lanterns[k*4+1],G.lanterns[k*4+2]);U=U*16807%2147483647,b.set([ie[0],ie[1],ie[2],G.lanterns[k*4+3]*x.s,F[0],F[1],F[2],U/2147483647],I*8)}}S.write(b);for(const{name:x,inst:L}of g){const G=y.filter(F=>F.species===x);L.buf=e.storage({label:`grove.${x}.hero`,data:En(G),usage:["storage","copy-dst"]}),L.n=G.length}h=!0})()}}function Bn(s,e,n){const t=s.storage({label:e,size:Math.max(16,n.byteLength),usage:["storage","copy-dst"]});return n.byteLength&&t.write(n),t}const xn={name:"Bird",size:64,align:16,fields:[{name:"a",offset:0,size:16,type:"vec4f"},{name:"b",offset:16,size:16,type:"vec4f"},{name:"c",offset:32,size:16,type:"vec4f"},{name:"d",offset:48,size:16,type:"vec4f"}]},dr={name:"VOut",size:96,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"world",offset:16,size:12,type:"vec3f"},{name:"n",offset:32,size:12,type:"vec3f"},{name:"q",offset:48,size:12,type:"vec3f"},{name:"top",offset:64,size:12,type:"vec3f"},{name:"look",offset:80,size:16,type:"vec4u"}]},mr={name:"Measure",size:64,align:16,fields:[{name:"body",offset:0,size:16,type:"vec4f"},{name:"wing",offset:16,size:16,type:"vec4f"},{name:"more",offset:32,size:16,type:"vec4f"},{name:"neck",offset:48,size:16,type:"vec4f"}]},ur={name:"Local",size:64,align:16,fields:[{name:"p",offset:0,size:12,type:"vec3f"},{name:"n",offset:16,size:12,type:"vec3f"},{name:"q",offset:32,size:12,type:"vec3f"},{name:"top",offset:48,size:12,type:"vec3f"},{name:"part",offset:60,size:4,type:"u32"}]},vr={name:"NeckPose",size:64,align:16,fields:[{name:"head",offset:0,size:12,type:"vec3f"},{name:"h0",offset:16,size:12,type:"vec3f"},{name:"h1",offset:32,size:12,type:"vec3f"},{name:"bill",offset:48,size:12,type:"vec3f"}]},hr={name:"Plumage",size:32,align:16,fields:[{name:"albedo",offset:0,size:12,type:"vec3f"},{name:"gloss",offset:12,size:4,type:"f32"},{name:"sheen",offset:16,size:4,type:"f32"}]},gr=`struct Frame {
  viewProj: mat4x4f,
  _p1: mat4x4f,
  _p2: mat4x4f,
  _p3: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f, time: f32,
  _p9: vec3f, _p10: f32,
  _p11: vec3f, _p12: f32,
  _p13: vec3f, _p14: u32,
  _p15: vec2f, _p16: vec2f,
  _p17: vec2f, fovY: f32, _p19: f32,
  _p20: vec4f,
  user: vec4f,
  viewProjRel: mat4x4f,
  _p23: mat4x4f,
  _p24: mat4x4f,
  camLo: vec3f,
}`,yr=`struct Globals {
  sunDir: vec3f,
  waterY: f32,
  sunColor: vec3f,
  time: f32,
  skyZenith: vec3f,
  haze: f32,
  skyHorizon: vec3f,
  _p7: f32,
  ambSky: vec3f,
  dusk: f32,
  ambGround: vec3f,
  night: f32,
  _p12: vec4f,
  vp: vec4f,
  lightViewProj: mat4x4f,
  trueSun: vec3f,
  aurora: f32,
  glow: vec3f,
  _p18: f32,
  moonDir: vec3f,
  moonLit: f32,
  palace: vec4f,
  skyTint: vec4f,
}`,xr=`struct VOut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
  @location(1) n: vec3f,
  @location(2) q: vec3f,
  @location(3) top: vec3f,
  @location(4) @interpolate(flat) look: vec4u,
}`,_r=`fn measure(sp: u32) -> Measure {
  var m: Measure;
  switch sp {
    case 0u: { m.body = vec4f(0.2, 0.065, 0.06, 0.022); m.wing = vec4f(0.026, 0.008, 0.19, 0.075); m.more = vec4f(0.065, 0.055, 0.03, 0.32); m.neck = vec4f(0.0, 0.0, 0.3, 0.0); }
    case 1u: { m.body = vec4f(0.36, 0.14, 0.15, 0.03); m.wing = vec4f(0.13, 0.02, 0.7, 0.27); m.more = vec4f(0.13, 0.13, 0.5, 0.62); m.neck = vec4f(0.44, 0.026, 0.12, 1.0); }
    case 2u: { m.body = vec4f(0.46, 0.18, 0.19, 0.038); m.wing = vec4f(0.15, 0.03, 0.92, 0.34); m.more = vec4f(0.15, 0.15, 0.55, 0.66); m.neck = vec4f(0.5, 0.034, 0.1, 1.0); }
    case 3u: { m.body = vec4f(0.78, 0.36, 0.28, 0.05); m.wing = vec4f(0.09, 0.045, 1.1, 0.42); m.more = vec4f(0.14, 0.2, 0.12, 0.6); m.neck = vec4f(0.64, 0.05, 0.14, 0.6); }
    default: { m.body = vec4f(0.3, 0.12, 0.11, 0.04); m.wing = vec4f(0.025, 0.02, 0.5, 0.17); m.more = vec4f(0.14, 0.09, 0.06, 0.36); m.neck = vec4f(0.0, 0.0, 0.34, 0.0); }
  }
  return m;
}`,wr=`fn sphereZ(cell: u32, segs: u32, bands: u32, k: u32) -> vec3f {
  let c = corner6(k);
  let lat = (f32(cell / segs) + c.y) / f32(bands) * BPI;
  let lon = (f32(cell % segs) + c.x) / f32(segs) * 2.0 * BPI;
  return vec3f(cos(lon) * sin(lat), sin(lon) * sin(lat), -cos(lat));
}`,br=`fn wingPoint(m: Measure, sp: u32, s: f32, c: f32, side: f32, phase: f32, amp: f32, fold: f32, dihedral: f32) -> Local {
  var o: Local;
  let half = m.wing.z;
  let chord0 = m.wing.w;
  let ARM = 0.42;
  let hand = saturate((s - ARM) / (1.0 - ARM));
  let taper = mix(1.0, m.more.w, hand);
  let sweep = (s - ARM) * half * m.neck.z * step(ARM, s);
  let upK = saturate(cos(phase)) * saturate(amp * 1.5);
  let recSweep = (s - ARM) * half * 0.22 * upK * step(ARM, s);
  let fingers = m.neck.w * hand * hand * c * 0.25 * sin(s * 40.0);
  let lead = chord0 * 0.35 - sweep - recSweep;
  let chord = chord0 * taper;
  let shoulder = vec3f(side * m.body.y * 0.42, m.body.z * 0.3, m.body.x * 0.1);
  let beat = sin(phase) - 0.18 * sin(2.0 * phase);
  let handBeat = sin(phase - 0.88) - 0.2 * sin(2.0 * (phase - 0.88));
  let ta = dihedral + amp * beat;
  let th = ta + amp * 0.62 * handBeat - amp * (0.2 + 0.22 * upK);
  let armL = ARM * half;
  let x = s * half;
  let handSpan = mix(1.0, 0.84, upK);
  let twistY = (c - 0.35) * chord * amp * (0.34 * cos(phase - 0.35)) * smoothstep(0.15, 0.9, s);
  var lat: vec2f;
  var nUp: vec2f;
  if (x <= armL) { lat = vec2f(cos(ta), sin(ta)) * x; nUp = vec2f(-sin(ta), cos(ta)); }
  else { lat = vec2f(cos(ta), sin(ta)) * armL + vec2f(cos(th), sin(th)) * ((x - armL) * handSpan); nUp = vec2f(-sin(th), cos(th)); }
  let spread = shoulder + vec3f(side * lat.x, lat.y + twistY + fingers * chord, lead - c * chord);
  let L = m.body.x * 0.5;
  let zn = 0.62 - 1.75 * s;
  let back = max(-zn, 0.0);
  let girth = sqrt(max(1.0 - zn * zn, 0.0)) * (1.0 - 0.4 * back * back);
  let r = max(girth, 0.18 * smoothstep(-1.4, -0.85, zn)) * 1.06 + 0.02;
  let phi = mix(0.42, 1.75, c);
  let arch = select(0.0, 0.35 * (1.0 - c) * sin(s * 3.14159), sp == 3u);
  let folded = vec3f(side * sin(phi) * r * m.body.y * 0.5, cos(phi) * r * m.body.z * 0.5 + m.body.z * (0.25 * back * back + arch) + 0.004, zn * L);
  o.p = mix(spread, folded, fold);
  o.top = normalize(mix(vec3f(side * nUp.x, nUp.y, 0.0), vec3f(side, 0.15, 0.0), fold));
  o.n = o.top;
  o.q = vec3f(s, c, 0.0);
  o.part = 3u;
  return o;
}`,zr=`fn neckKey(k: i32, m: Measure, sp: u32, legs: f32) -> NeckPose {
  var o: NeckPose;
  let L = m.body.x * 0.5;
  let H = m.body.z * 0.5;
  let Ln = m.neck.x;
  switch k {
    case -1: {
      o.head = vec3f(0.0, H * 0.95, L + Ln * 0.18);
      o.h0 = vec3f(0.0, -0.05, 0.3);
      o.h1 = vec3f(0.0, -0.32, -0.1);
      o.bill = vec3f(0.0, -0.12, 1.0);
    }
    case 0: {
      o.head = vec3f(0.0, H + Ln * 0.72, L + Ln * 0.12);
      o.h0 = vec3f(0.0, 0.22, 0.42);
      o.h1 = vec3f(0.0, -0.32, -0.55);
      o.bill = vec3f(0.0, -0.22, 1.0);
      if (sp == 3u) { o.head = vec3f(0.0, H + Ln * 0.72, L + Ln * 0.12); o.h0 = vec3f(0.0, 0.5, 0.25); o.h1 = vec3f(0.0, 0.1, -0.35); o.bill = vec3f(0.0, -0.75, 1.0); }
    }
    case 1: {
      o.head = vec3f(0.0, H + Ln * 0.9, L + Ln * 0.26);
      o.h0 = vec3f(0.0, 0.4, 0.05);
      o.h1 = vec3f(0.0, -0.36, -0.06);
      o.bill = vec3f(0.0, -0.12, 1.0);
    }
    default: {
      o.head = vec3f(0.0, -H - legs * 0.85, L + Ln * 0.72);
      o.h0 = vec3f(0.0, 0.12, 0.45);
      o.h1 = vec3f(0.0, 0.38, -0.25);
      o.bill = vec3f(0.0, -1.0, 0.4);
    }
  }
  return o;
}`,kr=`fn neckPose(pose: f32, m: Measure, sp: u32, legs: f32) -> NeckPose {
  let k0 = floor(clamp(pose, -1.0, 2.0));
  let t = clamp(pose, -1.0, 2.0) - k0;
  let a = neckKey(i32(k0), m, sp, legs);
  let b = neckKey(min(i32(k0) + 1, 2), m, sp, legs);
  var o: NeckPose;
  o.head = mix(a.head, b.head, t);
  o.h0 = mix(a.h0, b.h0, t);
  o.h1 = mix(a.h1, b.h1, t);
  o.bill = normalize(mix(a.bill, b.bill, t));
  return o;
}`,Sr=`fn bez(p0: vec3f, p1: vec3f, p2: vec3f, p3: vec3f, t: f32) -> vec3f {
  let u = 1.0 - t;
  return p0 * (u * u * u) + p1 * (3.0 * u * u * t) + p2 * (3.0 * u * t * t) + p3 * (t * t * t);
}`,Pr=`fn bezD(p0: vec3f, p1: vec3f, p2: vec3f, p3: vec3f, t: f32) -> vec3f {
  let u = 1.0 - t;
  return (p1 - p0) * (3.0 * u * u) + (p2 - p1) * (6.0 * u * t) + (p3 - p2) * (3.0 * t * t);
}`,jr=`fn build(vi: u32, B: Bird) -> Local {
  var o: Local;
  let sp = u32(B.b.z);
  let m = measure(sp);
  let L = m.body.x * 0.5;
  let W = m.body.y * 0.5;
  let H = m.body.z * 0.5;
  let hr = m.body.w;
  let phase = B.c.x;
  let amp = B.c.y;
  let fold = B.c.z;
  let dihedral = B.c.w;
  let posture = u32(floor(B.d.z / 1000.0));
  let walkSpd = B.d.z - f32(posture) * 1000.0;
  let walkW = select(0.0, smoothstep(0.02, 0.2, walkSpd), posture == 1u);
  let standing = posture == 1u;
  let legs = select(0.0, m.more.z, standing);
  let hasNeck = m.neck.x > 0.0;
  let heave = select(0.0, -amp * (1.0 - fold) * 0.13 * L * sin(phase - 0.35), posture == 0u);
  let seed = fract(B.d.y * 0.37 + B.b.w * 7.13 + sin(B.a.w * 3.1) * 0.25);
  let slot = G.time * 0.7 + seed * 19.0;
  let si = floor(slot);
  let h0 = (hash12(vec2f(si, seed * 311.7)) * 2.0 - 1.0) * 0.5;
  let h1 = (hash12(vec2f(si + 1.0, seed * 311.7)) * 2.0 - 1.0) * 0.5;
  let still = select(0.0, 1.0, posture >= 1u) * (1.0 - smoothstep(1.2, 1.6, B.d.x));
  let headYaw = mix(h0, h1, smoothstep(0.85, 1.0, slot - si)) * still;
  let chy = cos(headYaw);
  let shy = sin(headYaw);
  var neck = neckPose(B.d.x, m, sp, max(legs, m.more.z * 0.7));
  if (!hasNeck) {
    neck.head = vec3f(0.0, H * 0.95 + hr * 0.4 - heave * 0.75, L * 0.92 + hr * 0.3);
    neck.bill = vec3f(0.0, -0.15, 1.0);
  }
  let headC = neck.head;
  let billDir = normalize(yawed(neck.bill, chy, shy));
  var v = vi;
  o.top = vec3f(0.0, 1.0, 0.0);
  if (v < BODY_V) {
    let s = sphereZ(v / 6u, SB, RB, v % 6u);
    let back = max(-s.z, 0.0);
    let taper = 1.0 - 0.4 * back * back;
    let keel = select(1.0, mix(0.7, 1.0, step(0.0, s.y)), sp == 3u);
    o.p = vec3f(s.x * W * taper, s.y * H * taper * keel + H * 0.25 * back * back, s.z * L);
    o.n = normalize(vec3f(s.x / W, s.y / H, s.z / L));
    o.q = s;
    o.part = 0u;
  } else if (v < BODY_V + HEAD_V) {
    v -= BODY_V;
    let s = sphereZ(v / 6u, SH, RH, v % 6u);
    let fz = billDir;
    let fx = normalize(cross(vec3f(0.0, 1.0, 0.0), fz) + vec3f(1e-4, 0.0, 0.0));
    let fy = cross(fz, fx);
    let hs = s * vec3f(hr * 0.85, hr, hr * 1.2);
    o.p = headC + fx * hs.x + fy * hs.y + fz * hs.z;
    o.n = normalize(fx * s.x + fy * s.y + fz * s.z);
    o.q = s;
    o.part = 1u;
  } else if (v < BODY_V + HEAD_V + BILL_V) {
    v -= BODY_V + HEAD_V;
    let tri = v / 3u;
    let k = v % 3u;
    let bl = m.wing.x;
    let bd = m.wing.y;
    let a0 = f32(tri) * 0.5 * BPI + 0.25 * BPI;
    let a1 = a0 + 0.5 * BPI;
    let base = headC + billDir * hr * 0.85;
    let bx = normalize(cross(vec3f(0.0, 1.0, 0.0), billDir) + vec3f(1e-4, 0.0, 0.0));
    let by = cross(billDir, bx);
    var p = base + billDir * bl;
    if (k == 1u) { p = base + bx * cos(a0) * bd * 0.45 + by * sin(a0) * bd * 0.5; }
    if (k == 2u) { p = base + bx * cos(a1) * bd * 0.45 + by * sin(a1) * bd * 0.5; }
    o.p = p;
    o.n = normalize(bx * cos(a0 + 0.25 * BPI) + by * sin(a0 + 0.25 * BPI));
    o.q = vec3f(select(0.0, 1.0, k == 0u), 0.0, 0.0);
    o.part = 2u;
  } else if (v < BODY_V + HEAD_V + BILL_V + NECK_V) {
    v -= BODY_V + HEAD_V + BILL_V;
    if (!hasNeck) {
      o.p = vec3f(0.0, 0.0, L * 0.5);
      o.n = vec3f(0.0, 1.0, 0.0);
      o.part = 0u;
      o.q = vec3f(0.0, 0.0, 1.0);
    } else {
      let cell = v / 6u;
      let c = corner6(v % 6u);
      let t = (f32(cell / NR) + c.y) / f32(NL);
      let a = (f32(cell % NR) + c.x) / f32(NR) * 2.0 * BPI;
      let Ln = m.neck.x;
      let p0 = vec3f(0.0, H * 0.45, L * 0.78);
      let p3 = headC - billDir * hr * 0.4;
      let p1 = p0 + neck.h0 * Ln;
      let p2 = p3 + neck.h1 * Ln;
      let C = bez(p0, p1, p2, p3, t);
      let T = normalize(bezD(p0, p1, p2, p3, t) + vec3f(0.0, 1e-4, 0.0));
      let nx = normalize(vec3f(1.0, 0.0, 0.0) - T * T.x);
      let ny = cross(T, nx);
      let r = m.neck.y * mix(select(1.5, 1.15, sp == 3u), 0.8, t);
      let dirN = nx * cos(a) + ny * sin(a);
      o.p = C + dirN * r;
      o.n = dirN;
      o.q = vec3f(t, sin(a), 0.0);
      o.part = 6u;
    }
  } else if (v < BODY_V + HEAD_V + BILL_V + NECK_V + 2u * WING_V) {
    v -= BODY_V + HEAD_V + BILL_V + NECK_V;
    let side = select(1.0, -1.0, v >= WING_V);
    v = v % WING_V;
    let cell = v / 6u;
    let c = corner6(v % 6u);
    let a = f32(cell / 3u) + c.x;
    let s = select(0.42 + (a - 2.0) * 0.1933, a * 0.21, a <= 2.0);
    o = wingPoint(m, sp, s, (f32(cell % 3u) + c.y) / 3.0, side, phase, amp, fold, dihedral);
  } else if (v < BODY_V + HEAD_V + BILL_V + NECK_V + 2u * WING_V + TAIL_V) {
    v -= BODY_V + HEAD_V + BILL_V + NECK_V + 2u * WING_V;
    let side = select(1.0, -1.0, v >= 6u);
    let c = corner6(v % 6u);
    let flare = select(0.0, smoothstep(0.22, 0.55, B.b.x), posture == 0u);
    let spread = 1.0 + 0.5 * (1.0 - fold) + 0.28 * saturate(abs(B.b.y)) + 0.45 * flare;
    let rootW = W * 0.55;
    let endW = m.more.y * 0.5 * spread;
    let z = -L * 0.75 - c.y * m.more.x;
    let x = side * c.x * mix(rootW, endW, c.y);
    let tailPitch = select(0.0, amp * (1.0 - fold) * 0.12 * m.more.x * sin(phase - 0.6) - flare * 0.32 * m.more.x, posture == 0u);
    let cock = select(0.0, 0.06, sp == 3u);
    o.p = vec3f(x, H * 0.25 + c.y * (tailPitch + cock), z);
    o.n = vec3f(0.0, 1.0, 0.0);
    o.top = o.n;
    o.q = vec3f(c.x, c.y, 0.0);
    o.part = 4u;
  } else {
    v -= BODY_V + HEAD_V + BILL_V + NECK_V + 2u * WING_V + TAIL_V;
    let side = select(1.0, -1.0, v >= 12u);
    let strip = (v / 6u) % 2u;
    let c = corner6(v % 6u);
    let lw = max(m.body.y * 0.075, 0.008);
    let legPh = phase + select(0.0, BPI, side < 0.0);
    let hip = vec3f(side * W * 0.35, -H * 0.5, -L * 0.05);
    let across = select(vec3f(1.0, 0.0, 0.0), vec3f(0.0, 0.0, 1.0), strip == 1u) * (c.x - 0.5) * lw;
    if (standing) {
      let strideZ = sin(legPh) * legs * 0.45 * walkW;
      let strideY = max(0.0, cos(legPh)) * legs * 0.22 * walkW;
      let foot = vec3f(side * W * 0.28, -H * 0.6 - legs + strideY, -L * 0.05 + legs * 0.12 + strideZ);
      o.p = mix(hip, foot, c.y) + across;
    } else if (posture == 0u && hasNeck && sp != 3u) {
      let flare = smoothstep(0.2, 0.55, B.b.x);
      let foot = hip + mix(vec3f(side * 0.01, -0.03, -m.more.z * 1.05), vec3f(side * 0.03, -m.more.z * 0.95, m.more.z * 0.25), flare);
      o.p = mix(hip, foot, c.y) + across;
    } else {
      o.p = vec3f(0.0, -H * 0.5, 0.0);
    }
    o.n = select(vec3f(0.0, 0.0, 1.0), vec3f(1.0, 0.0, 0.0), strip == 1u);
    o.q = vec3f(c.x, c.y, 0.0);
    o.part = 5u;
  }
  if (posture == 0u) { o.p.y += heave; }
  if (standing) { o.p.y += H * 0.6 + legs; }
  if (posture == 2u) { o.p.y -= H * 0.05; }
  return o;
}`,Lr=`fn buildLow(vi: u32, B: Bird) -> Local {
  var o: Local;
  let m = measure(0u);
  let L = m.body.x * 0.5;
  let W = m.body.y * 0.5;
  let H = m.body.z * 0.5;
  let phase = B.c.x;
  let amp = B.c.y;
  var v = vi;
  o.top = vec3f(0.0, 1.0, 0.0);
  if (v < LOW_BODY_V) {
    let s = sphereZ(v / 6u, 4u, 3u, v % 6u);
    let back = max(-s.z, 0.0);
    let taper = 1.0 - 0.45 * back * back;
    let front = smoothstep(0.55, 1.0, s.z);
    o.p = vec3f(s.x * W * taper * (1.0 - 0.35 * front), s.y * H * taper + H * 0.35 * front, s.z * L * (1.0 + 0.25 * front));
    o.n = normalize(vec3f(s.x / W, s.y / H, s.z / L));
    o.q = s;
    o.part = 0u;
  } else if (v < LOW_BODY_V + 2u * LOW_WING_V) {
    v -= LOW_BODY_V;
    let side = select(1.0, -1.0, v >= LOW_WING_V);
    v = v % LOW_WING_V;
    let cell = v / 6u;
    let c = corner6(v % 6u);
    let s = select(c.x * 0.42, 0.42 + c.x * 0.58, cell == 1u);
    o = wingPoint(m, 0u, s, c.y, side, phase, amp, 0.0, B.c.w);
  } else {
    v -= LOW_BODY_V + 2u * LOW_WING_V;
    let c = corner6(v % 6u);
    let x = (c.x - 0.5) * mix(W * 0.9, m.more.y, c.y);
    o.p = vec3f(x, H * 0.2, -L * 0.75 - c.y * m.more.x);
    o.n = vec3f(0.0, 1.0, 0.0);
    o.q = vec3f(c.x, c.y, 0.0);
    o.part = 4u;
  }
  o.p.y -= amp * 0.13 * L * sin(phase - 0.35);
  return o;
}`,Gr=`fn placeOf(B: Bird) -> mat3x3f {
  let yaw = B.a.w;
  let pitch = B.b.x;
  let roll = B.b.y;
  let F = vec3f(cos(yaw) * cos(pitch), sin(pitch), sin(yaw) * cos(pitch));
  let R0 = normalize(cross(F, vec3f(0.0, 1.0, 0.0)));
  let U0 = cross(R0, F);
  let R = R0 * cos(roll) - U0 * sin(roll);
  let U = U0 * cos(roll) + R0 * sin(roll);
  return mat3x3f(R, U, F);
}`,Ar=`fn _weft_orig_vs(vi: u32, ii: u32) -> VOut {
  let B = birds[ii];
  if (B.d.w <= 0.001) { return hidden(); }
  let sp = u32(B.b.z);
  var l: Local;
  if (LOW) { l = buildLow(vi, B); } else { l = build(vi, B); }
  let M = placeOf(B);
  let dist = length(B.a.xyz - frame.camPos);
  let px = 2.0 * tan(frame.fovY * 0.5) * dist / max(G.vp.w, 1.0);
  let span = measure(sp).wing.z * 2.0 * B.b.w;
  let k = B.b.w * max(1.0, MIN_PX * px / span) * B.d.w;
  let w = B.a.xyz + M * (l.p * k);
  var o: VOut;
  o.pos = clipAt(w);
  o.world = w;
  o.n = normalize(M * l.n);
  o.top = normalize(M * l.top);
  o.q = l.q;
  o.look = vec4u(l.part, sp, u32(B.d.y + 0.5), 0u);
  return o;
}`,Mr=`fn plumage(part: u32, sp: u32, variant: u32, q: vec3f, top: bool, p: vec3f) -> Plumage {
  var o: Plumage;
  o.gloss = 0.0;
  o.sheen = 0.0;
  let fine = hash12(floor(p.xz * 70.0) + floor(p.y * 70.0));
  switch sp {
    case 0u: {
      o.albedo = vec3f(0.022, 0.02, 0.024);
      if (fine > 0.82 && part == 0u) { o.albedo = vec3f(0.3, 0.27, 0.2); }
      if (part == 3u && !top) { o.albedo = vec3f(0.09, 0.085, 0.08); }
      if (part == 2u) { o.albedo = vec3f(0.55, 0.45, 0.12); }
      o.sheen = 1.0;
      o.gloss = 0.5;
    }
    case 1u: {
      o.albedo = vec3f(0.8, 0.8, 0.78) * (0.95 + 0.05 * fine);
      if (part == 2u) { o.albedo = vec3f(0.85, 0.62, 0.08); }
      if (part == 5u) { o.albedo = vec3f(0.025); }
      if (part == 1u && q.z > 0.75 && abs(q.y) < 0.3) { o.albedo = vec3f(0.55, 0.65, 0.3); }
      o.gloss = 0.1;
    }
    case 2u: {
      o.albedo = vec3f(0.3, 0.34, 0.4) * (0.9 + 0.2 * fine);
      if (part == 6u) { o.albedo = mix(vec3f(0.5, 0.47, 0.44), vec3f(0.75, 0.72, 0.68), smoothstep(0.3, -0.6, q.y)); }
      if (part == 1u) { o.albedo = select(vec3f(0.85, 0.85, 0.82), vec3f(0.04), q.y > 0.35); }
      if (part == 3u && (q.x > 0.55 || q.y > 0.7)) { o.albedo = vec3f(0.08, 0.09, 0.11); }
      if (part == 2u) { o.albedo = vec3f(0.75, 0.6, 0.2); }
      if (part == 5u) { o.albedo = vec3f(0.3, 0.28, 0.18); }
      if (part == 0u && q.y < -0.3) { o.albedo = vec3f(0.22, 0.22, 0.24); }
    }
    case 3u: {
      o.albedo = vec3f(0.84, 0.84, 0.82) * (0.96 + 0.04 * fine);
      if (part == 2u) { o.albedo = select(vec3f(0.9, 0.32, 0.04), vec3f(0.02), q.x < 0.25); }
      if (part == 1u && q.z > 0.55 && q.y < 0.3) { o.albedo = vec3f(0.03); }
      if (part == 5u) { o.albedo = vec3f(0.03); }
      o.gloss = 0.12;
    }
    default: {
      let bars = step(0.5, fract(p.y * 90.0 + p.x * 20.0));
      o.albedo = select(mix(vec3f(0.75, 0.72, 0.64), vec3f(0.3, 0.28, 0.26), bars * 0.6), vec3f(0.18, 0.2, 0.25), top);
      if (part == 0u && q.y > 0.2) { o.albedo = vec3f(0.18, 0.2, 0.25); }
      if (part == 1u) { o.albedo = select(vec3f(0.06, 0.06, 0.07), vec3f(0.85, 0.83, 0.78), q.y < -0.2 && q.z > -0.2); }
      if (part == 3u && q.x > 0.7) { o.albedo = vec3f(0.06, 0.065, 0.075); }
      if (part == 2u) { o.albedo = vec3f(0.12, 0.12, 0.14); }
      if (part == 5u) { o.albedo = vec3f(0.85, 0.7, 0.1); }
      o.gloss = 0.15;
    }
  }
  return o;
}`,Tr=`@fragment fn fs(i: VOut) -> @location(0) vec4f {
  let p = i.world;
  if (clipBelowWater(p)) { discard; }
  var n = normalize(i.n);
  let v = normalize(frame.camPos - p);
  let top = dot(i.top, v) > 0.0;
  if (dot(n, v) < 0.0) { n = -n; }
  let pl = plumage(i.look.x, i.look.y, i.look.z, i.q, top, p);
  let l = G.sunDir;
  let ndl = saturate(dot(n, l));
  var vis = 1.0;
  if (ndl > 0.0 || i.look.x == 3u) { vis = sunShadow(p, n); }
  let amb = ambient(n);
  let wrap = saturate(dot(n, l) * 0.5 + 0.5) * 0.12;
  let back = pow(saturate(dot(-v, l)), 4.0);
  let through = select(0.0, back * mix(0.25, 0.7, dot(pl.albedo, vec3f(0.33))), i.look.x == 3u || i.look.x == 4u);
  var c = pl.albedo * (G.sunColor * vis * (ndl + wrap + through) + amb);
  c += G.sunColor * vis * ggx(n, v, l, mix(0.6, 0.3, pl.gloss), vec3f(0.04)) * (0.25 + 0.6 * pl.gloss);
  let slant = 1.0 - saturate(dot(n, v));
  c += pl.sheen * mix(vec3f(0.06, 0.24, 0.12), vec3f(0.22, 0.06, 0.28), slant * slant) * (amb * 0.8 + G.sunColor * vis * ndl * 0.15);
  c += pl.albedo * G.skyHorizon * pow(slant, 3.0) * 0.35;
  if (G.palace.w > 0.0) { c += projectionTake(pl.albedo) * projectedLight(p, n) * G.palace.w; }
  return vec4f(haze(c, p), 1.0);
}`,In=R({id:"worlds/eric-palace-lagoon/life/birds.wgsl",label:"birds",code:gr+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(2) var samp_linear: sampler;
@group(0) @binding(3) var samp_repeat: sampler;
@group(0) @binding(5) var samp_shadow: sampler_comparison;
fn fromEye(p: vec3f) -> vec3f { return (p - frame.camPos) - frame.camLo; }
fn clipAt(p: vec3f) -> vec4f { return frame.viewProjRel * vec4f(fromEye(p), 1.0); }
`+yr+`
@group(1) @binding(0) var<uniform> G: Globals;
@group(1) @binding(1) var shadowMap: texture_depth_2d;
`+K+`
const SKY_PI = 3.14159265;
`+V+`
`+N+`
`+Y+`
`+me+`
fn ambient(n: vec3f) -> vec3f {
  return mix(G.ambGround, G.ambSky, n.y * 0.5 + 0.5);
}
`+Be+`
fn clipBelowWater(p: vec3f) -> bool { return frame.user.x > 0.5 && p.y < G.waterY - 0.02; }
`+re+`
@group(3) @binding(0) var<storage, read> projectors: array<Projector>;
@group(3) @binding(1) var projectorImage: texture_2d_array<f32>;
@group(3) @binding(2) var projectorDepth: texture_depth_2d_array;
const PROJ_MAX = 16u;
const PROJ_TAU = 6.28318531;
fn projectorCount() -> u32 { return min(arrayLength(&projectors), PROJ_MAX); }
`+xe+`
fn projectorUV(ndc: vec2f) -> vec2f { return ndc * vec2f(0.5, -0.5) + 0.5; }
`+ke+`
`+Se+`
`+Pe+`
`+je+`
fn projectionTake(albedo: vec3f) -> vec3f {
  return mix(albedo, vec3f(dot(albedo, vec3f(0.333))), 0.5) * 1.1;
}
struct Bird { a: vec4f, b: vec4f, c: vec4f, d: vec4f }
@group(2) @binding(0) var<storage, read> birds: array<Bird>;
override LOW: bool = false;
override MIN_PX: f32 = 1.6;
const BPI = 3.14159265;
`+xr+`
struct Measure { body: vec4f, wing: vec4f, more: vec4f, neck: vec4f }
`+_r+`
const SB = 10u;
const RB = 7u;
const SH = 6u;
const RH = 4u;
const NR = 8u;
const NL = 8u;
const BODY_V = 420u;
const HEAD_V = 144u;
const BILL_V = 12u;
const NECK_V = 384u;
const WING_V = 90u;
const TAIL_V = 12u;
fn corner6(k: u32) -> vec2f { return vec2f(f32((22u >> k) & 1u), f32((52u >> k) & 1u)); }
`+wr+`
struct Local { p: vec3f, n: vec3f, q: vec3f, top: vec3f, part: u32 }
`+br+`
struct NeckPose { head: vec3f, h0: vec3f, h1: vec3f, bill: vec3f }
`+zr+`
`+kr+`
`+Sr+`
`+Pr+`
fn yawed(v: vec3f, c: f32, s: f32) -> vec3f { return vec3f(v.x * c + v.z * s, v.y, -v.x * s + v.z * c); }
`+jr+`
const LOW_BODY_V = 72u;
const LOW_WING_V = 12u;
`+Lr+`
`+Gr+`
fn hidden() -> VOut {
  var o: VOut;
  o.pos = vec4f(0.0, 0.0, -1.0, 1.0);
  return o;
}
`+Ar+`
struct Plumage { albedo: vec3f, gloss: f32, sheen: f32 }
`+Mr+`
`+Tr+`
override WEFT_INST_BIAS: f32 = 0.0;
`+Z+`
`+Bt,files:["worlds/eric-palace-lagoon/life/birds.wgsl","worlds/eric-palace-lagoon/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-palace-lagoon/shaders/sky.wgsl","packages/core/src/rooms/projection/light.wgsl"],runs:[1,2,4,17,2,22,21,2,29,25,2,34,26,2,38,27,2,41,28,1,7,52,1,32,55,1,37,60,3,15,61,3,20,65,3,43,68,3,48,73,3,55,76,3,60,81,3,67,86,3,74,92,3,82,99,3,91,104,3,99,112,3,109,117,1,143,124,1,153,161,1,193,162,4,21,178,4,38,181,4,42,183,4,45,184,4,48,188,4,54,189,4,57,191,4,60,196,4,66,205,4,77,219,4,92,222,4,96,224,4,100,233,4,110,240,4,119,246,4,127,249,0,20,251,0,24,252,0,26,253,0,28,254,0,30,262,0,42,274,0,55,286,0,70,287,0,73,293,0,80,294,0,84,302,0,93,304,0,96,315,0,108,321,0,116,336,0,134,344,0,143,350,0,150,357,0,158,363,0,165,391,0,195,392,0,197,410,0,216,411,0,219,427,0,236,433,0,243,441,0,252,451,0,263,475,0,288,486,0,300,488,0,303,506,0,322,523,0,340,536,0,354,546,0,365,551,0,372,567,0,389,578,0,401,592,0,416,603,0,428,608,0,434,615,0,442,629,0,457,630,0,459,637,0,467,645,0,476,652,0,485,661,0,495,668,0,503,680,0,516,694,0,531,698,0,536,700,0,539,701,0,541,704,0,545],reflect:{structs:{Frame:E,Globals:H,SkyCurtainArgs:$,SkyClouds:W,Projector:oe,Bird:xn,VOut:dr,Measure:mr,Local:ur,NeckPose:vr,Plumage:hr},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},projectors:{name:"projectors",group:3,binding:0,kind:"storage",type:"array<Projector,0>",elemStruct:"Projector",access:"read"},birds:{name:"birds",group:2,binding:0,kind:"storage",type:"array<Bird,0>",elemStruct:"Bird",access:"read"},shadowMap:{name:"shadowMap",group:1,binding:1,kind:"texture",type:"texture_depth_2d",texture:{dim:"2d",sample:"depth",multisampled:!1}},projectorImage:{name:"projectorImage",group:3,binding:1,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},projectorDepth:{name:"projectorDepth",group:3,binding:2,kind:"texture",type:"texture_depth_2d_array",texture:{dim:"2d-array",sample:"depth",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs",stage:"vertex",resources:["birds","G","frame"],overrides:["WEFT_INST_BIAS","LOW","MIN_PX"]},{name:"fs",stage:"fragment",resources:["frame","G","shadowMap","samp_shadow","projectors","projectorDepth","projectorImage","samp_linear","samp_repeat"],overrides:[],targets:1,targetLocations:[0]}],overrides:{LOW:{type:"bool"},MIN_PX:{type:"f32"},WEFT_INST_BIAS:{type:"f32"}}}}),Or={name:"Sim",size:144,align:16,fields:[{name:"time",offset:0,size:4,type:"f32"},{name:"dt",offset:4,size:4,type:"f32"},{name:"count",offset:8,size:4,type:"u32"},{name:"roost",offset:12,size:4,type:"f32"},{name:"att0",offset:16,size:16,type:"vec4f"},{name:"att1",offset:32,size:16,type:"vec4f"},{name:"att2",offset:48,size:16,type:"vec4f"},{name:"falcon",offset:64,size:16,type:"vec4f"},{name:"player",offset:80,size:16,type:"vec4f"},{name:"roostAt",offset:96,size:16,type:"vec4f"},{name:"swirl",offset:112,size:16,type:"vec4f"},{name:"tileStart",offset:128,size:4,type:"u32"},{name:"tiles",offset:132,size:4,type:"u32"}]},Rr={name:"Boid",size:48,align:16,fields:[{name:"p",offset:0,size:16,type:"vec4f"},{name:"v",offset:16,size:16,type:"vec4f"},{name:"e",offset:32,size:16,type:"vec4f"}]},Cr=`struct Frame {
  _p0: mat4x4f,
  _p1: mat4x4f,
  _p2: mat4x4f,
  _p3: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f, time: f32,
  _p9: vec3f, dt: f32,
}`,Er=`struct Globals {
  _p0: vec3f,
  waterY: f32,
  _p2: vec3f,
  time: f32,
  skyZenith: vec3f,
  haze: f32,
  skyHorizon: vec3f,
  _p7: f32,
  _p8: vec3f,
  dusk: f32,
  _p10: vec3f,
  night: f32,
  lagoon: vec4f,
  _p13: vec4f,
  _p14: mat4x4f,
  trueSun: vec3f,
  aurora: f32,
  glow: vec3f,
  _p18: f32,
  moonDir: vec3f,
  moonLit: f32,
  palace: vec4f,
  skyTint: vec4f,
}`,Br=`struct Sim {
  time: f32,
  dt: f32,
  count: u32,
  roost: f32,
  att0: vec4f,
  att1: vec4f,
  att2: vec4f,
  falcon: vec4f,
  player: vec4f,
  roostAt: vec4f,
  swirl: vec4f,
  tileStart: u32,
  tiles: u32,
}`,Ir=`fn lobe(seed: f32) -> vec4f {
  let k = fract(seed * 7.31 + 0.13);
  if (k < 0.5) { return sim.att0; }
  if (k < 0.8) { return sim.att1; }
  return sim.att2;
}`,Dr=`fn wander(p: vec3f, t: f32, seed: f32) -> vec3f {
  let q = p.xz * 0.045 + vec2f(t * 0.11, seed * 13.0);
  return vec3f(noise2(q) - 0.5, (noise2(q + vec2f(31.0, 7.0)) - 0.5) * 0.6, noise2(q + vec2f(-17.0, 23.0)) - 0.5) * 2.0;
}`,Fr=`@compute @workgroup_size(256)
fn stepFlock(@builtin(global_invocation_id) gid: vec3u, @builtin(local_invocation_id) lid: vec3u) {
  let n = sim.count;
  let i = min(gid.x, n - 1u);
  let me = prev[i];
  let p = me.p.xyz;
  let v = me.v.xyz;
  let seed = me.e.z;
  let dt = min(sim.dt, 0.05);
  var ali = vec3f(0.0);
  var coh = vec3f(0.0);
  var sep = vec3f(0.0);
  var wsum = 0.0;
  let nT = (n + TILE - 1u) / TILE;
  let visit = clamp(sim.tiles, 1u, nT);
  for (var t = 0u; t < visit; t++) {
    let base = ((sim.tileStart + t) % nT) * TILE;
    let j = base + lid.x;
    var q = vec4f(1e6, 1e6, 1e6, 0.0);
    var qv = vec4f(0.0);
    if (j < n && j != i) {
      let o = prev[j];
      if (o.e.w > 0.5) { q = vec4f(o.p.xyz, 1.0); qv = o.v; }
    }
    tp[lid.x] = q;
    tv[lid.x] = qv;
    workgroupBarrier();
    for (var k = 0u; k < TILE; k++) {
      let d = tp[k].xyz - p;
      let r2 = dot(d, d);
      if (r2 < R2) {
        let w = 1.0 - r2 / R2;
        ali += tv[k].xyz * w;
        coh += d * w;
        wsum += w;
        if (r2 < S2) { sep -= d * (1.0 / max(r2, 0.04) - 1.0 / S2); }
      }
    }
    workgroupBarrier();
  }
  let speed = length(v);
  let fwd = v / max(speed, 1e-3);
  var acc = vec3f(0.0);
  if (wsum > 0.0) {
    acc += (ali / wsum - v) * 2.6;
    acc += (coh / wsum) * 1.4;
  }
  sep *= f32(nT) / f32(visit);
  let sepL = length(sep);
  acc += sep / max(sepL, 1e-4) * min(sepL * 2.5, 18.0);
  let A = lobe(seed);
  let toA = A.xyz - p;
  let dA = length(toA);
  let dirA = toA / max(dA, 1e-3);
  let stray = mix(1.0, 0.35, sim.swirl.y);
  acc += dirA * (1.5 + max(dA - A.w, 0.0) * 0.9 * stray);
  acc += (dirA * speed - v) * 0.9 * smoothstep(A.w, A.w + 14.0, dA);
  let flatA = normalize(vec3f(toA.x, 0.0, toA.z) + vec3f(1e-3, 0.0, 0.0));
  acc += cross(flatA, vec3f(0.0, 1.0, 0.0)) * sim.swirl.x * smoothstep(2.0, 16.0, dA);
  acc += wander(p, sim.time, seed) * 0.6;
  let f = p - sim.falcon.xyz;
  let df = length(f);
  if (sim.falcon.w > 0.0 && df < 26.0) {
    let away = f / max(df, 0.1);
    let fear = sim.falcon.w * pow(1.0 - df / 26.0, 2.0);
    acc += (away * 55.0 + cross(away, vec3f(0.0, 1.0, 0.0)) * 18.0 * sign(seed - 0.5)) * fear;
  }
  let fp = p - sim.player.xyz;
  let dp = length(fp);
  if (sim.player.w > 0.5 && dp < 12.0) { acc += fp / max(dp, 0.1) * 30.0 * (1.0 - dp / 12.0); }
  let dome = p - vec3f(G.palace.x, 18.0, G.palace.y);
  let dd = length(dome);
  if (dd < 48.0) { acc += dome / max(dd, 0.1) * 25.0 * (1.0 - dd / 48.0); }
  let ground = max(terrainHeight(p.xz), G.waterY);
  let goingDown = seed < sim.roost;
  if (!goingDown) {
    let low = ground + 9.0 - p.y;
    if (low > 0.0) { acc.y += low * 2.5; }
    if (p.y > 85.0) { acc.y -= (p.y - 85.0) * 1.5; }
  }
  let cruise = 11.5 + 2.5 * fract(seed * 13.7);
  acc += fwd * (cruise - speed) * 1.4;
  var vis = me.e.w;
  let toR = sim.roostAt.xyz - p;
  let dR = length(toR);
  if (goingDown) {
    let flatR = vec3f(toR.x, 0.0, toR.z);
    let dh = length(flatR);
    let around = cross(vec3f(0.0, 1.0, 0.0), flatR / max(dh, 1e-3));
    let aim = sim.roostAt.xyz + vec3f(0.0, min(dh * 0.45, 30.0), 0.0) - p;
    acc = acc * 0.25 + normalize(aim) * 22.0 + around * 7.0 * smoothstep(10.0, 35.0, dh);
    if (dh < sim.roostAt.w * 2.5 && p.y < sim.roostAt.y + 4.0) { vis = max(vis - dt * 1.2, 0.0); }
  } else if (vis < 1.0) {
    vis = min(vis + dt * 0.9, 1.0);
    acc.y += 8.0;
  }
  let aL = length(acc);
  acc = acc / max(aL, 1e-4) * min(aL, 70.0);
  var nv = v + acc * dt;
  let s = length(nv);
  let minS = select(5.0, 2.0, goingDown);
  let maxS = select(24.0, mix(5.0, 24.0, smoothstep(4.0, 30.0, dR)), goingDown);
  nv = nv / max(s, 1e-3) * clamp(s, minS, maxS);
  var np = p + nv * dt;
  if (vis <= 0.0) {
    let h = vec2f(fract(seed * 91.7), fract(seed * 53.3)) - 0.5;
    np = sim.roostAt.xyz + vec3f(h.x * sim.roostAt.w * 2.0, 0.5, h.y * sim.roostAt.w * 2.0);
    nv = vec3f(cos(seed * 40.0), 0.6, sin(seed * 40.0)) * 6.0;
  }
  let right = normalize(cross(fwd, vec3f(0.0, 1.0, 0.0)) + vec3f(1e-4, 0.0, 0.0));
  let lat = dot(acc, right);
  let bank = mix(me.v.w, clamp(lat * 0.07, -1.2, 1.2), min(1.0, dt * 5.0));
  let burst = noise2(vec2f(sim.time * 0.8, seed * 97.0));
  let beating = burst > 0.42 || nv.y > 1.2 || s < 10.5 || abs(lat) > 14.0;
  let amp = mix(me.e.x, select(0.0, 0.95, beating), min(1.0, dt * 7.0));
  var phase = me.p.w;
  if (amp > 0.05) { phase += dt * (10.5 + 2.0 * fract(seed * 5.1)) * FTAU; }
  else { phase += (atan2(sin(-phase), cos(-phase))) * min(1.0, dt * 4.0); }
  phase = phase - floor(phase / FTAU) * FTAU;
  if (gid.x < n) {
    next[i] = Boid(vec4f(np, phase), vec4f(nv, bank), vec4f(amp, 0.0, seed, vis));
    let heading = atan2(nv.z, nv.x);
    let pitch = asin(clamp(nv.y / max(length(nv), 1e-3), -1.0, 1.0)) * 0.8;
    let size = 0.9 + 0.2 * fract(seed * 31.3);
    flock[i] = Bird(vec4f(np, heading), vec4f(pitch, bank, 0.0, size), vec4f(phase, amp, 0.0, 0.1), vec4f(0.0, 0.0, length(nv), vis));
  }
}`,Dn=R({id:"worlds/eric-palace-lagoon/life/flock.wgsl",label:"flock",code:Cr+`
@group(0) @binding(0) var<uniform> frame: Frame;
`+Er+`
@group(1) @binding(0) var<uniform> G: Globals;
`+K+`
`+te+`
`+pe+`
`+de+`
`+Le+`
`+Ge+`
`+Ae+`
`+Me+`
`+Te+`
const SKY_PI = 3.14159265;
`+V+`
`+N+`
`+Y+`
`+Br+`
struct Boid { p: vec4f, v: vec4f, e: vec4f }
struct Bird { a: vec4f, b: vec4f, c: vec4f, d: vec4f }
@group(2) @binding(0) var<uniform> sim: Sim;
@group(2) @binding(1) var<storage, read> prev: array<Boid>;
@group(2) @binding(2) var<storage, read_write> next: array<Boid>;
@group(2) @binding(3) var<storage, read_write> flock: array<Bird>;
const TILE = 256u;
const R2 = 49.0;
const S2 = 1.0;
const FTAU = 6.2831853;
var<workgroup> tp: array<vec4f, TILE>;
var<workgroup> tv: array<vec4f, TILE>;
`+Ir+`
`+Dr+`
`+Fr,files:["worlds/eric-palace-lagoon/life/flock.wgsl","worlds/eric-palace-lagoon/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-palace-lagoon/shaders/sky.wgsl"],runs:[1,2,4,11,2,29,13,1,7,37,1,32,39,1,37,44,1,52,50,1,71,58,1,80,63,1,86,72,1,96,85,1,111,95,1,122,99,1,127,100,1,129,103,1,133,109,3,15,110,3,20,114,3,43,117,3,48,122,3,55,125,3,60,130,3,67,135,3,74,141,3,82,148,3,91,153,3,99,161,3,109,166,1,143,173,0,10,188,0,27,190,0,30,194,0,35,195,0,37,200,0,43,206,0,51,210,0,56,219,0,67,250,0,99,260,0,111,266,0,118,270,0,124,277,0,132,283,0,140,290,0,149,292,0,153,299,0,161,301,0,164,306,0,170,314,0,179,319,0,186,329,0,197],reflect:{structs:{Frame:E,Globals:H,SkyCurtainArgs:$,SkyClouds:W,Sim:Or,Boid:Rr,Bird:xn},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},sim:{name:"sim",group:2,binding:0,kind:"uniform",type:"Sim",struct:"Sim"},prev:{name:"prev",group:2,binding:1,kind:"storage",type:"array<Boid,0>",elemStruct:"Boid",access:"read"},next:{name:"next",group:2,binding:2,kind:"storage",type:"array<Boid,0>",elemStruct:"Boid",access:"read_write"},flock:{name:"flock",group:2,binding:3,kind:"storage",type:"array<Bird,0>",elemStruct:"Bird",access:"read_write"},shadowMap:{name:"shadowMap",group:1,binding:1,kind:"texture",type:"texture_depth_2d",texture:{dim:"2d",sample:"depth",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"stepFlock",stage:"compute",resources:["sim","prev","G","next","flock"],overrides:[],workgroupSize:[256,1,1]}],overrides:{}}}),qr={name:"Life",size:32,align:16,fields:[{name:"player",offset:0,size:16,type:"vec4f"},{name:"show",offset:16,size:16,type:"vec4f"}]},Hr={name:"GOut",size:80,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"uv",offset:16,size:8,type:"vec2f"},{name:"col",offset:32,size:12,type:"vec3f"},{name:"kind",offset:48,size:8,type:"vec2f"},{name:"world",offset:64,size:12,type:"vec3f"}]},$r={name:"Sprite",size:32,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"uv",offset:16,size:8,type:"vec2f"},{name:"dim",offset:24,size:4,type:"f32"}]},Wr=`struct Frame {
  _p0: mat4x4f,
  _p1: mat4x4f,
  _p2: mat4x4f,
  _p3: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f, time: f32,
  camFwd: vec3f, _p10: f32,
  camRight: vec3f, _p12: f32,
  camUp: vec3f, _p14: u32,
  _p15: vec2f, _p16: vec2f,
  _p17: vec2f, fovY: f32, _p19: f32,
  _p20: vec4f,
  user: vec4f,
  viewProjRel: mat4x4f,
  _p23: mat4x4f,
  _p24: mat4x4f,
  camLo: vec3f,
}`,bt=`struct Globals {
  _p0: vec3f,
  waterY: f32,
  _p2: vec3f,
  time: f32,
  skyZenith: vec3f,
  haze: f32,
  skyHorizon: vec3f,
  _p7: f32,
  _p8: vec3f,
  dusk: f32,
  _p10: vec3f,
  night: f32,
  lagoon: vec4f,
  vp: vec4f,
  _p14: mat4x4f,
  trueSun: vec3f,
  aurora: f32,
  glow: vec3f,
  _p18: f32,
  moonDir: vec3f,
  moonLit: f32,
  palace: vec4f,
  skyTint: vec4f,
}`,Vr=`struct GOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
  @location(1) col: vec3f,
  @location(2) @interpolate(flat) kind: vec2f,
  @location(3) world: vec3f,
}`,Nr=`fn sprite(p: vec3f, r: f32, minPx: f32, vi: u32) -> Sprite {
  var s: Sprite;
  let c = vec2f(f32((22u >> vi) & 1u), f32((52u >> vi) & 1u)) * 2.0 - 1.0;
  let d = length(p - frame.camPos);
  let px = 2.0 * tan(frame.fovY * 0.5) * d / max(G.vp.w, 1.0);
  let rr = max(r, minPx * px * 0.5);
  s.dim = (r * r) / (rr * rr);
  let w = p + (frame.camRight * c.x + frame.camUp * c.y) * rr;
  s.pos = clipAt(w);
  s.uv = c;
  return s;
}`,Yr=`fn flash(t: f32, seed: f32, xz: vec2f) -> f32 {
  if (seed < 0.68) {
    let delay = dot(xz, vec2f(0.6, 0.8)) * 0.05 + seed * 0.08;
    let tc = t - delay;
    let cyc = tc / 9.0;
    let ci = floor(cyc);
    let local = (cyc - ci) * 9.0;
    if (hash12(vec2f(ci, seed * 113.0)) > 0.82) { return 0.0; }
    if (local > 3.3) { return 0.0; }
    let k = local / 0.55;
    return flashShape((k - floor(k)) * 0.55);
  }
  let period = 2.0 + fract(seed * 17.3) * 3.5;
  let x = (t + seed * 41.0) / period;
  return flashShape((x - floor(x)) * period) * step(0.4, hash12(vec2f(floor(x), seed * 7.0)));
}`,Ur=`fn flyAt(ii: u32) -> vec4f {
  let h = flies[ii];
  let seed = h.w;
  let t = G.time;
  let ph = seed * 61.0;
  let off = vec3f(
    sin(t * 0.21 + ph) * 1.4 + sin(t * 0.57 + ph * 1.7) * 0.5,
    sin(t * 0.33 + ph * 2.3) * 0.35 + sin(t * 0.9 + ph) * 0.12,
    cos(t * 0.17 + ph * 0.6) * 1.4 + sin(t * 0.49 + ph * 2.9) * 0.5);
  var p = vec3f(h.x + off.x, 0.0, h.z + off.z);
  p.y = terrainHeight(p.xz) + h.y + off.y;
  if (L.player.w > 0.5) {
    let R = 2.6;
    let d = p.xz - L.player.xz;
    let r = length(d);
    let tall = 1.0 - smoothstep(2.2, 3.2, p.y - L.player.y);
    if (r < R && tall > 0.0) {
      let r2 = r + 0.5 * (R - r) * (R - r) / R * tall;
      p = vec3f(L.player.x + d.x / max(r, 1e-3) * r2, p.y + (R - r) / R * 0.35 * tall, L.player.z + d.y / max(r, 1e-3) * r2);
    }
  }
  return vec4f(p, seed);
}`,Jr=`fn _weft_orig_vsFly(vi: u32, ii: u32) -> GOut {
  let f = flyAt(ii);
  let p = f.xyz;
  if (dot(p - frame.camPos, frame.camFwd) < -0.5) { return nowhere(); }
  let lit = flash(G.time, f.w, p.xz);
  let glow = (0.06 + 1.5 * lit) * L.show.x;
  if (glow < 0.004) { return nowhere(); }
  let s = sprite(p, 0.1, 2.6, vi);
  var o: GOut;
  o.pos = s.pos;
  o.uv = s.uv;
  o.world = p;
  let tint = mix(vec3f(0.72, 1.0, 0.22), vec3f(1.0, 0.8, 0.25), step(0.9, fract(f.w * 23.0)));
  o.col = tint * glow * s.dim;
  o.kind = vec2f(0.2, -1.0);
  return o;
}`,Kr=`fn _weft_orig_vsMoth(vi: u32, ii: u32) -> GOut {
  let n = u32(L.show.z);
  if (n == 0u || L.show.y <= 0.0) { return nowhere(); }
  let li = (ii / MOTHS_PER_LAMP) % n;
  let lens = lamps[li * 3u];
  let beam = lamps[li * 3u + 1u];
  let tint = lamps[li * 3u + 2u].xyz;
  if (lens.w <= 0.0) { return nowhere(); }
  let seed = hash12(vec2f(f32(ii) * 1.37, 4.1));
  let h2 = hash12(vec2f(f32(ii) * 2.11, 9.7));
  let h3 = hash12(vec2f(f32(ii) * 0.73, 1.9));
  let t = G.time;
  let A = beam.xyz;
  let side = normalize(cross(A, vec3f(0.0, 1.0, 0.0)) + vec3f(0.0, 0.0, 1e-3));
  let up = cross(side, A);
  let along = mix(0.8, min(beam.w * 0.5, 9.0), seed * seed);
  let ang = t * (2.0 + 3.0 * h2) * select(1.0, -1.0, h3 > 0.5) + seed * 40.0 + sin(t * 1.3 + h3 * 9.0) * 1.5;
  let rad = (0.25 + 0.9 * h3 + 0.2 * along * 0.2) * (0.75 + 0.25 * sin(t * 0.9 + seed * 17.0));
  let dart = vec3f(noise2(vec2f(t * 1.7, seed * 50.0)) - 0.5, noise2(vec2f(t * 1.9, seed * 70.0)) - 0.5, noise2(vec2f(t * 1.5, seed * 90.0)) - 0.5) * 0.6;
  let p = lens.xyz + A * (along + sin(t * 0.7 + seed * 6.0) * 0.4) + (side * cos(ang) + up * sin(ang)) * rad + dart;
  if (dot(p - frame.camPos, frame.camFwd) < -0.5) { return nowhere(); }
  let r = length(p - lens.xyz);
  let light = lens.w * 100.0 / (r * r + 4.0);
  let s = sprite(p, 0.07, 2.2, vi);
  var o: GOut;
  o.pos = s.pos;
  o.uv = s.uv;
  o.world = p;
  o.col = (tint * light * 0.012 + vec3f(0.06, 0.05, 0.04)) * L.show.y * s.dim;
  o.kind = vec2f(0.35, abs(cos(t * 38.0 * (0.8 + 0.4 * h2) + seed * 30.0)));
  return o;
}`,Xr=`@fragment fn fsGlow(i: GOut) -> @location(0) vec4f {
  if (clipBelowWater(i.world)) { discard; }
  let r2 = dot(i.uv, i.uv);
  if (r2 > 1.0) { discard; }
  var a = 0.0;
  if (i.kind.y < 0.0) {
    let core = exp(-r2 / (i.kind.x * i.kind.x * 0.5));
    a = core * 2.5 + exp(-r2 * 5.0) * 0.35;
  } else {
    let open = i.kind.y;
    let wx = abs(i.uv.x) - 0.42 * open;
    let wing = 1.0 - smoothstep(0.7, 1.0, length(vec2f(wx / max(0.25 + 0.4 * open, 0.05), i.uv.y / 0.55)));
    a = wing * 1.4 + exp(-r2 * 6.0) * 0.25;
  }
  let fade = exp(-length(i.world - frame.camPos) * G.haze * 0.8);
  return vec4f(i.col * a * fade, 0.0);
}`,Zr="@vertex fn vsFly(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> GOut { var _wo = _weft_orig_vsFly(vi, ii); _wo.pos = _weft_ibias(_wo.pos, ii); return _wo; }",Qr="@vertex fn vsMoth(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> GOut { var _wo = _weft_orig_vsMoth(vi, ii); _wo.pos = _weft_ibias(_wo.pos, ii); return _wo; }",rn=R({id:"worlds/eric-palace-lagoon/life/glow.wgsl",label:"glow",code:Wr+`
@group(0) @binding(0) var<uniform> frame: Frame;
fn fromEye(p: vec3f) -> vec3f { return (p - frame.camPos) - frame.camLo; }
fn clipAt(p: vec3f) -> vec4f { return frame.viewProjRel * vec4f(fromEye(p), 1.0); }
`+bt+`
@group(1) @binding(0) var<uniform> G: Globals;
`+K+`
`+te+`
`+pe+`
`+de+`
`+Le+`
`+Ge+`
`+Ae+`
`+Me+`
`+Te+`
const SKY_PI = 3.14159265;
`+V+`
`+N+`
`+Y+`
fn clipBelowWater(p: vec3f) -> bool { return frame.user.x > 0.5 && p.y < G.waterY - 0.02; }
struct Life {
  player: vec4f,
  show: vec4f,
}
@group(2) @binding(0) var<uniform> L: Life;
@group(2) @binding(1) var<storage, read> flies: array<vec4f>;
@group(2) @binding(2) var<storage, read> lamps: array<vec4f>;
override MOTHS_PER_LAMP: u32 = 24u;
`+Vr+`
fn nowhere() -> GOut {
  var o: GOut;
  o.pos = vec4f(0.0, 0.0, -1.0, 1.0);
  return o;
}
struct Sprite { pos: vec4f, uv: vec2f, dim: f32 }
`+Nr+`
fn flashShape(x: f32) -> f32 {
  return smoothstep(0.0, 0.07, x) * exp(-max(x - 0.07, 0.0) * 9.0) * step(0.0, x);
}
`+Yr+`
`+Ur+`
`+Jr+`
`+Kr+`
`+Xr+`
override WEFT_INST_BIAS: f32 = 0.0;
`+Z+`
`+Zr+`
`+Qr,files:["worlds/eric-palace-lagoon/life/glow.wgsl","worlds/eric-palace-lagoon/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-palace-lagoon/shaders/sky.wgsl"],runs:[1,2,4,17,2,22,21,2,29,23,2,38,24,2,41,25,1,7,49,1,32,51,1,37,56,1,52,62,1,71,70,1,80,75,1,86,84,1,96,97,1,111,107,1,122,111,1,127,112,1,129,115,1,133,121,3,15,122,3,20,126,3,43,129,3,48,134,3,55,137,3,60,142,3,67,147,3,74,153,3,82,160,3,91,165,3,99,173,3,109,178,1,143,185,1,193,186,0,9,191,0,15,192,0,18,193,0,20,194,0,22,201,0,30,206,0,38,219,0,53,222,0,57,224,0,60,238,0,76,250,0,89,261,0,101,264,0,105,273,0,115,278,0,122,293,0,138,299,0,145,310,0,157,316,0,164,319,0,168,324,0,174,327,0,178],reflect:{structs:{Frame:E,Globals:H,SkyCurtainArgs:$,SkyClouds:W,Life:qr,GOut:Hr,Sprite:$r},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},L:{name:"L",group:2,binding:0,kind:"uniform",type:"Life",struct:"Life"},flies:{name:"flies",group:2,binding:1,kind:"storage",type:"array<vec4f,0>",elem:"vec4f",access:"read"},lamps:{name:"lamps",group:2,binding:2,kind:"storage",type:"array<vec4f,0>",elem:"vec4f",access:"read"},shadowMap:{name:"shadowMap",group:1,binding:1,kind:"texture",type:"texture_depth_2d",texture:{dim:"2d",sample:"depth",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vsFly",stage:"vertex",resources:["flies","G","L","frame"],overrides:["WEFT_INST_BIAS"]},{name:"vsMoth",stage:"vertex",resources:["L","lamps","G","frame"],overrides:["WEFT_INST_BIAS","MOTHS_PER_LAMP"]},{name:"fsGlow",stage:"fragment",resources:["frame","G"],overrides:[],targets:1,targetLocations:[0]}],overrides:{MOTHS_PER_LAMP:{type:"u32"},WEFT_INST_BIAS:{type:"f32"}}}}),e0={name:"JOut",size:96,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"world",offset:16,size:12,type:"vec3f"},{name:"n",offset:32,size:12,type:"vec3f"},{name:"q",offset:48,size:12,type:"vec3f"},{name:"col",offset:64,size:12,type:"vec3f"},{name:"part",offset:80,size:8,type:"vec2f"}]},n0={name:"State",size:80,align:16,fields:[{name:"at",offset:0,size:12,type:"vec3f"},{name:"up",offset:16,size:12,type:"vec3f"},{name:"drift",offset:32,size:12,type:"vec3f"},{name:"size",offset:44,size:4,type:"f32"},{name:"beat",offset:48,size:4,type:"f32"},{name:"phase",offset:52,size:4,type:"f32"},{name:"col",offset:64,size:12,type:"vec3f"}]},t0={name:"POut",size:64,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"world",offset:16,size:12,type:"vec3f"},{name:"light",offset:32,size:16,type:"vec4f"},{name:"at",offset:48,size:8,type:"vec2f"}]},a0=`struct Frame {
  _p0: mat4x4f,
  _p1: mat4x4f,
  _p2: mat4x4f,
  _p3: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f, time: f32,
  camFwd: vec3f, _p10: f32,
  _p11: vec3f, _p12: f32,
  _p13: vec3f, _p14: u32,
  _p15: vec2f, _p16: vec2f,
  _p17: vec2f, fovY: f32, _p19: f32,
  _p20: vec4f,
  user: vec4f,
  viewProjRel: mat4x4f,
  _p23: mat4x4f,
  _p24: mat4x4f,
  camLo: vec3f,
}`,s0=`struct JOut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
  @location(1) n: vec3f,
  @location(2) q: vec3f,
  @location(3) col: vec3f,
  @location(4) @interpolate(flat) part: vec2f,
}`,o0=`fn jellyAt(ii: u32, t: f32) -> State {
  var s: State;
  let h = homes[ii];
  let seed = h.w;
  let a = seed * 6.2831;
  let roam = select(1.0, 0.3, length(h.xz - G.palace.xy) < 20.0);
  let dx = (sin(t * 0.019 + a) * 9.0 + sin(t * 0.043 + a * 3.0) * 3.0) * roam;
  let dz = (cos(t * 0.016 + a * 1.7) * 9.0 + sin(t * 0.051 + a * 2.0) * 3.0) * roam;
  let vx = (cos(t * 0.019 + a) * 0.171 + cos(t * 0.043 + a * 3.0) * 0.129) * roam;
  let vz = (-sin(t * 0.016 + a * 1.7) * 0.144 + cos(t * 0.051 + a * 2.0) * 0.153) * roam;
  let period = 3.4 + 1.8 * fract(seed * 7.7);
  let ph = fract(t / period + seed * 3.0);
  s.phase = ph;
  s.beat = smoothstep(0.0, 0.16, ph) * (1.0 - smoothstep(0.16, 0.8, ph));
  let bob = 0.32 * (smoothstep(0.04, 0.42, ph) - ph) + sin(t * 0.07 + a * 5.0) * 1.2;
  s.at = vec3f(h.x + dx, G.waterY + h.y + bob, h.z + dz);
  s.drift = vec3f(vx, 0.0, vz);
  s.up = normalize(vec3f(vx * 0.9, 1.0, vz * 0.9));
  s.size = 0.55 + 0.75 * fract(seed * 13.1);
  let k = fract(seed * 5.3);
  s.col = vec3f(0.28, 0.85, 1.0);
  if (k > 0.4) { s.col = vec3f(0.62, 0.42, 1.0); }
  if (k > 0.72) { s.col = vec3f(0.35, 1.0, 0.68); }
  if (k > 0.9) { s.col = vec3f(1.0, 0.5, 0.62); }
  return s;
}`,r0=`fn bellProfile(u: f32, beat: f32) -> vec2f {
  let a = u * JPI * 0.5 * 1.08;
  var r = sin(a) * (1.0 - 0.28 * beat * smoothstep(0.3, 1.0, u));
  var y = (1.0 - cos(a)) * (0.78 + 0.22 * beat);
  r -= smoothstep(0.85, 1.0, u) * 0.06;
  return vec2f(r, y);
}`,i0=`fn basis(up: vec3f) -> mat3x3f {
  let x = normalize(cross(up, vec3f(0.0, 0.0, 1.0)) + vec3f(0.0, 0.0, 1e-4));
  let z = cross(x, up);
  return mat3x3f(x, up, z);
}`,l0=`fn _weft_orig_vs(vi: u32, ii: u32) -> JOut {
  if (J.show.x <= 0.002) { return nothing(); }
  let s = jellyAt(ii, G.time);
  if (dot(s.at - frame.camPos, frame.camFwd) < -4.0) { return nothing(); }
  let M = basis(s.up);
  let R = s.size;
  var o: JOut;
  var v = vi;
  let c = vec2f(f32((22u >> (v % 6u)) & 1u), f32((52u >> (v % 6u)) & 1u));
  var p: vec3f;
  var n: vec3f;
  if (v < BELL_V) {
    let cell = v / 6u;
    let u = (f32(cell / BS) + c.y) / f32(BR);
    let ang = (f32(cell % BS) + c.x) / f32(BS) * 2.0 * JPI;
    let scallop = 1.0 + 0.04 * smoothstep(0.75, 1.0, u) * cos(ang * f32(TN));
    let pr = bellProfile(u, s.beat);
    let e = 0.01;
    let pr2 = bellProfile(u + e, s.beat);
    let local = vec3f(cos(ang) * pr.x * scallop, -pr.y, sin(ang) * pr.x * scallop) * R;
    let tang = vec2f(pr2.x - pr.x, -(pr2.y - pr.y));
    let nr = normalize(vec2f(-tang.y, tang.x));
    n = M * normalize(vec3f(cos(ang) * nr.x, -nr.y, sin(ang) * nr.x)) * -1.0;
    p = s.at + M * local;
    o.q = vec3f(u, ang, 0.0);
    o.part = vec2f(0.0, s.beat);
  } else if (v < BELL_V + TENDRIL_V) {
    v -= BELL_V;
    let strand = v / (TS * 6u);
    let seg = (v / 6u) % TS;
    let t = (f32(seg) + c.y) / f32(TS);
    let ang = (f32(strand) + 0.5) / f32(TN) * 2.0 * JPI;
    let rim = bellProfile(0.98, s.beat);
    let len = R * (3.2 + 1.6 * hash12(vec2f(f32(strand), f32(ii))));
    let lag = t * t;
    let sway = vec3f(sin(G.time * 0.8 + ang * 2.0 + t * 4.0), 0.0, cos(G.time * 0.7 + ang * 3.0 + t * 3.5)) * 0.12 * t * len;
    let wave = sin(t * 9.0 - s.phase * 6.2831) * 0.05 * R * t;
    let root = s.at + M * vec3f(cos(ang) * rim.x * R * 0.92, -rim.y * R, sin(ang) * rim.x * R * 0.92);
    let C = root + M * vec3f(cos(ang) * wave, -t * len, sin(ang) * wave) - s.drift * lag * len * 2.2 + sway;
    let d = length(C - frame.camPos);
    let px = 2.0 * tan(frame.fovY * 0.5) * d / max(G.vp.w, 1.0);
    let w = max(0.006 * R * (1.0 - 0.6 * t), px * 0.7);
    let T = normalize(M[1] * -1.0 - s.drift * 2.0 * t + vec3f(1e-4, 0.0, 0.0));
    let side = normalize(cross(T, normalize(C - frame.camPos)));
    p = C + side * (c.x * 2.0 - 1.0) * w;
    n = side;
    o.q = vec3f(t, c.x * 2.0 - 1.0, (0.006 * R) / w);
    o.part = vec2f(1.0, s.beat);
  } else if (v < JELLY_V) {
    v -= BELL_V + TENDRIL_V;
    let arm = v / (AS * 6u);
    let seg = (v / 6u) % AS;
    let t = (f32(seg) + c.y) / f32(AS);
    let ang = f32(arm) / f32(AN) * 2.0 * JPI + t * 1.2 + sin(G.time * 0.4) * 0.2;
    let len = R * 1.5;
    let width = R * 0.22 * (1.0 - 0.5 * t) * (0.7 + 0.3 * sin(t * 18.0 + G.time));
    let top = s.at + M * vec3f(0.0, -R * 0.55, 0.0);
    let C = top + M * vec3f(cos(ang) * R * 0.08, -t * len, sin(ang) * R * 0.08) - s.drift * t * t * len * 1.6;
    let side = M * vec3f(cos(ang), 0.0, sin(ang));
    p = C + side * c.x * width;
    n = M * vec3f(-sin(ang), 0.0, cos(ang));
    o.q = vec3f(t, c.x, 0.0);
    o.part = vec2f(2.0, s.beat);
  } else {
    return nothing();
  }
  o.world = p;
  o.pos = clipAt(p);
  o.n = n;
  o.col = s.col;
  return o;
}`,c0=`@fragment fn fs(i: JOut, @builtin(front_facing) front: bool) -> @location(0) vec4f {
  if (clipBelowWater(i.world)) { discard; }
  let v = normalize(frame.camPos - i.world);
  var c = vec3f(0.0);
  let t = G.time;
  if (i.part.x < 0.5) {
    let u = i.q.x;
    let ang = i.q.y;
    let n = normalize(i.n);
    let edge = pow(1.0 - abs(dot(n, v)), 2.2);
    let canals = pow(abs(cos(ang * 4.0)), 60.0) * smoothstep(0.1, 0.4, u) * (1.0 - smoothstep(0.85, 1.0, u));
    let crown = exp(-u * u * 30.0) * 0.8;
    let beadAng = ang * f32(TN) * 2.0;
    let bead = pow(saturate(cos(beadAng) * 0.5 + 0.5), 30.0) * smoothstep(0.9, 0.99, u);
    let run = 0.4 + 0.6 * pow(saturate(cos(ang - t * 2.3) * 0.5 + 0.5), 4.0);
    let inner = select(0.6, 1.0, front);
    c = i.col * (0.05 + edge * 0.9 + canals * 0.7 + crown) * inner;
    c += mix(i.col, vec3f(1.0), 0.5) * bead * run * 4.0;
    c *= 0.8 + 0.6 * i.part.y;
  } else if (i.part.x < 1.5) {
    let along = i.q.x;
    let across = 1.0 - abs(i.q.y);
    let pulse = pow(saturate(sin(along * 14.0 - t * 2.5) * 0.5 + 0.5), 8.0);
    c = i.col * (0.35 + 1.4 * pulse) * across * i.q.z * (1.0 - along * 0.85);
  } else {
    let frill = smoothstep(0.6, 1.0, abs(i.q.y));
    c = mix(i.col, vec3f(0.9, 0.8, 1.0), 0.3) * (0.08 + 0.5 * frill) * (1.0 - i.q.x * 0.6);
  }
  let fade = exp(-length(i.world - frame.camPos) * G.haze * 0.7);
  return vec4f(c * J.show.x * fade, 0.0);
}`,f0=`struct POut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
  @location(1) @interpolate(flat) light: vec4f,
  @location(2) @interpolate(flat) at: vec2f,
}`,p0=`fn _weft_orig_vsPool(vi: u32, ii: u32) -> POut {
  var o: POut;
  o.pos = vec4f(0.0, 0.0, -1.0, 1.0);
  if (J.show.x <= 0.002) { return o; }
  let s = jellyAt(ii, G.time);
  let h = max(s.at.y - G.waterY, 0.3);
  let r = 1.5 + h * 1.1;
  if (lagoonSdf(s.at.xz) > r) { return o; }
  let c = vec2f(f32((22u >> vi) & 1u), f32((52u >> vi) & 1u)) * 2.0 - 1.0;
  let p = vec3f(s.at.x + c.x * r, G.waterY + 0.015, s.at.z + c.y * r);
  o.world = p;
  o.pos = clipAt(p);
  o.light = vec4f(s.col * (0.8 + 0.6 * s.beat) * s.size * s.size, h);
  o.at = s.at.xz;
  return o;
}`,d0=`@fragment fn fsPool(i: POut) -> @location(0) vec4f {
  let h = i.light.w;
  let d = length(i.world.xz - i.at);
  let r2 = d * d + h * h;
  let lit = h / (r2 * sqrt(r2)) * 1.6;
  let ripple = 0.75 + 0.25 * noise2(i.world.xz * 3.0 + vec2f(G.time * 0.5, G.time * 0.2));
  let fade = exp(-length(i.world - frame.camPos) * G.haze * 0.7);
  let edge = 1.0 - smoothstep(1.0 + h * 0.6, 1.5 + h * 1.1, d);
  return vec4f(i.light.rgb * lit * ripple * edge * fade * J.show.x * 0.5, 0.0);
}`,m0="@vertex fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> JOut { var _wo = _weft_orig_vs(vi, ii); _wo.pos = _weft_ibias(_wo.pos, ii); return _wo; }",u0="@vertex fn vsPool(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> POut { var _wo = _weft_orig_vsPool(vi, ii); _wo.pos = _weft_ibias(_wo.pos, ii); return _wo; }",ln=R({id:"worlds/eric-palace-lagoon/life/jelly.wgsl",label:"jelly",code:a0+`
@group(0) @binding(0) var<uniform> frame: Frame;
fn fromEye(p: vec3f) -> vec3f { return (p - frame.camPos) - frame.camLo; }
fn clipAt(p: vec3f) -> vec4f { return frame.viewProjRel * vec4f(fromEye(p), 1.0); }
`+bt+`
@group(1) @binding(0) var<uniform> G: Globals;
`+K+`
`+te+`
`+pe+`
`+de+`
const SKY_PI = 3.14159265;
`+V+`
`+N+`
`+Y+`
fn clipBelowWater(p: vec3f) -> bool { return frame.user.x > 0.5 && p.y < G.waterY - 0.02; }
struct Jelly {
  show: vec4f,
}
@group(2) @binding(0) var<uniform> J: Jelly;
@group(2) @binding(1) var<storage, read> homes: array<vec4f>;
const JPI = 3.14159265;
const BR = 9u;
const BS = 24u;
const BELL_V = 1296u;
const TN = 12u;
const TS = 14u;
const TENDRIL_V = 1008u;
const AN = 4u;
const AS = 10u;
const JELLY_V = 2544u;
`+s0+`
fn nothing() -> JOut {
  var o: JOut;
  o.pos = vec4f(0.0, 0.0, -1.0, 1.0);
  return o;
}
struct State { at: vec3f, up: vec3f, drift: vec3f, size: f32, beat: f32, phase: f32, col: vec3f }
`+o0+`
`+r0+`
`+i0+`
`+l0+`
`+c0+`
`+f0+`
`+p0+`
`+d0+`
override WEFT_INST_BIAS: f32 = 0.0;
`+Z+`
`+m0+`
`+u0,files:["worlds/eric-palace-lagoon/life/jelly.wgsl","worlds/eric-palace-lagoon/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-palace-lagoon/shaders/sky.wgsl"],runs:[1,2,4,17,2,22,21,2,29,23,2,38,24,2,41,25,1,7,49,1,32,51,1,37,56,1,52,62,1,71,70,1,80,75,3,15,76,3,20,80,3,43,83,3,48,88,3,55,91,3,60,96,3,67,101,3,74,107,3,82,114,3,91,119,3,99,127,3,109,132,1,143,139,1,193,140,0,10,144,0,15,145,0,17,146,0,19,149,0,23,152,0,27,154,0,30,155,0,32,163,0,41,168,0,48,174,0,55,179,0,61,195,0,79,199,0,84,202,0,88,207,0,94,222,0,110,241,0,130,246,0,136,257,0,148,279,0,171,285,0,178,291,0,185,297,0,192,299,0,195,304,0,201,310,0,209,316,0,216,323,0,224,332,0,234,335,0,238,342,0,246],reflect:{structs:{Frame:E,Globals:H,SkyCurtainArgs:$,SkyClouds:W,Jelly:{name:"Jelly",size:16,align:16,fields:[{name:"show",offset:0,size:16,type:"vec4f"}]},JOut:e0,State:n0,POut:t0},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},J:{name:"J",group:2,binding:0,kind:"uniform",type:"Jelly",struct:"Jelly"},homes:{name:"homes",group:2,binding:1,kind:"storage",type:"array<vec4f,0>",elem:"vec4f",access:"read"},shadowMap:{name:"shadowMap",group:1,binding:1,kind:"texture",type:"texture_depth_2d",texture:{dim:"2d",sample:"depth",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs",stage:"vertex",resources:["J","G","homes","frame"],overrides:["WEFT_INST_BIAS"]},{name:"vsPool",stage:"vertex",resources:["J","G","homes","frame"],overrides:["WEFT_INST_BIAS"]},{name:"fs",stage:"fragment",resources:["frame","G","J"],overrides:[],targets:1,targetLocations:[0]},{name:"fsPool",stage:"fragment",resources:["G","frame","J"],overrides:[],targets:1,targetLocations:[0]}],overrides:{WEFT_INST_BIAS:{type:"f32"}}}}),v0={name:"Wake",size:16,align:4,fields:[{name:"first",offset:0,size:4,type:"u32"},{name:"count",offset:4,size:4,type:"u32"},{name:"_p0",offset:8,size:4,type:"u32"},{name:"_p1",offset:12,size:4,type:"u32"}]},h0={name:"WOut",size:48,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"world",offset:16,size:12,type:"vec3f"},{name:"local",offset:32,size:8,type:"vec2f"},{name:"speed",offset:40,size:4,type:"f32"}]},g0=`struct Globals {
  _p0: vec3f,
  waterY: f32,
  sunColor: vec3f,
  _p3: f32,
  skyZenith: vec3f,
  haze: f32,
  skyHorizon: vec3f,
  _p7: f32,
  _p8: vec3f,
  dusk: f32,
  _p10: vec3f,
  night: f32,
  _p12: vec4f,
  _p13: vec4f,
  _p14: mat4x4f,
  trueSun: vec3f,
  aurora: f32,
  glow: vec3f,
  _p18: f32,
  moonDir: vec3f,
  moonLit: f32,
  _p21: vec4f,
  skyTint: vec4f,
}`,y0=`struct WOut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
  @location(1) local: vec2f,
  @location(2) @interpolate(flat) speed: f32,
}`,x0=`fn _weft_orig_vs(vi: u32, ii: u32) -> WOut {
  var o: WOut;
  let B = birds[W.first + ii];
  let speed = B.d.z - floor(B.d.z / 1000.0) * 1000.0;
  o.pos = vec4f(0.0, 0.0, -1.0, 1.0);
  if (B.d.w < 0.01 || speed < 0.02) { return o; }
  let c = vec2f(f32((22u >> vi) & 1u), f32((52u >> vi) & 1u));
  let fwd = vec2f(cos(B.a.w), sin(B.a.w));
  let side = vec2f(-fwd.y, fwd.x);
  let u = mix(-0.6, BEHIND, c.x);
  let v = mix(-ACROSS, ACROSS, c.y);
  let xz = B.a.xz - fwd * u + side * v;
  let p = vec3f(xz.x, G.waterY + 0.01, xz.y);
  o.world = p;
  o.pos = clipAt(p);
  o.local = vec2f(u, v);
  o.speed = speed;
  return o;
}`,_0=`@fragment fn fs(i: WOut) -> @location(0) vec4f {
  let u = i.local.x;
  let v = abs(i.local.y);
  if (u < -0.4) { discard; }
  let k = 0.354;
  let arm = u * k;
  let width = 0.12 + u * 0.06;
  let onArm = exp(-pow((v - arm) / width, 2.0));
  let crests = 0.5 + 0.5 * cos((u * 0.94 + v * 2.6) * 9.0 / (0.6 + i.speed));
  let inside = smoothstep(arm + width, arm - width * 2.0, v);
  let trans = (0.5 + 0.5 * cos(u * 11.0 / (0.5 + i.speed))) * inside * 0.35;
  let fade = smoothstep(-0.4, 0.4, u) * exp(-u * 0.22) * smoothstep(ACROSS, ACROSS * 0.6, v);
  let w = (onArm * crests + trans) * fade * saturate(i.speed * 2.5);
  let to = normalize(i.world - frame.camPos);
  let sky = skyColor(normalize(vec3f(to.x, 0.25, to.z)));
  let glint = sky * 0.4 + G.sunColor * 0.03;
  let fadeFar = 1.0 - smoothstep(60.0, 140.0, length(i.world - frame.camPos));
  return vec4f(glint * w * fadeFar, 0.0);
}`,w0="@vertex fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> WOut { var _wo = _weft_orig_vs(vi, ii); _wo.pos = _weft_ibias(_wo.pos, ii); return _wo; }",Fn=R({id:"worlds/eric-palace-lagoon/life/wake.wgsl",label:"wake",code:Wt+`
@group(0) @binding(0) var<uniform> frame: Frame;
fn fromEye(p: vec3f) -> vec3f { return (p - frame.camPos) - frame.camLo; }
fn clipAt(p: vec3f) -> vec4f { return frame.viewProjRel * vec4f(fromEye(p), 1.0); }
`+g0+`
@group(1) @binding(0) var<uniform> G: Globals;
const SKY_PI = 3.14159265;
`+V+`
`+N+`
`+Y+`
struct Bird { a: vec4f, b: vec4f, c: vec4f, d: vec4f }
@group(2) @binding(0) var<storage, read> birds: array<Bird>;
struct Wake { first: u32,}
@group(2) @binding(1) var<uniform> W: Wake;
const BEHIND = 11.0;
const ACROSS = 5.5;
`+y0+`
`+x0+`
`+_0+`
override WEFT_INST_BIAS: f32 = 0.0;
`+Z+`
`+w0,files:["worlds/eric-palace-lagoon/life/wake.wgsl","worlds/eric-palace-lagoon/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-palace-lagoon/shaders/sky.wgsl"],runs:[1,2,4,17,2,22,21,2,29,23,2,38,24,2,41,25,1,7,49,1,32,51,3,15,52,3,20,56,3,43,59,3,48,64,3,55,67,3,60,72,3,67,77,3,74,83,3,82,90,3,91,95,3,99,103,3,109,108,1,143,115,0,7,117,0,10,119,0,13,121,0,16,127,0,23,146,0,43,152,0,50,155,0,54,157,0,57,159,0,60,165,0,67],reflect:{structs:{Frame:E,Globals:H,SkyCurtainArgs:$,SkyClouds:W,Bird:xn,Wake:v0,WOut:h0},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},W:{name:"W",group:2,binding:1,kind:"uniform",type:"Wake",struct:"Wake"},birds:{name:"birds",group:2,binding:0,kind:"storage",type:"array<Bird,0>",elemStruct:"Bird",access:"read"},shadowMap:{name:"shadowMap",group:1,binding:1,kind:"texture",type:"texture_depth_2d",texture:{dim:"2d",sample:"depth",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs",stage:"vertex",resources:["birds","W","G","frame"],overrides:["WEFT_INST_BIAS"]},{name:"fs",stage:"fragment",resources:["frame","G"],overrides:[],targets:1,targetLocations:[0]}],overrides:{WEFT_INST_BIAS:{type:"f32"}}}}),qn=1,Ne=2,cn=3,fn=4,Je=0,Hn=1,b0=2,$n=3,ce=4,Ye=5,un=16,X=s=>Math.atan2(Math.sin(s),Math.cos(s)),J=(s,e,n)=>Math.min(n,Math.max(e,s)),z0=(s,e,n)=>{const t=J((n-s)/(e-s),0,1);return t*t*(3-2*t)};let pn=20261126;function j(){return pn=Math.imul(pn,1664525)+1013904223>>>0,pn/4294967296}const ge=(()=>{const s=[];for(let e=v.x-v.rx-4;e<=v.x+v.rx+4;e+=1.1)for(let n=v.z-v.rz-4;n<=v.z+v.rz+4;n+=1.1){const t=Qe(e,n);if(t<-.5||t>4)continue;const a=ye-we(e,n);a>.06&&a<.28&&s.push([e,n])}return s})();function Ke(s,e,n,t,a,l){for(let i=0;i<60;i++){const o=ge[j()*ge.length|0];if(!o)break;const r=Math.hypot(o[0]-s,o[1]-e);if(!(r<n||r>t)&&!(a&&Math.hypot(o[0]-a[0],o[1]-a[2])<l))return o}return ge.length?ge[j()*ge.length|0]:[v.x-v.rx+2,v.z]}function k0(){for(let s=0;s<200;s++){const e=ge[j()*ge.length|0];if(e&&e[0]<v.x-6&&Math.abs(e[1]+4)<58)return e}return Ke(v.x,v.z,0,1e9,null,0)}function Ue(s,e){return{sp:s,state:Je,x:0,y:0,z:0,heading:j()*6.283,pitch:0,bank:0,speed:0,vy:0,phase:j()*6.283,amp:0,fold:1,neck:0,neckGoal:0,vis:1,size:.92+j()*.16,variant:0,tx:0,tz:0,cx:0,cz:0,cr:0,spin:1,ang:0,t:2+j()*8,lift:50+j()*120,strike:0,walk:0,id:e}}class S0{birds=[];data;falcon=[0,200,0,0];swans=[];tame=!1;constructor(){for(let n=0;n<7;n++){const t=Ue(qn,this.birds.length),a=k0();t.x=a[0],t.z=a[1],t.y=we(a[0],a[1]),t.heading=Math.atan2(v.z-t.z,v.x-t.x)+(j()-.5)*2,this.birds.push(t)}{const n=Ue(Ne,this.birds.length),t=Ke(v.x+v.rx,v.z-20,0,40,null,0);n.x=t[0],n.z=t[1],n.y=we(t[0],t[1]),n.heading=Math.atan2(v.z-n.z,v.x-n.x),n.size=1,this.birds.push(n)}const e=[[v.x-8,v.z+14,13,1],[v.x+6,v.z-38,17,-1]];for(let n=0;n<3;n++){const t=Ue(cn,this.birds.length),a=e[n<2?0:1];t.state=b0,t.cx=a[0],t.cz=a[1],t.cr=a[2],t.spin=a[3],t.ang=j()*6.283+(n===1?.25:0),n===1&&(t.ang=this.birds[this.birds.length-1].ang-.16),t.x=t.cx+Math.cos(t.ang)*t.cr,t.z=t.cz+Math.sin(t.ang)*t.cr,t.y=ye,t.neck=t.neckGoal=0,t.size=n===1?.9:1,this.swans.push(this.birds.length),this.birds.push(t)}{const n=Ue(fn,this.birds.length);n.state=$n,n.fold=0,n.x=v.x,n.y=65,n.z=v.z,n.cr=38,n.speed=13,n.t=18+j()*10,n.neck=-1,this.birds.push(n)}this.data=new Float32Array(this.birds.length*un)}get count(){return this.birds.length}step(e){const n=Math.min(e.dt,.05);if(n<=0)return;let t=0;for(const a of this.birds)(a.sp===qn||a.sp===Ne)&&a.state===Hn&&t++;for(const a of this.birds)a.sp===cn?this.swim(a,n,e):a.sp===fn?this.hunt(a,n,e):a.state===Je?this.wade(a,n,e,t):this.flight(a,n),a.neck+=(a.neckGoal-a.neck)*Math.min(1,n*(a.neckGoal>1.5?16:a.neck>1.5?5:3));this.write()}wade(e,n,t,a){const l=e.sp===Ne;e.fold+=(1-e.fold)*Math.min(1,n*4),e.amp+=(0-e.amp)*Math.min(1,n*6),e.pitch*=1-Math.min(1,n*4),e.bank*=1-Math.min(1,n*4),e.y=we(e.x,e.z);const i=t.night>.88;if(t.player&&!this.tame){const o=Math.hypot(t.player[0]-e.x,t.player[2]-e.z),r=l?18:12.5;if(o<r*(i?.7:1)&&(e.neckGoal=1,o<r*(i?.55:.8)))return this.takeOff(e,t.player)}if(e.lift-=n,e.lift<0&&a===0&&!i)return this.takeOff(e,null);if(e.t-=n,e.strike-=n,i){e.neckGoal=-1,e.walk=0;return}if(e.strike>0){e.neckGoal=e.strike>.25?2:.9,e.walk=0;return}if(e.t<0){const o=j();if(o<(l?.15:.45)){const r=Ke(e.x,e.z,1,l?3:5,t.player,14);e.tx=r[0],e.tz=r[1],e.walk=1,e.neckGoal=.35,e.t=4+j()*6}else o<(l?.45:.65)?(e.strike=.55+j()*.3,e.t=2+j()*3):(e.neckGoal=j()<.3?1:0,e.t=(l?6:3)+j()*6)}if(e.walk>0){const o=e.tx-e.x,r=e.tz-e.z,f=Math.hypot(o,r),p=Math.atan2(r,o),d=X(p-e.heading);e.heading=X(e.heading+J(d,-n*.9,n*.9));const m=(l?.1:.16)*(.5+.5*Math.max(0,Math.sin(t.time*2.2+e.id)));f<.15||Math.abs(d)>.6?(f<.15&&(e.walk=0),e.speed=0):e.speed=m,e.x+=Math.cos(e.heading)*e.speed*n,e.z+=Math.sin(e.heading)*e.speed*n,e.phase+=n*(e.speed/.22)*Math.PI}else e.speed=0}takeOff(e,n){e.state=Hn,e.walk=0,e.strike=0;const t=Ke(e.x,e.z,28,140,n,40);e.tx=t[0],e.tz=t[1],e.vy=2.6,e.speed=2.5,e.neckGoal=-1,n&&(e.heading=Math.atan2(e.z-n[2],e.x-n[0])),e.lift=80+j()*140,e.t=0}flight(e,n){const t=e.sp===Ne,a=e.tx-e.x,l=e.tz-e.z,i=Math.hypot(a,l),o=we(e.x,e.z),r=t?7:7.5,f=i<16,p=z0(5,.6,i),d=f?o+Math.max(0,i-1.2)*.42:Math.max(o,ye)+7+2*Math.sin(e.id+i*.05),m=f?P0(r,1.2,p):r,h=Math.atan2(l,a),g=J(X(h-e.heading),-n*.75,n*.75);e.heading=X(e.heading+g),e.speed+=(m-e.speed)*Math.min(1,n*1.2);const w=J((d-e.y)*1.1,-2.2,2.8);e.vy+=(w-e.vy)*Math.min(1,n*2.2),e.x+=Math.cos(e.heading)*e.speed*n,e.z+=Math.sin(e.heading)*e.speed*n,e.y+=e.vy*n,e.y<o&&(e.y=o),e.bank+=(J(g/n*e.speed*.12,-.6,.6)-e.bank)*Math.min(1,n*2.5);const z=J(Math.atan2(e.vy,Math.max(e.speed,1))*.7,-.35,.35)+p*.5;e.pitch+=(z-e.pitch)*Math.min(1,n*3),e.fold+=(0-e.fold)*Math.min(1,n*6);const S=f&&p<.4&&e.vy<-.3?.08:p>.4?.85:e.vy>.5?.8:.62;e.amp+=(S-e.amp)*Math.min(1,n*3);const P=(t?2:2.4)*(p>.4?1.4:1);e.amp>.1?e.phase+=n*P*2*Math.PI:e.phase+=X(-e.phase)*Math.min(1,n*3),e.neckGoal=p>.5?.6:-1,i<.7&&e.y-o<.25&&(e.state=Je,e.speed=0,e.vy=0,e.t=3+j()*4,e.neckGoal=1)}swim(e,n,t){e.fold=.9,e.amp=0;let a=.32,l=0,i=0;if(t.player){const g=e.x-t.player[0],w=e.z-t.player[2],z=Math.hypot(g,w);z<9&&(l=g/z,i=w/z,a=.9)}e.ang+=a/e.cr*e.spin*n;const o=Math.sin(t.time*.013+e.id)*6,r=Math.cos(t.time*.011+e.id*2)*9;let f=e.cx+o+Math.cos(e.ang)*e.cr,p=e.cz+r+Math.sin(e.ang)*e.cr;(l||i)&&(f=e.x+l*4,p=e.z+i*4);const d=Math.atan2(p-e.z,f-e.x);e.heading=X(e.heading+J(X(d-e.heading),-n*.35,n*.35)),e.speed+=(a-e.speed)*Math.min(1,n*.6);let m=e.x+Math.cos(e.heading)*e.speed*n,h=e.z+Math.sin(e.heading)*e.speed*n;Qe(m,h)>-5&&(m=e.x,h=e.z,e.heading=X(e.heading+n*.8)),e.x=m,e.z=h,e.y=ye+Math.sin(t.time*.9+e.id)*.012,e.t-=n,e.t<0&&(e.strike=j()<.35?2.5+j()*2:0,e.t=8+j()*14),e.strike-=n,e.neckGoal=e.strike>0?2:.1*Math.sin(t.time*.3+e.id)}hunt(e,n,t){const[a,l,i]=t.flock,o=t.dusk>.42||t.flockAloft<.25;e.vis+=((o?0:1)-e.vis)*Math.min(1,n*.25),e.fold+=((e.state===ce?.62:0)-e.fold)*Math.min(1,n*3),e.t-=n;let r,f,p,d;e.state===ce?(r=a,f=l-25,p=i,d=34,(e.t<0||e.y<l-18)&&(e.state=Ye,e.t=9)):e.state===Ye?(r=a+Math.cos(t.time*.1)*60,f=l+38,p=i+Math.sin(t.time*.1)*60,d=15,(e.t<0||e.y>l+32)&&(e.state=$n,e.t=22+j()*20)):(e.ang+=n*13/e.cr,r=a+Math.cos(e.ang)*e.cr,f=l+36,p=i+Math.sin(e.ang)*e.cr,d=13,e.t<0&&!o&&(e.state=ce,e.t=4.5)),o&&(f=140,d=14);const m=r-e.x,h=f-e.y,g=p-e.z,w=Math.atan2(g,m),z=e.state===ce?2.4:1,A=J(X(w-e.heading),-n*z,n*z);e.heading=X(e.heading+A),e.speed+=(d-e.speed)*Math.min(1,n*(e.state===ce?2.5:1));const S=Math.hypot(m,g),P=e.state===ce?J(h/Math.max(S,1)*e.speed,-30,5):J(h*.6,-6,6);e.vy+=(P-e.vy)*Math.min(1,n*2.5),e.x+=Math.cos(e.heading)*e.speed*n,e.z+=Math.sin(e.heading)*e.speed*n,e.y+=e.vy*n,e.bank+=(J(A/n*e.speed*.08,-.9,.9)-e.bank)*Math.min(1,n*3),e.pitch+=(J(Math.atan2(e.vy,Math.max(e.speed,1)),-1.2,.5)-e.pitch)*Math.min(1,n*4);const D=e.state===Ye||Math.sin(t.time*.4+1.3)>.6;e.amp+=((D?.7:e.state===ce?0:.05)-e.amp)*Math.min(1,n*4),e.amp>.06?e.phase+=n*5.5*2*Math.PI:e.phase+=X(-e.phase)*Math.min(1,n*3);const Q=Math.hypot(e.x-a,e.y-l,e.z-i),B=e.state===ce?1:e.state===Ye?.3:.08;this.falcon[0]=e.x,this.falcon[1]=e.y,this.falcon[2]=e.z,this.falcon[3]=e.vis*B*(Q<60?1:.3)}write(){const e=this.data;for(let n=0;n<this.birds.length;n++){const t=this.birds[n],a=n*un,l=t.sp===cn?2:t.state===Je?1:0;e[a]=t.x,e[a+1]=t.y,e[a+2]=t.z,e[a+3]=t.heading,e[a+4]=t.pitch,e[a+5]=t.bank,e[a+6]=t.sp,e[a+7]=t.size,e[a+8]=t.phase,e[a+9]=t.amp,e[a+10]=t.fold,e[a+11]=t.sp===fn?.04:.1,e[a+12]=t.neck,e[a+13]=t.variant,e[a+14]=l*1e3+Math.min(t.speed,99),e[a+15]=t.vis}}}function P0(s,e,n){return s+(e-s)*n}const se=3072,Wn=12,Vn=4,j0=102,L0=1176,Ze=2e3,be=30,G0=2544,dn=8,Nn=24,ze=[v.x+v.rx+4,we(v.x+v.rx+4,v.z-24)+.6,v.z-24],Re=(s,e,n)=>{const t=Math.min(1,Math.max(0,(n-s)/(e-s)));return t*t*(3-2*t)};function _n(s){let e=s>>>0;return()=>(e=Math.imul(e,1664525)+1013904223>>>0,e/4294967296)}function A0(){const s=_n(7),e=new Float32Array(Ze*4),[n,t]=ae.at,a=qt;for(let l=0;l<Ze;l++){let i=0,o=0,r=0;for(let f=0;f<30;f++){const p=s();if(p<.62){const d=s()*Math.PI*2,m=30+Math.pow(s(),1.8)*44;i=n+Math.cos(d)*m,o=t+Math.sin(d)*m,r=.25+Math.pow(s(),1.5)*2.2}else if(p<.78&&a.length){const d=a[s()*a.length|0],m=s()*Math.PI*2,h=d[2]+.5+s()*4;i=d[0]+Math.cos(m)*h,o=d[1]+Math.sin(m)*h,r=1.5+s()*5}else if(p<.93)i=v.x-v.rx-2+(s()-.5)*14,o=v.z+(s()-.5)*150,r=.3+s()*1.6;else{const d=s()*Math.PI*2,m=Math.sqrt(s())*30;i=n+Math.cos(d)*m,o=t+Math.sin(d)*m,r=.6+s()*4}if(Qe(i,o)>2)break}e.set([i,r,o,s()],l*4)}return e}function M0(){const s=_n(31),e=new Float32Array(be*4),[n,t]=ae.at;for(let a=0;a<be;a++){let l,i,o;if(a<3){const r=s()*Math.PI*2,f=s()*7;l=n+Math.cos(r)*f,i=t+Math.sin(r)*f,o=19+s()*9}else if(a<9)l=24+s()*16,i=t-30+s()*46,o=5+s()*9;else{do l=v.x+(s()-.5)*2*v.rx,i=v.z+(s()-.6)*1.4*v.rz;while(Qe(l,i)>-6);o=2.5+Math.pow(s(),1.4)*15}e.set([l,o,i,s()],a*4)}return e}function Yn(s,e){const n=_n(99),t=new Float32Array(se*Wn),a=Array.from({length:se},(l,i)=>(i+.5)/se);for(let l=a.length-1;l>0;l--){const i=n()*(l+1)|0;[a[l],a[i]]=[a[i],a[l]]}for(let l=0;l<se;l++){const i=a[l],o=n()*2-1,r=n()*Math.PI*2,f=Math.cbrt(n())*16,p=Math.sqrt(1-o*o);let d=s[0]+Math.cos(r)*p*f,m=s[1]+o*f*.5,h=s[2]+Math.sin(r)*p*f;const g=-Math.sin(r)*12,w=Math.cos(r)*12;let z=1;i<e&&(d=ze[0],m=ze[1]+.5,h=ze[2],z=0),t.set([d,m,h,n()*6.283,g,0,w,0,.5,0,i,z],l*Wn)}return t}function T0(s){const{kit:e,scene:n,refl:t,world:a}=s,l=s.projection.bindings,i=e.uniforms(Dn.structs.Sim,"life.flock.sim"),o=Yn([56,38,-32],0),r=e.pingpong(u=>e.storage({label:`life.flock.boids${u}`,size:o.byteLength,usage:["storage","copy-dst"],data:o}),"life.flock"),f=e.storage({label:"life.flock.birds",size:se*un*4,usage:["storage","copy-dst","copy-src"]}),p=e.compute(Dn,{label:"life.flock.step",entry:"stepFlock",bind:{G:a.G,sim:i,prev:r.read,next:r.write,flock:f},threads:[se],enabled:()=>d});let d=!0,m=0,h=!1;const g=new S0,w=e.storage({label:"life.birds",size:g.data.byteLength,usage:["storage","copy-dst"]});w.write(g.data);const z=e.uniforms(rn.structs.Life,"life.glow"),A=e.storage({label:"life.fireflies",size:Ze*16,usage:["storage","copy-dst"],data:A0()}),S=new Float32Array(dn*12),P=e.storage({label:"life.lamps",size:S.byteLength,usage:["storage","copy-dst"]}),D=e.uniforms(ln.structs.Jelly,"life.jelly"),Q=e.storage({label:"life.jellies",size:be*16,usage:["storage","copy-dst"],data:M0()}),B=e.uniforms(Fn.structs.Wake,"life.wake");B.set({first:g.swans[0],count:g.swans.length});let ue=!1,c=!1,y=!1,b=0;const I=()=>!0,U=()=>m<6,x=[],L="add";for(const[u,_]of[[t,"refl"],[n,"main"]])x.push(u.draw(In,{label:`life.starlings.${_}`,phase:"opaque",bind:{...a,...l,birds:f},count:j0,instances:se,cull:"none",constants:{LOW:1,MIN_PX:2},enabled:U})),x.push(u.draw(In,{label:`life.birds.${_}`,phase:"opaque",bind:{...a,...l,birds:w},count:L0,instances:g.count,cull:"none",constants:{LOW:0,MIN_PX:1.2},enabled:I})),x.push(u.draw(rn,{label:`life.fireflies.${_}`,phase:"glow",vertex:"vsFly",fragment:"fsGlow",bind:{...a,L:z,flies:A},count:6,instances:Ze,blend:L,depthWrite:!1,cull:"none",enabled:()=>ue})),x.push(u.draw(rn,{label:`life.moths.${_}`,phase:"glow",vertex:"vsMoth",fragment:"fsGlow",bind:{...a,L:z,lamps:P},count:6,instances:dn*Nn,blend:L,depthWrite:!1,cull:"none",constants:{MOTHS_PER_LAMP:Nn},enabled:()=>c})),x.push(u.draw(ln,{label:`life.jellies.${_}`,phase:"glow",bind:{...a,J:D,homes:Q},count:G0,instances:be,blend:L,depthWrite:!1,cull:"none",enabled:()=>y})),u===n&&(x.push(u.draw(ln,{label:"life.jellies.pool",phase:"glow",vertex:"vsPool",fragment:"fsPool",bind:{...a,J:D,homes:Q},count:6,instances:be,blend:L,depthWrite:!1,cull:"none",enabled:()=>y})),x.push(u.draw(Fn,{label:"life.wakes",phase:"glow",bind:{...a,birds:w,W:B},count:6,instances:g.swans.length,blend:L,depthWrite:!1,cull:"none",enabled:I})));let G=0,F=0;const k=[56,38,-32],ie=[p,r.swap];function _e(u,_,C,T){k[0]=56+14*Math.sin(u*.031),k[1]=38+6*Math.sin(u*.047+1),k[2]=-32+16*Math.sin(u*.023+2);const O=Re(.6,.95,Math.sin(u*.017+.5)),q=Re(.34,.62,_);return i.set({time:u,dt:C,count:se,roost:q,att0:[k[0],k[1],k[2],15],att1:[k[0]+O*16*Math.cos(u*.05),k[1]+O*6,k[2]+O*20*Math.sin(u*.05),10],att2:[k[0]-O*18*Math.cos(u*.04+1),k[1]-O*4,k[2]-O*15*Math.sin(u*.04+1),9],falcon:g.falcon,player:T?[T[0],T[1]+1,T[2],1]:[0,-1e3,0,0],roostAt:[ze[0],ze[1],ze[2],3.5],swirl:[3.2*Math.sin(u*.035),O,0,0],tileStart:F++*Vn%(se/256),tiles:Vn}),q}function M(u){if(b=0,S.fill(0),u>.3)for(const _ of s.projection.projectors){if(b>=dn||!(_.power>0))continue;const C=_.target[0]-_.position[0],T=_.target[1]-_.position[1],O=_.target[2]-_.position[2],q=Math.hypot(C,T,O)||1,ve=b*12;S.set([_.position[0],_.position[1],_.position[2],_.power,C/q,T/q,O/q,q,_.tint[0],_.tint[1],_.tint[2],0],ve),b++}P.write(S)}return{ready:Promise.all([p.ready(),...x.map(u=>u.ready())]).then(()=>{}),frame(u){const _=u.dusk,C=u.player,T=Re(.4,.75,_),O=Re(.45,.8,_),q=Re(.5,.88,_);ue=T>.001,c=O>.001&&b>0,y=q>.001,z.set({player:C?[C[0],C[1],C[2],1]:[0,-1e3,0,0],show:[T,O,b,0]}),D.set({show:[q,be,0,0]})},items(u){const _=Math.min(Math.max(u.dt,0),.06666666666666667);G+=_;const C=_e(G,u.dusk,_,u.player);if(!h&&(h=!0,C>0)){const T=Yn(k,C);r.a.write(T),r.b.write(T)}return m=C>=.999?m+_:0,d=m<8,g.step({dt:_,time:G,dusk:u.dusk,night:u.tod.night,player:u.player,flock:k,flockAloft:1-C}),w.write(g.data),M(u.tod.night),ie}}}const O0=2048,R0={shadowSize:1024,shadowRebake:.002,grassNear:[224,.17,.022],grassFar:[176,.5,.055],rig:{imageSize:256,depthSize:512,depthPerFrame:1}},C0={shadowSize:O0,shadowRebake:1e-5,grassNear:[320,.12,.016],grassFar:[256,.34,.04],rig:{imageSize:512,depthSize:1024,depthPerFrame:2}},E0=1.6,Un=1<<20,Jn=["opaque","water","sky","glow"],B0={color:{srcFactor:"one",dstFactor:"one",operation:"add"},alpha:{srcFactor:"zero",dstFactor:"one",operation:"add"}};class I0{layer;baseReady;meshPromise=null;player=null;kit;globals;vb=null;ib=null;count=0;revealStart=-1;drewWithoutPalace=!1;reflCam=new Xe;reflView;mirror=new Float32Array(16);reflMatrix=new Float32Array(16);sunCam=new Xe;sunView;shadowPass;bakedKey=[0,-1,0];bakeWanted=!1;rig;features;items;lastTime=Number.NaN;showSeen=1;meshSettled=!1;shadowRebake;get hasPalace(){return this.count>0}constructor(e){this.layer=new Tt(e,{near:.1,frame:c=>this.frame(c)});const n=Ct().isMobile?R0:C0;this.shadowRebake=n.shadowRebake;const t=this.kit=this.layer.kit,a=this.globals=t.uniforms(Fe.structs.Globals,"lagoon.globals");a.set({waterY:ye,lagoon:[v.x,v.z,v.rx,v.rz],palace:[ae.at[0],ae.at[1],0,0],reveal:0}),a.set(bn(De(0)));const l=t.texture({label:"lagoon.shadow",format:"depth32float",size:[n.shadowSize,n.shadowSize],usage:["render","sample"]});this.sunCam.ortho={halfWidth:155,halfHeight:155},this.sunCam.near=1,this.sunCam.far=1600,this.sunView=t.view(this.sunCam,[n.shadowSize,n.shadowSize],"lagoon.sun"),this.aimShadow(De(0).keyDir);const i=t.storage({label:"lagoon.palace.none",size:84}),o=t.storage({label:"lagoon.palace.noidx",size:12,usage:["index","copy-dst"]}),r=new fe(()=>this.vb??i),f={buffer:new fe(()=>this.ib??o),format:"uint32"},p=()=>this.count,d=()=>this.count>0,m=t.pass({label:"lagoon.shadow",view:this.sunView,depth:{target:l,clear:0}});m.draw(Fe,{label:"lagoon.palace.shadow",vertex:"vsShadow",fragment:null,indices:f,bind:{pv:r},count:p,cull:"none",enabled:d}),this.shadowPass=m;const h=this.rig=new ka(t,{capacity:$s,...n.rig,label:"lagoon.show"});h.occluders(c=>{c.draw(Fe,{label:"lagoon.palace.projector",vertex:"vsShadow",fragment:null,indices:f,bind:{pv:r},count:p,cull:"none",enabled:d})});const g={G:a,shadowMap:l},w={...g,...h.bindings};this.reflView=this.layer.addView(t.view(this.reflCam,[1,1],"lagoon.reflection")),this.reflView.user[0]=1,this.reflView.user[1]=ye;const z=this.layer.target("reflection","rgba16float"),A=this.layer.target("reflection.depth","depth32float"),S=t.pass({label:"lagoon.reflection",view:this.reflView,color:[{target:z,clear:[0,0,0,0]}],depth:{target:A,clear:0},viewport:this.layer.viewport,phases:Jn}),P=t.pass({label:"lagoon.scene",color:[{target:this.layer.color,clear:[0,0,0,1]}],depth:{target:this.layer.depth,clear:0},viewport:this.layer.viewport,phases:Jn}),D=t.pass({label:"lagoon.beams",color:[{target:this.layer.color,clear:!1}],viewport:this.layer.viewport}),Q=383*383*6;for(const[c,y]of[[S,"refl"],[P,"main"]]){if(c.draw(Fe,{label:`lagoon.palace.${y}`,indices:f,bind:{...w,pv:r},count:p,cull:"none",enabled:d,phase:"opaque",depthLayer:"base"}),c.draw(kn,{label:`lagoon.ground.${y}`,vertex:"vsGround",fragment:"fsGround",bind:w,count:Q,cull:"none",phase:"opaque",depthLayer:"terrain"}),c.draw(Pn,{label:`lagoon.lanterns.${y}`,bind:g,count:396,instances:18,cull:"none",phase:"opaque",depthLayer:"detail"}),c===P){const[b,I,U]=n.grassNear,[x,L,G]=n.grassFar;c.draw(Sn,{label:"lagoon.grass.near",bind:g,count:7,instances:b*b,topology:"triangle-strip",cull:"none",phase:"opaque",constants:{CELL:I,SIDE:b,HOLE:0,WIDTH:U,HEIGHT:.5,FADES:0}}),c.draw(Sn,{label:"lagoon.grass.far",bind:g,count:7,instances:x*x,topology:"triangle-strip",cull:"none",phase:"opaque",constants:{CELL:L,SIDE:x,HOLE:b*I*.5-.2,WIDTH:G,HEIGHT:.55,FADES:1}}),c.draw(As,{label:"lagoon.water",bind:{G:a,shadowMap:l,refl:z},count:6,cull:"none",phase:"water"}),h.drones(c,{phase:"opaque"},{phase:"glow"}),c.draw(Pn,{label:"lagoon.lanterns.halo",vertex:"vsHalo",fragment:"fsHalo",bind:g,count:6,instances:18,cull:"none",depthWrite:!1,blend:B0,phase:"glow"})}c.draw(kn,{label:`lagoon.sky.${y}`,vertex:"vsSky",fragment:"fsSky",bind:{G:a},count:3,depthWrite:!1,depthCompare:"greater-equal",phase:"sky"})}h.beams(D,this.layer.depth);const B={kit:t,scene:P,refl:S,shadow:m,world:g,projection:h},ue=this.features=[so(B),pr(B),T0(B)];this.items=[S,P,D],this.baseReady=Promise.all([t.ready([S,P,D,m,...h.depthPasses]),h.ready,...ue.map(c=>c.ready.catch(y=>console.warn("[palace-lagoon] a part of the room failed to load",y)))]).then(()=>{this.bakeWanted=!0}),this.ensurePalaceMesh()}async ensureReady(){await Promise.all([this.baseReady,this.ensurePalaceMesh()])}ensurePalaceMesh(){if(this.count>0)return Promise.resolve(!0);if(this.meshPromise)return this.meshPromise;const e=(async()=>{const n=await Ht.take();return n?(await this.upload(n),this.rig.invalidateDepth(),this.meshSettled=!0,this.bakeWanted=!0,!0):(this.meshSettled=!0,this.bakeWanted=!0,!1)})();return this.meshPromise=e,e.then(n=>{!n&&this.meshPromise===e&&(this.meshPromise=null)}),e}async upload(e){const n=this.kit,t=n.storage({label:"lagoon.palace.verts",size:e.verts.byteLength,usage:["storage","copy-dst"]}),a=n.storage({label:"lagoon.palace.idx",size:e.indices.byteLength,usage:["index","copy-dst"]});for(const[l,i]of[[t,e.verts],[a,e.indices]])for(let o=0;o<i.byteLength;o+=Un)l.write(new Uint8Array(i,o,Math.min(Un,i.byteLength-o)),o),await Zn();this.vb=t,this.ib=a,this.count=e.count}aimShadow(e){const n=[ae.at[0]+10,0,ae.at[1]];this.sunCam.lookAt([n[0]+e[0]*700,n[1]+e[1]*700,n[2]+e[2]*700],n),this.sunView.update(!0),this.globals.set({lightViewProj:this.sunCam.viewProj}),this.bakedKey[0]=e[0],this.bakedKey[1]=e[1],this.bakedKey[2]=e[2]}frame(e){const n=e.mode==="active",t=e.cameraPosition,a=[t[0],t[1],t[2]],l=n&&this.player?tn(this.player[2],this.player[1]):tn(a[2],a[1]),i=De(l),o=this.mirror;o.fill(0),o[0]=1,o[5]=-1,o[10]=1,o[15]=1,o[13]=2*ye,Ot(e.view,o,this.reflMatrix),this.reflCam.viewOverride=this.reflMatrix,this.count===0?this.drewWithoutPalace=!0:this.revealStart<0&&(this.revealStart=this.drewWithoutPalace?performance.now():0);const r=this.count===0?0:this.revealStart===0?1:Math.min(1,(performance.now()-this.revealStart)/(E0*1e3)),f=D0((l-.12)/.4);this.globals.set(bn(i)),this.globals.set({time:e.time,vp:e.viewport,reveal:r,dusk:l,palace:[ae.at[0],ae.at[1],0,f]});const p=e.time!==this.lastTime;this.lastTime=e.time;const d={time:e.time,dt:e.dt,camPos:a,dusk:l,tod:i,firstView:p,player:n?this.player:null},m=[];if(p){const h=this.player?tn(this.player[2],this.player[1]):l,g=h===l?d:{...d,dusk:h,tod:De(h)};Ws(this.rig,e.time),m.push(...this.rig.update(e.time,{paint:this.showSeen>0})),this.showSeen=0;for(const w of this.features)w.items&&m.push(...w.items(g));if(this.meshSettled){const w=g.tod.keyDir,z=this.bakedKey,A=g.tod.keyColor,S=A[0]+A[1]+A[2]>1e-4,P=Math.acos(Math.min(1,Math.max(-1,w[0]*z[0]+w[1]*z[1]+w[2]*z[2])));(this.bakeWanted||S&&P>this.shadowRebake)&&(this.aimShadow(w),m.push(this.shadowPass),this.bakeWanted=!1)}}this.showSeen=Math.max(this.showSeen,f),this.rig.setView({keyDir:i.keyDir,keyColor:i.keyColor,ambSky:i.ambSky,ambGround:i.ambGround,viewport:e.viewport,hazeDensity:.007*f,lights:i.night,time:e.time});for(const h of this.features)h.frame?.(d);return p?[...m,...this.items]:this.items}}const D0=s=>{const e=Math.min(1,Math.max(0,s));return e*e*(3-2*e)},Kn=new WeakMap;function X0(s){let e=Kn.get(s.device);if(!e){const n=Mt(s),t=Nt()&&!n.compiler?new Vt(n):null;t&&(n.compiler=t),e=new I0(s),t&&e.ensureReady().catch(()=>{}).finally(()=>{n.compiler===t&&(n.compiler=null)}),Kn.set(s.device,e)}return e}export{X0 as lagoonRenderer};
