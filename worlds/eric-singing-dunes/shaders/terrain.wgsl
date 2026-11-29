// The dunes drawn: a terrain mesh of square rings round the eye (each ring twice the last one's spacing, the finest
// 25 cm), its heights the dunes' own (dunes.wgsl) plus what the players have bent (common.wgsl bendAt); each ring
// morphs into the next one's grid toward its edge so nothing cracks or pops. The sand's look is worked out per pixel:
//   - the dunes' normal from the heightfield itself, at the pixel's own footprint (sharp brinks near, no shimmer far);
//   - wind ripples (10 cm, a gentle stoss and a steeper lee, crests across the wind, bending round each other) on the
//     dunes' stoss and the troughs, none on the slip faces or the crests, and further off, where they're under a pixel,
//     the shade they cast at a low sun instead;
//   - grains that glint: a facet of quartz each, at its own tilt, catching the sun when it's turned just right (the
//     ones you see change as you move); and the broad sheen wind-polished sand has toward the sun;
//   - Oren-Nayar's rough diffuse (the light flattened across a dune, a glow toward the sun's back), a rim of light
//     where a crest stands against the sun, the sun's shadow marched over the heightfield (soft with distance);
//   - the playa's cracked clay, the buttes' sandstone in strata;
//   - streaks of blowing sand snaking downwind when the wind lifts it, and the air between (sky.wgsl aerial).
#include "./common"
#include "loom/sand_read"

struct TOut {
  @builtin(position) pos: vec4f,
  @location(0) wp: vec3f,
  @location(1) lod: f32,
}

fn cornerOf(c: u32) -> vec2i {
  // two triangles, counter-clockwise seen from above
  switch c {
    case 0u: { return vec2i(0, 0); }
    case 1u: { return vec2i(0, 1); }
    case 2u: { return vec2i(1, 0); }
    case 3u: { return vec2i(0, 1); }
    case 4u: { return vec2i(1, 1); }
    default: { return vec2i(1, 0); }
  }
}

@vertex fn vsTerrain(@builtin(vertex_index) vi: u32, @builtin(instance_index) li: u32) -> TOut {
  var o: TOut;
  let N = u32(G.clip.y);
  let half = i32(N / 2u);
  let quarter = i32(N / 4u);
  let q = vi / 6u;
  let qi = vec2i(i32(q % N), i32(q / N)) - vec2i(half);
  let C = G.centers[li];
  // (every ring but the first drawn has a hole where the finer one lies)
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
  // (toward the edge the odd vertices slide onto their even neighbours: the next ring's grid, at its heights)
  let odd = gf - 2.0 * floor(gf * 0.5);
  let xz = C.xy + (gf - odd * morph) * s;
  let lod = s * (1.0 + morph);
  let h = groundAt(xz, lod);
  o.wp = vec3f(xz.x, h, xz.y);
  // (the earth's curve: far dunes sink below the eye's horizon, 20 m at 16 km)
  let r = xz - frame.camPos.xz;
  o.pos = clipAt(vec3f(xz.x, h - dot(r, r) / 12742000.0, xz.y));
  o.lod = lod;
  return o;
}

// ---------------------------------------------------------------- the sand's small things

// wind ripples at xz: (dh/dx, dh/dz) of their surface, and how much of them there is (fades with the footprint)
fn ripples(xz: vec2f, foot: f32) -> vec3f {
  let lam = 0.105;
  let fade = 1.0 - sstep(lam * 0.45, lam * 1.1, foot);
  if (fade <= 0.0) { return vec3f(0.0); }
  let u = dot(xz, WIND_DIR);
  let warp = 1.7 * vnoise(xz / 1.25) + 5.0 * vnoise(xz / 8.5 + vec2f(3.0, 1.0));
  let ph = u / lam + warp;
  let f = fract(ph);
  // a gentle stoss over three quarters of the wave, a steep lee: the profile's slope along the wind
  let k = 0.75;
  let a = 0.0062 * (0.6 + 0.7 * vnoise(xz / 3.0 + vec2f(9.0, 2.0)));
  var dr = select(-1.0 / (1.0 - k), 1.0 / k, f < k);
  // (the crests and troughs rounded off)
  let c = min(abs(f - k), min(f, 1.0 - f)) * 14.0;
  dr *= sat(c);
  let dhdu = a * dr / lam;
  // the ripples' crest lines bend with the warp: their gradient leans with the warp's own
  let ew = 0.07;
  let wx = 1.7 * (vnoise((xz + vec2f(ew, 0.0)) / 1.25) - vnoise(xz / 1.25)) / ew;
  let wz = 1.7 * (vnoise((xz + vec2f(0.0, ew)) / 1.25) - vnoise(xz / 1.25)) / ew;
  let grad = (WIND_DIR + vec2f(wx, wz) * lam) * dhdu;
  return vec3f(grad * fade, fade);
}

