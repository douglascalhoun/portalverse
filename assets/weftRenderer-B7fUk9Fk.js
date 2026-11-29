import{d as i,_ as o,a as S,b as V,c as R,W as C}from"./weft-CqVi-hud.js";import{cm as O}from"./index-Dt0hVnYn.js";import{_ as u}from"./3a65ed0cbd15-DyAWECiu.js";import{_ as v}from"./ce21e3d01949-BzXm4gd_.js";import{_ as A}from"./6aae23f91e28-CVkBQaCI.js";import{_ as F}from"./0134ebe961d6-BPyIYE5E.js";import{g as L,c as I}from"./index-oysgWH99.js";import"./defineRoom-ho1G5xyy.js";const l={name:"Globals",size:96,align:16,fields:[{name:"timeRain",offset:0,size:16,type:"vec4f"},{name:"player",offset:16,size:16,type:"vec4f"},{name:"trolley",offset:32,size:16,type:"vec4f"},{name:"subway",offset:48,size:16,type:"vec4f"},{name:"ripple",offset:64,size:16,type:"vec4f"},{name:"glitch",offset:80,size:16,type:"vec4f"}]},D=`struct Globals {
  timeRain: vec4f,
  player: vec4f,
  trolley: vec4f,
  _p3: vec4f,
  ripple: vec4f,
  glitch: vec4f,
}`,g=`fn applyMidnightFog(col: vec3f, p: vec3f) -> vec3f {
  let d = length(frame.camPos - p);
  let inSub = select(0.0, 1.0, frame.camPos.y < -1.0);
  let fogCol = mix(vec3f(0.014, 0.02, 0.042), vec3f(0.022, 0.032, 0.055), inSub);
  let dens = select(G.glitch.z, G.glitch.z * 0.72, inSub > 0.5);
  let f = 1.0 - exp(-d * d * dens * dens);
  return mix(col, fogCol, sat(f));
}`,M=`@vertex fn vsStreet(@builtin(vertex_index) vi: u32) -> SOut {
  let corners = array<vec2f, 6>(
    vec2f(-54.0, -54.0), vec2f(54.0, -54.0), vec2f(54.0, 54.0),
    vec2f(-54.0, -54.0), vec2f(54.0, 54.0), vec2f(-54.0, 54.0),
  );
  let xz = corners[vi];
  var o: SOut;
  o.wp = vec3f(xz.x, 0.0, xz.y);
  o.pos = clipAt(o.wp);
  return o;
}`,B=`fn inSubwayCutout(x: f32, z: f32) -> bool {
  if (x >= -13.4 && x <= -7.6 && z >= 15.0 && z <= 17.8) { return true; }
  if (x >= 7.6 && x <= 13.4 && z >= 15.0 && z <= 17.8) { return true; }
  if (x >= -13.4 && x <= -7.6 && z >= -12.8 && z <= -10.0) { return true; }
  if (x >= 7.6 && x <= 13.4 && z >= -12.8 && z <= -10.0) { return true; }
  return false;
}`,$=`@fragment fn fsStreet(i: SOut) -> @location(0) vec4f {
  let wp = i.wp;
  if (inSubwayCutout(wp.x, wp.z)) { discard; }
  let p = wp.xz;
  let ax = abs(wp.x);
  let az = abs(wp.z);
  let t = G.timeRain.x;
  let rain = G.timeRain.y;
  let onRoad = 1.0 - smoothstep(5.6, 6.05, az);
  let tileUV = fract(p * 0.92);
  let mortar = smoothstep(0.0, 0.048, tileUV.x) * (1.0 - smoothstep(0.952, 1.0, tileUV.x))
             * smoothstep(0.0, 0.048, tileUV.y) * (1.0 - smoothstep(0.952, 1.0, tileUV.y));
  let tileHash = hash12(floor(p * 0.92));
  let roadBase = vec3f(0.015, 0.018, 0.026);
  let pedBase = (vec3f(0.026, 0.03, 0.042) + vec3f(tileHash * 0.018)) * (0.68 + mortar * 0.32);
  var col = mix(pedBase, roadBase, onRoad);
  let cwX = 1.0 - smoothstep(3.4, 3.75, ax);
  let cwZ = 1.0 - smoothstep(4.8, 5.3, az);
  let cwStripe = smoothstep(0.28, 0.36, fract(wp.z * 0.85)) * (1.0 - smoothstep(0.74, 0.82, fract(wp.z * 0.85)));
  col = mix(col, vec3f(0.24, 0.26, 0.30), cwX * cwZ * cwStripe * 0.58);
  let outsideCw = smoothstep(3.8, 4.6, ax);
  let centerDash = (1.0 - smoothstep(0.05, 0.11, abs(wp.z - 2.0))) * smoothstep(0.32, 0.38, fract(wp.x * 0.35)) * outsideCw;
  col = mix(col, vec3f(0.55, 0.34, 0.08), centerDash * 0.62);
  let railA = 1.0 - smoothstep(0.03, 0.085, abs(wp.z + 3.85));
  let railB = 1.0 - smoothstep(0.03, 0.085, abs(wp.z + 2.55));
  col += vec3f(0.14, 0.72, 0.92) * max(railA, railB) * 0.65;
  let curb = 1.0 - smoothstep(0.08, 0.18, abs(az - 6.15));
  col = mix(col, vec3f(0.58, 0.42, 0.08), curb * 0.55);
  let puddleWave = sin(p.x * 0.34 + sin(p.y * 0.28) * 1.15) * cos(p.y * 0.31 - p.x * 0.19);
  let puddle = smoothstep(-0.08, 0.42, puddleWave) * mix(0.55, 1.0, rain);
  let vDir = normalize(frame.camPos - wp);
  let fresnel = pow(1.0 - sat(vDir.y), 2.1);
  let shimmer = sin(p.x * 3.4 + p.y * 1.6 + t * 0.85) * 0.16 + 0.84;
  let nwGlow = vec3f(1.05, 0.38, 0.16) * (1.0 - smoothstep(2.0, 16.0, length(p - vec2f(-8.5, -10.5))));
  let neGlow = vec3f(0.12, 0.95, 0.92) * (1.0 - smoothstep(2.0, 16.0, length(p - vec2f(8.5, -10.5))));
  let swGlow = vec3f(0.95, 0.22, 0.62) * (1.0 - smoothstep(2.0, 16.0, length(p - vec2f(-10.5, 11.2))));
  let seGlow = vec3f(0.95, 0.72, 0.22) * (1.0 - smoothstep(2.0, 16.0, length(p - vec2f(9.5, 11.2))));
  let refl = (vec3f(0.06, 0.09, 0.18) + nwGlow * 0.55 + neGlow * 0.52 + swGlow * 0.5 + seGlow * 0.48) * shimmer;
  col += refl * mix(0.16, 0.78, puddle) * (0.28 + 0.72 * fresnel);
  if (G.trolley.y > 0.5) {
    let vd = length(p - vec2f(G.trolley.x, -3.2));
    let pool = (1.0 - smoothstep(0.8, 6.8, vd)) * onRoad * G.trolley.z;
    col += vec3f(0.68, 0.88, 1.05) * pool * mix(0.28, 0.65, puddle);
  }
  let dropCell = fract(p * 1.45);
  let dropSeed = hash12(floor(p * 1.45));
  let dropPhase = fract(t * 1.08 + dropSeed);
  let dropDist = length(dropCell - vec2f(0.5));
  let dropRing = (1.0 - smoothstep(0.0, 0.062, abs(dropDist - dropPhase * 0.42))) * (1.0 - dropPhase) * puddle * rain;
  col += vec3f(0.32, 0.55, 0.72) * dropRing * 0.42;
  let rDist = length(p - G.ripple.xy);
  let rAge = G.ripple.z;
  let wave = rAge * 2.6;
  let stepRing = (1.0 - smoothstep(0.0, 0.38, abs(rDist - wave)))
               * (1.0 - smoothstep(0.15, 2.2, rAge))
               * (sin((rDist - wave) * 18.0) * 0.5 + 0.5);
  col += vec3f(0.26, 0.82, 0.96) * stepRing * 0.55;
  let pDist = length(p - G.player.xz);
  let pMask = select(0.0, 1.0, abs(G.player.y) < 1.2);
  col += vec3f(0.12, 0.32, 0.42) * (1.0 - smoothstep(0.3, 2.4, pDist)) * pMask * 0.22;
  return vec4f(applyMidnightFog(col, wp), 1.0);
}`,x=i({id:"worlds/doug-cassette-station/shaders/street.wgsl",label:"street",code:u+`
@group(0) @binding(0) var<uniform> frame: Frame;
fn fromEye(p: vec3f) -> vec3f { return (p - frame.camPos) - frame.camLo; }
fn clipAt(p: vec3f) -> vec4f { return frame.viewProjRel * vec4f(fromEye(p), 1.0); }
`+D+`
@group(1) @binding(0) var<uniform> G: Globals;
fn sat(x: f32) -> f32 { return clamp(x, 0.0, 1.0); }
`+v+`
`+g+`
struct SOut {
  @builtin(position) pos: vec4f,
  @location(0) wp: vec3f,
}
`+M+`
`+B+`
`+$,files:["worlds/doug-cassette-station/shaders/street.wgsl","worlds/doug-cassette-station/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl"],runs:[1,2,4,17,2,22,21,2,29,23,2,38,24,2,41,25,1,4,26,1,6,27,1,8,28,1,10,29,1,12,30,1,14,31,1,16,34,1,20,35,1,22,40,1,99,48,0,5,52,0,10,63,0,22,64,0,24,70,0,31,73,0,35,78,0,42,83,0,48,86,0,53,90,0,59,93,0,64,96,0,69,98,0,73,103,0,80,109,0,88,114,0,95,120,0,103,127,0,112,130,0,116],reflect:{structs:{Frame:o,Globals:l,SOut:{name:"SOut",size:32,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"wp",offset:16,size:12,type:"vec3f"}]}},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vsStreet",stage:"vertex",resources:["frame"],overrides:[]},{name:"fsStreet",stage:"fragment",resources:["G","frame"],overrides:[],targets:1,targetLocations:[0]}],overrides:{}}}),W={name:"COut",size:80,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"wp",offset:16,size:12,type:"vec3f"},{name:"n",offset:32,size:12,type:"vec3f"},{name:"col",offset:48,size:12,type:"vec3f"},{name:"matId",offset:60,size:4,type:"u32"},{name:"groupId",offset:64,size:4,type:"u32"}]},T=`struct Globals {
  timeRain: vec4f,
  player: vec4f,
  trolley: vec4f,
  subway: vec4f,
  _p4: vec4f,
  glitch: vec4f,
}`,z=`fn pointLight(p: vec3f, n: vec3f, v: vec3f, lp: vec3f, lcol: vec3f, radius: f32, specPow: f32, specAmt: f32) -> vec3f {
  let toL = lp - p;
  let d2 = dot(toL, toL);
  if (d2 > radius * radius) { return vec3f(0.0); }
  let d = sqrt(d2) + 1e-4;
  let L = toL / d;
  let att = sat(1.0 - d / radius);
  let falloff = att * att / (1.0 + d2 * 0.045);
  let ndl = max(dot(n, L), 0.0);
  let h = normalize(L + v);
  let spec = pow(max(dot(n, h), 0.0), specPow) * specAmt;
  return lcol * falloff * (ndl + spec);
}`,k=`fn shadeMidnight(p: vec3f, n: vec3f, v: vec3f, albedo: vec3f, rough: f32, metal: f32) -> vec3f {
  let inSub = select(0.0, 1.0, p.y < -0.5);
  let skyCol = mix(vec3f(0.08, 0.13, 0.24), vec3f(0.08, 0.12, 0.17), inSub);
  let grdCol = mix(vec3f(0.045, 0.032, 0.042), vec3f(0.04, 0.045, 0.06), inSub);
  let hemi = mix(grdCol, skyCol, n.y * 0.5 + 0.5);
  let moonDir = normalize(vec3f(-0.38, 0.82, 0.42));
  let moonNdl = max(dot(n, moonDir), 0.0) * (1.0 - inSub * 0.92);
  let hMoon = normalize(moonDir + v);
  let specPow = mix(64.0, 8.0, rough);
  let specAmt = mix(0.65, 0.12, rough) * (0.4 + 0.6 * metal);
  let moonSpec = pow(max(dot(n, hMoon), 0.0), specPow) * specAmt * (1.0 - inSub * 0.95);
  var light = hemi + vec3f(0.18, 0.27, 0.44) * moonNdl;
  var specLight = vec3f(0.25, 0.36, 0.58) * moonSpec;
  if (p.y < -0.2) {
    light += pointLight(p, n, v, vec3f(0.0, -1.0, -13.0), vec3f(0.55, 0.85, 1.15), 24.0, specPow, specAmt);
    light += pointLight(p, n, v, vec3f(-12.2, -1.5, 4.1), vec3f(1.25, 0.72, 0.22), 18.0, specPow, specAmt);
    light += pointLight(p, n, v, vec3f(-12.5, -1.5, -4.8), vec3f(0.18, 0.95, 1.1), 16.0, specPow, specAmt);
    light += pointLight(p, n, v, vec3f(12.2, -1.6, 5.4), vec3f(1.0, 0.32, 0.62), 16.0, specPow, specAmt);
    if (G.subway.y > 0.5) {
      light += pointLight(p, n, v, vec3f(G.subway.x, -2.2, -16.8), vec3f(1.15, 0.78, 0.35), 20.0, specPow, specAmt);
    }
  } else if (p.y > 10.2) {
    light += pointLight(p, n, v, vec3f(4.2, 16.0, -13.1), vec3f(1.35, 0.82, 0.26), 22.0, specPow, specAmt);
    light += pointLight(p, n, v, vec3f(13.0, 14.8, -13.6), vec3f(1.1, 0.75, 0.25), 11.0, specPow, specAmt);
  } else {
    light += pointLight(p, n, v, vec3f(0.0, 5.8, 0.0), vec3f(0.85, 0.54, 0.28), 26.0, specPow, specAmt);
    light += pointLight(p, n, v, vec3f(-11.0, 2.8, 11.2), vec3f(0.18, 0.88, 1.05), 14.0, specPow, specAmt);
    light += pointLight(p, n, v, vec3f(11.0, 4.0, -11.5), vec3f(1.05, 0.26, 0.55), 18.0, specPow, specAmt);
    if (G.trolley.y > 0.5) {
      light += pointLight(p, n, v, vec3f(G.trolley.x, 1.8, -3.2), vec3f(0.85, 0.95, 1.1) * G.trolley.z, 15.0, specPow, specAmt);
    }
  }
  let fresnel = pow(1.0 - sat(dot(n, v)), 3.0);
  let wetSheen = mix(vec3f(0.07, 0.14, 0.22), vec3f(0.16, 0.12, 0.18), sat(p.y * 0.08)) * fresnel * (1.0 - rough * 0.65);
  return albedo * light + specLight + wetSheen;
}`,q=`struct COut {
  @builtin(position) pos: vec4f,
  @location(0) wp: vec3f,
  @location(1) n: vec3f,
  @location(2) col: vec3f,
  @location(3) @interpolate(flat) matId: u32,
  @location(4) @interpolate(flat) groupId: u32,
}`,E=`@vertex fn vsCity(@builtin(vertex_index) vi: u32) -> COut {
  let o = vi * 10u;
  let wp = vec3f(cityVerts[o], cityVerts[o + 1u], cityVerts[o + 2u]);
  let n = vec3f(cityVerts[o + 3u], cityVerts[o + 4u], cityVerts[o + 5u]);
  let col = vec3f(cityVerts[o + 6u], cityVerts[o + 7u], cityVerts[o + 8u]);
  let matId = u32(cityVerts[o + 9u] + 0.5);
  var out: COut;
  out.wp = wp;
  out.n = n;
  out.col = col;
  out.matId = matId;
  out.groupId = 0u;
  out.pos = clipAt(wp);
  return out;
}`,U=`fn shadeCitySurface(i: COut) -> vec3f {
  let p = i.wp;
  let n = normalize(i.n);
  let v = normalize(frame.camPos - p);
  let t = G.timeRain.x;
  if (i.matId == 6u) {
    var glow = i.col;
    if (i.groupId >= 30u && i.groupId <= 32u) {
      let scan = 0.78 + 0.22 * sin(p.y * 140.0 - t * 9.0);
      let pulse = 0.85 + 0.25 * sin(t * 4.5 + f32(i.groupId) * 2.1);
      let bar = smoothstep(0.65, 0.98, sin(p.y * 18.0 + t * 3.2 + f32(i.groupId)));
      glow = glow * scan * pulse + vec3f(0.35, 0.45, 0.55) * bar;
    }
    return applyMidnightFog(glow, p);
  }
  var albedo = i.col;
  var rough = 0.82;
  var metal = 0.12;
  if (i.matId == 0u) {
    let streak = 0.86 + 0.14 * sin(p.x * 3.1 + p.z * 2.7 + sin(p.y * 0.8));
    albedo *= streak;
    rough = 0.68;
    if (abs(n.y) < 0.3 && p.y > 4.2 && p.y < 25.0) {
      let along = p.x * abs(n.z) + p.z * abs(n.x);
      let wx = fract(along * 0.48);
      let wy = fract(p.y * 0.34);
      let cell = vec2f(floor(along * 0.48), floor(p.y * 0.34));
      let rnd = hash12(cell + vec2f(floor(p.x * 0.1), floor(p.z * 0.1)));
      let inWin = step(0.24, wx) * step(wx, 0.76) * step(0.22, wy) * step(wy, 0.74);
      if (inWin > 0.5 && rnd > 0.78) {
        let winCol = select(vec3f(0.18, 0.75, 0.88), vec3f(1.15, 0.72, 0.24), rnd > 0.87);
        return applyMidnightFog(winCol * (0.55 + 0.45 * rnd), p);
      }
    }
  } else if (i.matId == 1u) {
    let u = p.x * abs(n.z) + p.z * abs(n.x) + p.x * abs(n.y);
    let w = p.y * (1.0 - abs(n.y)) + p.z * abs(n.y);
    let gx = smoothstep(0.0, 0.05, fract(u * 1.8)) * (1.0 - smoothstep(0.95, 1.0, fract(u * 1.8)));
    let gy = smoothstep(0.0, 0.05, fract(w * 1.8)) * (1.0 - smoothstep(0.95, 1.0, fract(w * 1.8)));
    albedo *= 0.74 + 0.26 * gx * gy;
    rough = 0.36;
    metal = 0.22;
  } else if (i.matId == 2u) {
    rough = 0.34;
    metal = 0.78;
  } else if (i.matId == 3u) {
    rough = 0.62;
    metal = 0.56;
  } else if (i.matId == 4u) {
    let grain = 0.9 + 0.1 * sin(p.x * 14.0 + p.z * 11.0);
    albedo *= grain;
    rough = 0.48;
    metal = 0.08;
  } else if (i.matId == 5u) {
    rough = 0.16;
    metal = 0.72;
  }
  let lit = shadeMidnight(p, n, v, albedo, rough, metal);
  return applyMidnightFog(lit, p);
}`,j=`@vertex fn vsDynamic(@builtin(vertex_index) vi: u32) -> COut {
  let o = vi * 11u;
  var wp = vec3f(dynVerts[o], dynVerts[o + 1u], dynVerts[o + 2u]);
  var n = vec3f(dynVerts[o + 3u], dynVerts[o + 4u], dynVerts[o + 5u]);
  let col = vec3f(dynVerts[o + 6u], dynVerts[o + 7u], dynVerts[o + 8u]);
  let matId = u32(dynVerts[o + 9u] + 0.5);
  let gid = u32(dynVerts[o + 10u] + 0.5);
  let t = G.timeRain.x;
  var hidden = false;
  if (gid == 1u) {
    if (G.subway.y < 0.5) { hidden = true; }
    wp.x += G.subway.x;
  } else if (gid == 2u) {
    if (G.trolley.y < 0.5) { hidden = true; }
    wp.x += G.trolley.x;
  } else if (gid == 3u) {
    let a = t * 1.45;
    let c = cos(a);
    let s = sin(a);
    let rx = wp.x * c + wp.z * s;
    let rz = -wp.x * s + wp.z * c;
    wp = vec3f(rx + 1.2, wp.y + 14.3, rz - 14.3);
    n = vec3f(n.x * c + n.z * s, n.y, -n.x * s + n.z * c);
  } else if (gid >= 20u && gid <= 27u) {
    let phase = f32(gid - 20u) * 1.3;
    let sway = sin(t * 2.1 + phase) * 0.085;
    wp.x += sway;
    wp.z += cos(t * 1.7 + phase) * 0.04;
  } else if (gid == 40u) {
    let eff = max(G.glitch.x, G.glitch.y);
    if (eff < 0.03 || G.timeRain.w < 0.5) {
      hidden = true;
    } else {
      let a = t * 1.8;
      let c = cos(a);
      let s = sin(a);
      let rx = wp.x * c + wp.z * s;
      let rz = -wp.x * s + wp.z * c;
      let j = sin(t * 42.0) * 0.07 * eff;
      wp = vec3f(rx, wp.y, rz) * (0.75 + 0.35 * eff) + G.player.xyz + vec3f(j, 1.25, -j);
    }
  }
  var out: COut;
  out.wp = wp;
  out.n = n;
  out.col = col;
  out.matId = matId;
  out.groupId = gid;
  out.pos = select(clipAt(wp), vec4f(0.0, 0.0, -2.0, 1.0), hidden);
  return out;
}`,H=`@fragment fn fsDynamic(i: COut) -> @location(0) vec4f {
  if (i.groupId == 2u) {
    let solidOp = G.trolley.z;
    let wireOp = G.trolley.w;
    if (solidOp < 0.99) {
      let gx = abs(fract(i.wp.x * 2.2) - 0.5);
      let gy = abs(fract(i.wp.y * 2.2) - 0.5);
      let gz = abs(fract(i.wp.z * 2.2) - 0.5);
      let edge = step(0.42, max(gx, max(gy, gz)));
      let dither = hash12(floor(i.pos.xy * 0.5));
      if (edge > 0.5 && wireOp > 0.05) {
        return vec4f(applyMidnightFog(vec3f(0.18, 1.45, 1.65) * (0.6 + wireOp), i.wp), 1.0);
      }
      if (dither > solidOp) { discard; }
    }
  }
  return vec4f(shadeCitySurface(i), 1.0);
}`,_=i({id:"worlds/doug-cassette-station/shaders/city.wgsl",label:"city",code:u+`
@group(0) @binding(0) var<uniform> frame: Frame;
fn fromEye(p: vec3f) -> vec3f { return (p - frame.camPos) - frame.camLo; }
fn clipAt(p: vec3f) -> vec4f { return frame.viewProjRel * vec4f(fromEye(p), 1.0); }
`+T+`
@group(1) @binding(0) var<uniform> G: Globals;
fn sat(x: f32) -> f32 { return clamp(x, 0.0, 1.0); }
`+v+`
`+z+`
`+k+`
`+g+`
@group(2) @binding(0) var<storage, read> cityVerts: array<f32>;
@group(2) @binding(1) var<storage, read> dynVerts: array<f32>;
`+q+`
`+E+`
`+U+`
@fragment fn fsCity(i: COut) -> @location(0) vec4f {
  return vec4f(shadeCitySurface(i), 1.0);
}
`+j+`
`+H,files:["worlds/doug-cassette-station/shaders/city.wgsl","worlds/doug-cassette-station/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl"],runs:[1,2,4,17,2,22,21,2,29,23,2,38,24,2,41,25,1,4,26,1,6,27,1,8,28,1,10,29,1,12,30,1,14,31,1,16,34,1,20,35,1,22,40,1,35,53,1,50,55,1,53,58,1,57,64,1,64,66,1,68,67,1,70,75,1,79,78,1,83,85,1,92,87,1,95,89,1,99,97,0,6,99,0,9,107,0,21,113,0,28,122,0,38,127,0,45,129,0,48,137,0,57,140,0,61,141,0,63,157,0,80,165,0,89,168,0,93,171,0,97,176,0,103,179,0,107,182,0,111,185,0,118,193,0,127,194,0,129,195,0,131,198,0,135,201,0,139,209,0,148,214,0,154,227,0,168,236,0,178,237,0,180],reflect:{structs:{Frame:o,Globals:l,COut:W},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},cityVerts:{name:"cityVerts",group:2,binding:0,kind:"storage",type:"array<f32,0>",elem:"f32",access:"read"},dynVerts:{name:"dynVerts",group:2,binding:1,kind:"storage",type:"array<f32,0>",elem:"f32",access:"read"},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vsCity",stage:"vertex",resources:["cityVerts","frame"],overrides:[]},{name:"vsDynamic",stage:"vertex",resources:["dynVerts","G","frame"],overrides:[]},{name:"fsCity",stage:"fragment",resources:["frame","G"],overrides:[],targets:1,targetLocations:[0]},{name:"fsDynamic",stage:"fragment",resources:["G","frame"],overrides:[],targets:1,targetLocations:[0]}],overrides:{}}}),Y={name:"POut",size:64,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"wp",offset:16,size:12,type:"vec3f"},{name:"n",offset:32,size:12,type:"vec3f"},{name:"uv",offset:48,size:8,type:"vec2f"}]},N=`struct POut {
  @builtin(position) pos: vec4f,
  @location(0) wp: vec3f,
  @location(1) n: vec3f,
  @location(2) uv: vec2f,
}`,X=`@vertex fn vsPoster(@builtin(vertex_index) vi: u32) -> POut {
  let o = vi * 8u;
  let wp = vec3f(posterVerts[o], posterVerts[o + 1u], posterVerts[o + 2u]);
  let n = vec3f(posterVerts[o + 3u], posterVerts[o + 4u], posterVerts[o + 5u]);
  let uv = vec2f(posterVerts[o + 6u], posterVerts[o + 7u]);
  var out: POut;
  out.wp = wp;
  out.n = n;
  out.uv = uv;
  out.pos = clipAt(wp);
  return out;
}`,Z=`@fragment fn fsPoster(i: POut) -> @location(0) vec4f {
  let tex = textureSample(posterAtlas, samp_linear, i.uv).rgb;
  let n = normalize(i.n);
  let v = normalize(frame.camPos - i.wp);
  let lit = shadeMidnight(i.wp, n, v, tex, 0.45, 0.1) + tex * 0.46;
  return vec4f(applyMidnightFog(lit, i.wp), 1.0);
}`,J=i({id:"worlds/doug-cassette-station/shaders/posters.wgsl",label:"posters",code:u+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(2) var samp_linear: sampler;
fn fromEye(p: vec3f) -> vec3f { return (p - frame.camPos) - frame.camLo; }
fn clipAt(p: vec3f) -> vec4f { return frame.viewProjRel * vec4f(fromEye(p), 1.0); }
struct Globals {
  _p0: vec4f,
  _p1: vec4f,
  trolley: vec4f,
  subway: vec4f,
  _p4: vec4f,
  glitch: vec4f,
}
@group(1) @binding(0) var<uniform> G: Globals;
fn sat(x: f32) -> f32 { return clamp(x, 0.0, 1.0); }
`+z+`
`+k+`
`+g+`
@group(2) @binding(0) var<storage, read> posterVerts: array<f32>;
@group(2) @binding(1) var posterAtlas: texture_2d<f32>;
`+N+`
`+X+`
`+Z,files:["worlds/doug-cassette-station/shaders/posters.wgsl","worlds/doug-cassette-station/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl"],runs:[1,2,4,17,2,22,21,2,29,24,2,38,25,2,41,26,1,4,27,1,6,28,1,8,29,1,10,30,1,12,31,1,14,32,1,16,35,1,20,36,1,35,49,1,50,51,1,53,54,1,57,60,1,64,62,1,68,63,1,70,71,1,79,74,1,83,81,1,92,83,1,95,85,1,99,93,0,4,95,0,7,101,0,14,106,0,20,113,0,28,117,0,33],reflect:{structs:{Frame:o,Globals:l,POut:Y},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},posterVerts:{name:"posterVerts",group:2,binding:0,kind:"storage",type:"array<f32,0>",elem:"f32",access:"read"},posterAtlas:{name:"posterAtlas",group:2,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vsPoster",stage:"vertex",resources:["posterVerts","frame"],overrides:[]},{name:"fsPoster",stage:"fragment",resources:["posterAtlas","samp_linear","frame","G"],overrides:[],targets:1,targetLocations:[0]}],overrides:{}}}),K=`@fragment fn fsSky(i: FullscreenOut) -> @location(0) vec4f {
  let dir = viewRay(i.uv);
  let elev = clamp(dir.y, 0.0, 1.0);
  let t = G.timeRain.x;
  let rain = G.timeRain.y;
  let reveal = G.timeRain.z;
  let skyUV = dir.xz / max(elev + 0.28, 0.28);
  let snapTime = floor(t * 24.0);
  let cell = floor(skyUV * 310.0);
  let snowA = fract(sin(dot(cell + vec2f(snapTime * 1.7, snapTime * 3.1), vec2f(127.1, 311.7))) * 43758.5453);
  let snowB = fract(sin(dot(cell * 0.5 + vec2f(snapTime * 0.9, snapTime * 2.3), vec2f(269.5, 183.3))) * 21345.12);
  let scanBand = sin(elev * 320.0 - t * 18.0) * 0.14 + 0.86;
  let trackingBar = smoothstep(0.92, 1.0, sin(elev * 9.0 - t * 0.55) * 0.5 + 0.5);
  let grain = mix(snowA, snowB, 0.42) * scanBand;
  let staticSky = vec3f(
    grain * 0.24 + trackingBar * 0.09,
    grain * 0.28 + trackingBar * 0.14,
    grain * 0.36 + trackingBar * 0.20,
  );
  let starGrid = skyUV * 18.0;
  let starCell = floor(starGrid);
  let starLocal = fract(starGrid) - vec2f(0.5);
  let starHash = hash12(starCell);
  let starOff = vec2f(hash12(starCell + 13.7), hash12(starCell + 41.3)) * 0.6 - 0.3;
  let starDist = length(starLocal - starOff);
  let starTwinkle = sin(t * 3.4 + starHash * 31.4) * 0.35 + 0.65;
  let starPin = (1.0 - smoothstep(0.012, 0.085, starDist))
              * smoothstep(0.76, 0.98, starHash)
              * starTwinkle
              * smoothstep(0.14, 0.52, elev);
  let staticWithStars = staticSky + vec3f(1.2, 0.95, 0.48) * starPin * reveal;
  let drift1 = skyUV + vec2f(t * 0.024, t * 0.012);
  let drift2 = skyUV * 1.85 + vec2f(-t * 0.018, t * 0.02);
  let wisp1 = sin(drift1.x * 1.8 + sin(drift1.y * 1.5) * 1.1) * cos(drift1.y * 1.6 - drift1.x * 0.6);
  let wisp2 = sin(drift2.x * 2.5 - drift2.y * 2.1 + 0.9) * 0.52;
  let cloudField = wisp1 + wisp2;
  let cloudThresh = mix(-0.05, -0.52, rain);
  let cloudMask = smoothstep(cloudThresh, cloudThresh + 0.95, cloudField) * smoothstep(0.02, 0.22, elev);
  let nightCloud = vec3f(0.014, 0.020, 0.042);
  let neonUnderGlow = mix(vec3f(0.14, 0.045, 0.085), vec3f(0.04, 0.14, 0.18), sin(dir.x * 2.2) * 0.5 + 0.5);
  let cloudCol = mix(nightCloud, neonUnderGlow, (1.0 - smoothstep(0.05, 0.46, elev)) * 0.72);
  let horizonCol = vec3f(0.036, 0.022, 0.048);
  let horizonFog = 1.0 - smoothstep(0.0, 0.28, elev);
  let cloudOp = clamp(cloudMask * mix(0.68, 0.92, rain) * (1.0 - reveal * 0.24), 0.22, 0.92);
  var col = mix(staticWithStars, cloudCol, cloudOp);
  col = mix(col, horizonCol, horizonFog * 0.92);
  return vec4f(col, 1.0);
}`,Q=i({id:"worlds/doug-cassette-station/shaders/sky.wgsl",label:"sky",code:A+`
@group(0) @binding(0) var<uniform> frame: Frame;
`+V+`
struct Globals {
  timeRain: vec4f,
}
@group(1) @binding(0) var<uniform> G: Globals;
`+v+`
struct FullscreenOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f }
`+R+`
`+K,files:["worlds/doug-cassette-station/shaders/sky.wgsl","worlds/doug-cassette-station/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/fullscreen.wgsl"],runs:[1,2,4,13,2,29,15,2,84,16,2,87,19,1,4,20,1,6,21,1,17,23,1,22,28,3,2,36,0,5,42,0,12,49,0,20,55,0,28,67,0,42,72,0,48,74,0,51,77,0,55,79,0,58,82,0,62],reflect:{structs:{Frame:o,Globals:l,FullscreenOut:S},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs_fullscreen",stage:"vertex",resources:[],overrides:[]},{name:"fsSky",stage:"fragment",resources:["frame","G"],overrides:[],targets:1,targetLocations:[0]}],overrides:{}}}),ee={name:"RainOut",size:32,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"uv",offset:16,size:8,type:"vec2f"},{name:"alpha",offset:24,size:4,type:"f32"}]},te=`struct Frame {
  _p0: mat4x4f,
  _p1: mat4x4f,
  _p2: mat4x4f,
  _p3: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f, _p8: f32,
  _p9: vec3f, _p10: f32,
  camRight: vec3f, _p12: f32,
  _p13: vec3f, _p14: u32,
  _p15: vec2f, _p16: vec2f,
  _p17: vec2f, _p18: f32, _p19: f32,
  _p20: vec4f,
  _p21: vec4f,
  viewProjRel: mat4x4f,
  _p23: mat4x4f,
  _p24: mat4x4f,
  camLo: vec3f,
}`,ne=`fn hash21(n: f32) -> vec2f {
  let p = fract(vec2f(n * 0.1031, n * 0.1030) + vec2f(0.31, 0.73));
  let q = p + dot(p, p.yx + 33.33);
  return fract((q.xx + q.yx) * q.xy);
}`,se=`fn _weft_orig_vsRain(vi: u32, ii: u32) -> RainOut {
  var out: RainOut;
  if (G.timeRain.w < 0.5 || G.player.w > 0.5 || f32(ii) >= G.ripple.w) {
    out.pos = vec4f(0.0, 0.0, -2.0, 1.0);
    out.uv = vec2f(0.0);
    out.alpha = 0.0;
    return out;
  }
  let h1 = hash21(f32(ii) * 1.13 + 7.1);
  let h2 = hash21(f32(ii) * 3.71 + 19.3);
  let t = G.timeRain.x;
  let speed = 13.0 + h2.x * 5.5;
  let spanY = 20.0;
  let baseY = max(0.2, G.player.y - 3.0);
  let y = baseY + fract(h2.y - (t * speed) / spanY) * spanY;
  let rx = (fract(h1.x - frame.camPos.x / 34.0) - 0.5) * 34.0 + frame.camPos.x;
  let rz = (fract(h1.y - frame.camPos.z / 34.0) - 0.5) * 34.0 + frame.camPos.z;
  let center = vec3f(rx, y, rz);
  let corners = array<vec2f, 6>(
    vec2f(-1.0, -1.0), vec2f(1.0, -1.0), vec2f(1.0, 1.0),
    vec2f(-1.0, -1.0), vec2f(1.0, 1.0), vec2f(-1.0, 1.0),
  );
  let q = corners[vi];
  let streakW = 0.011;
  let streakH = 0.44 + h2.x * 0.22;
  let slant = vec3f(-0.04, 1.0, 0.02);
  let wp = center + frame.camRight * (q.x * streakW) + slant * (q.y * streakH);
  let dist = length(center - frame.camPos);
  let fade = (1.0 - smoothstep(10.0, 22.0, dist)) * smoothstep(0.6, 2.2, dist) * smoothstep(0.05, 0.6, y);
  out.pos = clipAt(wp);
  out.uv = q * 0.5 + 0.5;
  out.alpha = fade * 0.34 * G.timeRain.y;
  return out;
}`,re=`@fragment fn fsRain(i: RainOut) -> @location(0) vec4f {
  let edgeX = 1.0 - abs(i.uv.x * 2.0 - 1.0);
  let edgeY = sin(i.uv.y * 3.14159265);
  let a = i.alpha * edgeX * edgeY;
  if (a < 0.005) { discard; }
  return vec4f(0.55, 0.78, 1.0, a);
}`,ae="@vertex fn vsRain(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> RainOut { var _wo = _weft_orig_vsRain(vi, ii); _wo.pos = _weft_ibias(_wo.pos, ii); return _wo; }",ie=i({id:"worlds/doug-cassette-station/shaders/rain.wgsl",label:"rain",code:te+`
@group(0) @binding(0) var<uniform> frame: Frame;
fn fromEye(p: vec3f) -> vec3f { return (p - frame.camPos) - frame.camLo; }
fn clipAt(p: vec3f) -> vec4f { return frame.viewProjRel * vec4f(fromEye(p), 1.0); }
struct Globals {
  timeRain: vec4f,
  player: vec4f,
  _p2: vec4f,
  _p3: vec4f,
  ripple: vec4f,
}
@group(1) @binding(0) var<uniform> G: Globals;
`+ne+`
struct RainOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
  @location(1) alpha: f32,
}
`+se+`
`+re+`
override WEFT_INST_BIAS: f32 = 0.0;
`+F+`
`+ae,files:["worlds/doug-cassette-station/shaders/rain.wgsl","worlds/doug-cassette-station/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl"],runs:[1,2,4,17,2,22,21,2,29,23,2,38,24,2,41,25,1,4,26,1,6,27,1,8,28,1,10,29,1,12,30,1,14,31,1,17,33,1,28,38,0,4,43,0,10,45,0,13,51,0,20,56,0,27,61,0,34,70,0,44,72,0,47,77,0,53,84,0,61],reflect:{structs:{Frame:o,Globals:l,RainOut:ee},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vsRain",stage:"vertex",resources:["G","frame"],overrides:["WEFT_INST_BIAS"]},{name:"fsRain",stage:"fragment",resources:[],overrides:[],targets:1,targetLocations:[0]}],overrides:{WEFT_INST_BIAS:{type:"f32"}}}}),oe={color:{srcFactor:"src-alpha",dstFactor:"one-minus-src-alpha",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"}};class le{layer;kit;ready;solids;scene=null;G;scenePass;maxRain;constructor(t){const e=O().id!=="desktop";this.maxRain=e?192:512,this.layer=new C(t,{near:.08,frame:r=>this.frame(r)});const n=this.kit=this.layer.kit;this.G=n.uniforms(x.structs.Globals,"midnight.globals");const a=L();this.solids=a.solids;const p=(r,y)=>{const w=n.storage({label:`${y}.verts`,size:Math.max(16,r.vertices.byteLength),usage:["storage","copy-dst"]}),b=n.storage({label:`${y}.idx`,size:Math.max(16,r.indices.byteLength),usage:["index","copy-dst"]});return w.write(r.vertices),b.write(r.indices),{vb:w,ib:b,count:r.count}},f=p(a.city,"midnight.city"),d=p(a.posters,"midnight.posters"),m=p(a.dynamic,"midnight.dynamic"),P=I(),h=n.texture({label:"midnight.posters.atlas",format:"rgba8unorm-srgb",size:[512,512],usage:["sample","copy-dst","render"]});h.writeImage(P);const s=n.pass({label:"midnight.scene",color:[{target:this.layer.color,clear:[.014,.02,.042,1]}],depth:{target:this.layer.depth,clear:0},viewport:this.layer.viewport,phases:["opaque","sky","alpha"]});s.draw(x,{label:"midnight.street",vertex:"vsStreet",fragment:"fsStreet",bind:{G:this.G},count:6,cull:"none",phase:"opaque",depthLayer:"terrain"}),s.draw(_,{label:"midnight.city",vertex:"vsCity",fragment:"fsCity",indices:{buffer:f.ib,format:"uint32"},bind:{G:this.G,cityVerts:f.vb},count:f.count,cull:"back",phase:"opaque",depthLayer:"base"}),s.draw(J,{label:"midnight.posters",vertex:"vsPoster",fragment:"fsPoster",indices:{buffer:d.ib,format:"uint32"},bind:{G:this.G,posterVerts:d.vb,posterAtlas:h},count:d.count,cull:"none",phase:"opaque",depthLayer:"decal"}),s.draw(_,{label:"midnight.dynamic",vertex:"vsDynamic",fragment:"fsDynamic",indices:{buffer:m.ib,format:"uint32"},bind:{G:this.G,dynVerts:m.vb},count:m.count,cull:"none",phase:"opaque",depthLayer:"detail"}),s.fullscreen(Q,{label:"midnight.sky",fragment:"fsSky",bind:{G:this.G},depthCompare:"equal",depthWrite:!1,phase:"sky"}),s.draw(ie,{label:"midnight.rain",vertex:"vsRain",fragment:"fsRain",bind:{G:this.G},count:6,instances:this.maxRain,cull:"none",depthWrite:!1,blend:oe,phase:"alpha"}),this.scenePass=s,this.ready=n.ready([s])}frame(t){const e=this.scene,n=t.mode==="active",a=e?e.elapsed:t.time;return this.G.set({timeRain:[a,.9,.64,n?1:0],player:e?[e.playerPos[0],e.playerPos[1],e.playerPos[2],e.inSubway?1:0]:[t.cameraPosition[0],t.cameraPosition[1],t.cameraPosition[2],t.cameraPosition[1]<-1.2?1:0],trolley:e?[e.trolleyX,e.trolleyVisible?1:0,e.trolleySolidOp,e.trolleyWireOp]:[12,1,1,0],subway:e?[e.subwayX,e.subwayVisible?1:0,e.subwayDoorOpen,0]:[0,1,1,0],ripple:e?[e.rippleOrigin[0],e.rippleOrigin[1],e.rippleAge,n&&!e.inSubway?this.maxRain:0]:[999,999,10,0],glitch:e?[e.demat01,e.dematFlash,e.fogDensity,0]:[0,0,.0155,0]}),[this.scenePass]}}const G=new WeakMap;function he(c){let t=G.get(c.device);return t||(t=new le(c),G.set(c.device,t)),t}export{he as midnightWeftRenderer};