// the larger ripples of the troughs (granule ripples, 60 cm)
fn megaRipples(xz: vec2f, foot: f32) -> vec2f {
  let lam = 0.6;
  let fade = 1.0 - sstep(lam * 0.4, lam * 1.0, foot);
  if (fade <= 0.0) { return vec2f(0.0); }
  let u = dot(xz, WIND_DIR);
  let ph = u / lam + 2.2 * gnoise(xz / 6.0 + vec2f(1.0, 7.0));
  let s = sin(ph * 6.2831853);
  let c = cos(ph * 6.2831853);
  // (a little asymmetric, the lee steeper)
  let dr = (c + 0.35 * cos(ph * 12.566371)) * 6.2831853 / lam;
  return WIND_DIR * dr * 0.008 * fade * (0.6 + 0.4 * s * s);
}

// glints: each grain a facet at its own tilt, catching the sun when the half vector is just right
fn glitter(p: vec3f, n: vec3f, V: vec3f, L: vec3f, foot: f32) -> f32 {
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
    // (a glint smaller than its pixel lights only its share of it)
    g += glint * min(1.0, 1.0 / max(k * k, 1e-4)) * (1.0 - sstep(1.5, 3.0, k)) * (0.5 + r.w);
  }
  return g;
}

// the playa's clay, dried into polygons: (distance to the nearest crack in m, the cell's own shade)
fn cracks(xz: vec2f) -> vec2f {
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
}

fn orenNayar(n: vec3f, L: vec3f, V: vec3f, sigma: f32) -> f32 {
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
}

fn ggxSpec(n: vec3f, V: vec3f, L: vec3f, rough: f32, f0: f32) -> f32 {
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
  return D * Gv * Gl * F * NoL / (4.0 * NoV * max(NoL, 1e-3)) * NoL;
}

// the sun's shadow: its ray marched up over the heightfield (the steps growing out to 700 m), soft with distance
fn sunShadow(p: vec3f, foot: f32) -> f32 {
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
}

// ---------------------------------------------------------------- the aim's ring on the sand
fn aimRing(xz: vec2f) -> vec3f {
  if (G.aim.w <= 0.0) { return vec3f(0.0); }
  let d = length(xz - G.aim.xz);
  let r = G.aim.w;
  let rr = (d - r) / max(r * 0.025, 0.02);
  let ring = exp(-rr * rr);
  let fill = sat(1.0 - d / r) * 0.12;
  let pulse = 0.75 + 0.25 * sin(G.windT.z * 6.0);
  let held = G.aimInfo.y;
  return vec3f(1.0, 0.72, 0.38) * (ring * (0.35 + held) + fill * (0.25 + held)) * pulse * 0.7;
}

@fragment fn fsTerrain(i: TOut) -> @location(0) vec4f {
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
  // (the bent sand's slope over at least most of a cell: its 25 cm cells shouldn't show as facets)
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
  // (how stretched a pixel is along the ground: a grazing view smears it)
  let footG = foot / max(dot(nMacro, V), 0.12);

  // ---- the surface's own small things
  var grad = gradM;
  let sandShare = (1.0 - rock) * (1.0 - sstep(0.4, 0.9, playa));
  let rippleMask = (1.0 - sstep(0.3, 0.48, slope)) * (1.0 - crest * 0.8) * sandShare * (1.0 - sat(b0.y));
  var rippleLeft = 0.0;
  if (rippleMask > 0.0) {
    let r = ripples(p.xz, footG);
    grad += r.xy * rippleMask;
    rippleLeft = (1.0 - r.z) * rippleMask;
    grad += megaRipples(p.xz, footG) * rippleMask * (1.0 - sstep(1.0, 8.0, h0)) ;
  }
  var albedo = vec3f(0.0);
  // the sand: warm, drifting slowly in tone (redder on the high draa, paler in the troughs)
  let tint = vnoise(p.xz / 900.0 + vec2f(2.0, 5.0));
  let sand = mix(vec3f(0.66, 0.37, 0.17), vec3f(0.72, 0.47, 0.25), tint) * (0.93 + 0.1 * sat(p.y / 70.0));
  albedo = sand;
  var rough = 0.42;
  // the playa: a flat of firm sand, and where the old lake's floor shows through, a crust of clay dried into
  // polygons (in patches, the lowest middle most)
  if (playa > 0.0) {
    let crust = sstep(0.6, 0.76, vnoise(p.xz / 19.0 + vec2f(3.0, 8.0)) * 0.75 + vnoise(p.xz / 5.0) * 0.15 + playa * 0.12) * sstep(0.4, 0.9, playa)
      * (1.0 - sstep(0.02, 0.08, abs(b0.x))) * (1.0 - sstep(0.25, 0.5, slope));
    if (crust > 0.0) {
      let ck = cracks(p.xz);
      let crackFade = 1.0 - sstep(0.02, 0.09, foot);
      let line = (1.0 - sstep(0.0, max(0.012, foot * 0.7), ck.x)) * crackFade;
      // (the cracks' edges curl up a little: a lip catching the low sun)
      let lip = sstep(0.0, 0.04, ck.x) * (1.0 - sstep(0.04, 0.1, ck.x)) * crackFade;
      let clay = mix(vec3f(0.5, 0.4, 0.31), vec3f(0.56, 0.45, 0.35), ck.y) * (1.0 - line * 0.5) * (1.0 + lip * 0.1);
      albedo = mix(albedo, clay, crust);
    }
    rough = mix(rough, 0.6, playa);
  }
  // the buttes: sandstone in strata, the bands wandering a little
  if (rock > 0.0) {
    let band = vnoise(vec2f(p.y / 7.0 + 2.0 * vnoise(p.xz / 160.0), 0.5));
    let strata = mix(vec3f(0.47, 0.22, 0.12), vec3f(0.66, 0.42, 0.26), band) * (0.85 + 0.25 * vnoise(vec2f(p.y / 1.6, 3.0)));
    albedo = mix(albedo, strata, sat(rock * sstep(0.35, 0.8, slope)));
  }
  // the bent sand: packed it's a little darker, and on its faces the layers it was packed in show
  let bent = sstep(0.02, 0.2, abs(b0.x));
  if (bent > 0.0) {
    let layers = 0.94 + 0.06 * sin(p.y * 78.5 + 3.0 * vnoise(p.xz * 1.7)) * (1.0 - sstep(0.02, 0.06, foot));
    albedo = mix(albedo, sand * mix(1.0, 0.88, sat(b0.y)) * mix(1.0, layers, sstep(0.6, 1.2, slope)), bent);
  }
  // footprints, grooves and what was drawn (../sand/)
  let mk = sandMarksAt(p, V, dist, foot);
  grad += mk.xy;
  albedo *= 1.0 - 0.1 * mk.z - 0.16 * mk.w;
  var n = normalize(vec3f(-grad.x, 1.0, -grad.y));

  // ---- blowing sand: streaks snaking downwind over the surface when the gusts lift it
  let wdir = G.wind.xy;
  let gust = gustAt(p.xz, G.wind.w, G.windT.x);
  let blow = saltation(G.wind.z * gust);
  var streak = 0.0;
  if (blow > 0.0 && dist < 260.0) {
    let uu = dot(p.xz, wdir);
    let vv = -p.x * wdir.y + p.z * wdir.x;
    let tt = G.windT.z * G.wind.z * gust * 1.1;
    let fil = vnoise(vec2f((uu - tt) / 12.0, vv / 0.09)) * vnoise(vec2f((uu - tt * 1.25) / 3.5, vv / 0.05 + 5.0));
    let sheet = vnoise(vec2f((uu - tt * 0.8) / 18.0, vv / 6.0 + 2.0));
    let aa = 1.0 - sstep(0.04, 0.3, foot);
    streak = sstep(0.2, 0.5, fil) * aa * sstep(0.35, 0.7, sheet) * sat(blow * 1.4) * (1.0 - sstep(0.35, 0.55, slope)) * sandShare * (1.0 - sstep(60.0, 250.0, dist));
  }

  // ---- the light
  let L = G.sunDir.xyz;
  let E = G.sunColor.rgb;
  let sh = select(sunShadow(p, foot), 0.0, dot(nMacro, L) < -0.05);
  let diffuse = orenNayar(n, L, V, 0.55);
  // (the opposition glow: sand turned straight back at the sun brightens)
  let back = 1.0 + 0.3 * exp(-(1.0 - dot(V, L)) * 30.0);
  // (ripples under a pixel still shade it at a low sun)
  let rippleShade = 1.0 - 0.14 * rippleLeft * sat(1.0 - L.y * 3.0);
  let occl = 0.82 + 0.18 * sat(1.0 - crest) * sat(0.5 + h0 / 30.0);
  var col = albedo * (E * diffuse * sh * back * rippleShade / 3.14159265 + skyAmbient(n) * occl);
  // the sheen: wind-polished sand catches the sun at grazing angles, broad on the macro faces
  col += E * ggxSpec(nMacro, V, L, 0.5, 0.04) * sh * 0.4 * sandShare;
  // the rim: a crest standing against the sun, lit through its edge
  let rim = pow(1.0 - sat(dot(nMacro, V)), 5.0) * pow(sat(-dot(V.xz, normalize(L.xz + vec2f(1e-5)))), 2.0);
  col += E * albedo * rim * 0.45 * (0.4 + 0.6 * sh);
  // the glints
  if (G.quality.y > 0.5 && sh > 0.0 && dist < 60.0) {
    col += E * glitter(p, n, V, L, foot) * 14.0 * sh * sandShare * (1.0 - streak * 0.7);
  }
  col = mix(col, (E * 0.16 * sh + skyAmbient(vec3f(0.0, 1.0, 0.0))) * sand * 1.2, streak * 0.18);
  col += aimRing(p.xz);
  col = aerial(col, p);
  return vec4f(col, 1.0);
}
