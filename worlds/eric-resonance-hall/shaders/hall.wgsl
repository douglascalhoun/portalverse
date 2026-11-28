// The hall's fixed geometry (../hallMesh.ts), every face dressed procedurally by its material id: herringbone oak, plaster,
// sandstone ashlar sooted over the firebox, walnut, the piano's black lacquer, brass, the hearth rug, the east windows
// onto a snowy moonlit night (frost creeping in from the panes' edges as the air cools), the firebox's soot lit by its
// embers, the thermostat's face, the candles, the midnight vault painted with gold rings, the piano's plate and strings,
// velvet, the logs' glowing cracks, the thermometer, the diffusers' oak, the bookcase, wax and the music page.
#include "./common"
#include "weft/mesh"

@group(2) @binding(0) var<storage, read> verts: array<MeshVertex>;

struct VOut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
  @location(1) n: vec3f,
  @location(2) @interpolate(flat) mat: u32,
  @location(3) uv: vec2f,
}

@vertex fn vs(@builtin(vertex_index) vi: u32) -> VOut {
  let v = verts[vi];
  var o: VOut;
  o.world = meshPos(v);
  o.n = meshNormal(v);
  o.mat = v.mat;
  o.uv = meshUV(v);
  o.pos = clipAt(o.world);
  return o;
}

@vertex fn vsShadow(@builtin(vertex_index) vi: u32) -> @builtin(position) vec4f {
  let v = verts[vi];
  // (the glass, the flames and the floor and vault cast nothing worth a shadow; the rest do)
  if (v.mat == 7u || v.mat == 10u || v.mat == 0u || v.mat == 11u || v.mat == 6u) { return vec4f(0.0, 0.0, -2.0, 1.0); }
  return clipAt(meshPos(v));
}

// ---------------------------------------------------------------- the materials
fn oakColor(t: f32) -> vec3f { return mix(vec3f(0.30, 0.17, 0.08), vec3f(0.52, 0.32, 0.16), t); }

/** herringbone parquet: 60 × 10 cm planks, two directions; with the brass distance rings round the piano */
fn floorSurface(p: vec3f) -> Surface {
  let q = vec2f(p.x + p.z, p.z - p.x) * 0.70710678;
  // the herringbone: rows of 0.6 m planks set at right angles in alternating courses
  let w = 0.1;
  let cell = floor(q / vec2f(0.6, 0.6));
  let f = q - cell * 0.6;
  let course = (i32(cell.x) + i32(cell.y)) & 1;
  let u = select(f.y, f.x, course == 0);
  let along = select(f.x, f.y, course == 0);
  let plank = floor(u / w);
  let id = vec3f(cell, plank + f32(course) * 17.0);
  let shade = hash13(id);
  let grainCoord = vec2f(along * 3.0, (u - plank * w) * 40.0 + shade * 9.0);
  let grain = fbm2(grainCoord * vec2f(1.0, 0.3) + shade * 31.0);
  var col = oakColor(0.25 + 0.55 * shade) * (0.75 + 0.45 * grain);
  // the seams between planks
  let seamU = min(u - plank * w, w - (u - plank * w));
  let seamA = min(along, 0.6 - along);
  let seam = smoothstep(0.0, 0.0025, min(seamU, seamA));
  col *= 0.55 + 0.45 * seam;
  var s = surface(col, mix(0.55, 0.3, seam) + 0.15 * grain);
  // worn a little where people walk (the middle of the hall)
  s.rough += 0.12 * exp(-p.x * p.x * 0.02);
  // the brass rings, 1, 2, 4, 8, 16, 32 m from the piano's soundboard: each doubling of distance is −6 dB
  let r = length(p.xz - G.source.xz);
  var ring = 0.0;
  for (var k = 0; k < 6; k++) {
    let rk = exp2(f32(k));
    ring = max(ring, 1.0 - smoothstep(0.012, 0.022, abs(r - rk)));
  }
  if (ring > 0.0) {
    s.albedo = mix(s.albedo, vec3f(0.95, 0.72, 0.36), ring);
    s.metal = ring;
    s.rough = mix(s.rough, 0.25, ring);
  }
  // the walls' foot: a little darker
  let edge = min(HALF_W - abs(p.x), HALF_L - abs(p.z));
  s.ao = 0.55 + 0.45 * smoothstep(0.0, 1.2, edge);
  return s;
}

fn plasterSurface(p: vec3f, n: vec3f) -> Surface {
  let q = select(p.zy, p.xy, abs(n.z) > 0.5);
  let mottle = fbm2(q * 1.3) * 0.5 + fbm2(q * 7.0) * 0.15;
  var s = surface(vec3f(0.56, 0.47, 0.38) * (0.85 + 0.3 * mottle), 0.85);
  s.ao = 0.75 + 0.25 * smoothstep(0.0, 2.5, p.y) * smoothstep(0.0, 1.5, SPRING - p.y + 0.5);
  return s;
}

/** sandstone ashlar: courses 0.34 m high, the blocks' joints staggered, sooted above the firebox */
fn stoneSurface(p: vec3f, n: vec3f) -> Surface {
  let h = select(select(p.x, p.z, abs(n.x) > 0.5), p.x, abs(n.z) > 0.5);
  let rowi = floor(p.y / 0.34);
  let bw = 0.62 + 0.18 * hash11(rowi * 7.3);
  let u = h / bw + rowi * 0.5;
  let blk = floor(u);
  let fu = fract(u);
  let fv = fract(p.y / 0.34);
  let joint = smoothstep(0.0, 0.025, min(min(fu, 1.0 - fu) * bw, min(fv, 1.0 - fv) * 0.34));
  let tone = hash12(vec2f(blk, rowi));
  var col = mix(vec3f(0.42, 0.33, 0.24), vec3f(0.58, 0.47, 0.34), tone) * (0.82 + 0.3 * fbm2(vec2f(h, p.y) * 6.0));
  col = mix(vec3f(0.17, 0.15, 0.13), col, 0.3 + 0.7 * joint);
  // soot: up the breast from the opening, thinning as it rises
  let overOpen = exp(-pow((p.z - HEARTH_Z) / (OPEN_W * 0.6), 2.0)) * smoothstep(OPEN_H - 0.3, OPEN_H + 0.1, p.y) * exp(-(p.y - OPEN_H) * 0.9);
  col *= 1.0 - 0.75 * sat(overOpen * (0.7 + 0.6 * fbm2(vec2f(p.z * 3.0, p.y * 2.0))));
  // the slab and the firebox's mouth are warmed by the fire: a little glow in the stone near it
  var s = surface(col, 0.8 - 0.1 * joint);
  s.ao = 0.7 + 0.3 * joint;
  return s;
}

fn walnutSurface(p: vec3f, n: vec3f, light: f32) -> Surface {
  let q = select(select(p.xz, p.zy, abs(n.x) > 0.5), p.xy, abs(n.z) > 0.5);
  let grain = fbm2(vec2f(q.x * 2.0, q.y * 30.0)) * 0.6 + fbm2(q * 9.0) * 0.4;
  let base = mix(vec3f(0.11, 0.06, 0.035), vec3f(0.3, 0.17, 0.09), light);
  return surface(base * (0.7 + 0.6 * grain), 0.42 - 0.1 * grain);
}

/** the hearth rug: a wool field, a medallion, two borders */
fn rugSurface(p: vec3f) -> Surface {
  let q = (p.xz - vec2f(-6.2, 2.6)) / vec2f(3.6, 4.2);
  let edge = 1.0 - max(abs(q.x), abs(q.y));
  let field = vec3f(0.32, 0.05, 0.05);
  let indigo = vec3f(0.04, 0.05, 0.16);
  let gold = vec3f(0.62, 0.42, 0.14);
  var col = field;
  let r = length(q * vec2f(1.0, 1.25));
  let med = smoothstep(0.42, 0.4, r) * (0.6 + 0.4 * sin(atan2(q.y, q.x) * 8.0 + r * 20.0));
  col = mix(col, indigo, smoothstep(0.42, 0.41, r));
  col = mix(col, gold, med * smoothstep(0.42, 0.2, r) * 0.6);
  col = mix(col, gold, (1.0 - smoothstep(0.0, 0.01, abs(r - 0.42))));
  // borders
  col = mix(col, indigo, smoothstep(0.13, 0.12, edge) * smoothstep(0.03, 0.04, edge));
  col = mix(col, gold, (1.0 - smoothstep(0.0, 0.008, abs(edge - 0.125))) + (1.0 - smoothstep(0.0, 0.006, abs(edge - 0.04))));
  let motif = step(0.5, fract((q.x + q.y) * 18.0)) * smoothstep(0.12, 0.11, edge) * smoothstep(0.04, 0.05, edge);
  col = mix(col, field * 1.4, motif * 0.5);
  // wool pile
  col *= 0.8 + 0.35 * vnoise2(p.xz * 160.0) + 0.1 * fbm2(p.xz * 9.0);
  var s = surface(col, 0.95);
  s.sheen = 0.8;
  s.wrap = 0.2;
  return s;
}

/** the night outside the east windows: the snowfield, the sky and the moon, snow falling past, frost on the glass */
fn windowRadiance(p: vec3f) -> vec3f {
  let v = normalize(p - frame.camPos);
  let t = G.moonColor.w;
  var col: vec3f;
  let md = G.moonDir.xyz;
  if (v.y < -0.02) {
    // the snowfield to the horizon, moonlit, with the blue of the sky in its shadows
    let dist = (2.0 - 0.0) / max(-v.y, 0.02);
    let g = p.xz + v.xz * dist;
    let drift = fbm2(g * 0.08) * 0.6 + fbm2(g * 0.6) * 0.15;
    col = vec3f(0.06, 0.09, 0.16) * (0.65 + 0.5 * drift) * (1.0 + 2.0 * pow(sat(dot(reflect(v, vec3f(0.0, 1.0, 0.0)), md)), 6.0));
    // the far woods: a dark line of pines on the horizon
    let h = -v.y;
    col = mix(col, vec3f(0.012, 0.016, 0.022), smoothstep(0.03, 0.015, h) * (0.6 + 0.4 * vnoise2(vec2f(atan2(v.z, v.x) * 60.0, 0.0))));
  } else {
    // the sky: deep blue, lighter round the moon, stars
    let alt = v.y;
    col = mix(vec3f(0.025, 0.04, 0.085), vec3f(0.004, 0.007, 0.02), sat(alt * 1.6));
    // pines' tips against the lowest sky
    let ang = atan2(v.z, v.x);
    let pines = 0.03 + 0.05 * pow(abs(sin(ang * 23.0 + sin(ang * 7.0) * 2.0)), 6.0) * vnoise2(vec2f(ang * 40.0, 1.0));
    col = mix(col, vec3f(0.01, 0.013, 0.02), smoothstep(pines, pines - 0.006, alt));
    let mc = dot(v, md);
    col += vec3f(0.18, 0.22, 0.3) * pow(sat(mc), 60.0) * 0.6 + vec3f(0.05, 0.07, 0.12) * pow(sat(mc), 6.0);
    col += vec3f(2.6, 2.7, 2.9) * smoothstep(0.99955, 0.99975, mc);
    let sp = floor(v.xy / max(0.0001, 1.0 - abs(v.z) * 0.0) * 260.0);
    let star = step(0.9965, hash12(sp + floor(v.zz * 260.0)));
    col += vec3f(0.6, 0.65, 0.8) * star * (0.5 + 0.5 * sin(t * 3.0 + hash12(sp) * 40.0)) * smoothstep(0.05, 0.2, alt);
  }
  // falling snow, in three layers at different depths (parallax with the eye)
  var snow = 0.0;
  for (var k = 0; k < 3; k++) {
    let depth = 2.0 + f32(k) * 3.5;
    let q = p.zy + v.zy / max(v.x, 0.05) * depth;
    let cell = vec2f(q.x * (6.0 - f32(k)), q.y * (6.0 - f32(k)) + t * (0.9 - f32(k) * 0.2));
    let id = floor(cell);
    let off = hash22(id) * 0.8 + 0.1;
    let sway = vec2f(sin(t * 0.9 + id.y * 1.7) * 0.15, 0.0);
    let d = length(fract(cell) - off - sway);
    snow += smoothstep(0.08 - f32(k) * 0.015, 0.0, d) * step(0.55, hash12(id + 7.0)) * (0.8 - f32(k) * 0.2);
  }
  col += vec3f(0.22, 0.25, 0.32) * snow;
  return col;
}

/** how far along z from the nearest window's middle */
fn windowDz(p: vec3f) -> f32 {
  var dzMin = 100.0;
  var wz = WIN_Z;
  for (var i = 0; i < 5; i++) {
    if (abs(p.z - wz[i]) < abs(dzMin)) { dzMin = p.z - wz[i]; }
  }
  return dzMin;
}
/** inside a window's arched opening (outside it, the wall shows) */
fn windowInside(p: vec3f) -> bool {
  let dz = windowDz(p);
  let archC = WIN_HEAD - WIN_W * 0.5;
  return !(p.y > archC && length(vec2f(dz, p.y - archC)) > WIN_W * 0.5);
}

fn windowSurface(p: vec3f, n: vec3f) -> Surface {
  let dz = windowDz(p);
  // leading between the panes
  let mz = abs(fract(dz / (WIN_W / 3.0) + 0.5) - 0.5) * (WIN_W / 3.0);
  let my = abs(fract((p.y - WIN_SILL) / 1.4) - 0.5) * 1.4;
  let bar = 1.0 - smoothstep(0.022, 0.03, min(mz, my));
  let paneU = vec2f(fract(dz / (WIN_W / 3.0) + 0.5), fract((p.y - WIN_SILL) / 1.4));
  // frost: crystals grow in from each pane's edges as the air cools (G.moonDir.w)
  let edge = min(min(paneU.x, 1.0 - paneU.x), min(paneU.y, 1.0 - paneU.y));
  let fern = fbm2(vec2f(dz, p.y) * 14.0) * 0.7 + fbm2(vec2f(dz, p.y) * 46.0) * 0.3;
  let frost = sat(G.moonDir.w * 1.25) * smoothstep(0.02 + 0.34 * G.moonDir.w * fern, 0.0, edge - 0.02) ;
  var night = windowRadiance(p);
  // (old glass: a faint ripple bends the view)
  night *= 0.9 + 0.1 * vnoise2(vec2f(dz, p.y) * 3.0);
  let frostCol = vec3f(0.16, 0.2, 0.27) * (0.6 + 0.5 * fern) + night * 0.4;
  var s = surface(vec3f(0.05, 0.04, 0.03), 0.6);
  s.emit = mix(mix(night, frostCol, sat(frost)), vec3f(0.0), bar);
  s.albedo = mix(vec3f(0.0), vec3f(0.08, 0.05, 0.03), bar) + vec3f(0.5, 0.55, 0.6) * sat(frost) * 0.3;
  s.rough = mix(0.08, 0.7, max(bar, frost));
  return s;
}

/** the vault: midnight plaster painted with gold rings spreading from over the hearth, the room's emblem */
fn vaultSurface(p: vec3f) -> Surface {
  let base = vec3f(0.035, 0.05, 0.09) * (0.8 + 0.4 * fbm2(p.xz * 0.6));
  var s = surface(base, 0.85);
  let r = length(vec2f(p.x - HEARTH_FRONT, p.z - HEARTH_Z));
  let ringPhase = fract(r / 2.2);
  let ring = 1.0 - smoothstep(0.0, 0.018, abs(ringPhase - 0.5) * 2.2 * 0.5 - 0.0);
  let fade = exp(-r * 0.035);
  let leaf = ring * fade * smoothstep(SPRING, SPRING + 1.0, p.y);
  // a scatter of gilded stars between the rings
  let st = step(0.993, hash12(floor(p.xz * 3.0))) * smoothstep(SPRING + 0.5, CROWN, p.y);
  let gold = max(leaf * 0.85, st);
  s.albedo = mix(s.albedo, vec3f(0.8, 0.58, 0.25), gold);
  s.metal = gold;
  s.rough = mix(0.85, 0.35, gold);
  return s;
}

/** the thermostat's face: a cream dial, cold blue to ember red round its rim, its ticks and its needle */
fn dialSurface(p: vec3f) -> Surface {
  // the face's own frame: it's tipped 0.6 rad toward +x
  let c = vec3f(-2.3, 1.14, 5.4) + vec3f(sin(0.6), cos(0.6), 0.0) * 0.028;
  let ex = vec3f(cos(0.6), -sin(0.6), 0.0);
  let ez = vec3f(0.0, 0.0, 1.0);
  // (seen from the path: right is -z, up the face is -ex)
  let q = vec2f(dot(p - c, -ez), dot(p - c, -ex));
  let r = length(q);
  let a = atan2(q.x, q.y);
  // the scale runs 270° from -135° (cold) to +135° (hot)
  let u = (a + 2.356) / 4.712;
  var col = vec3f(0.78, 0.72, 0.6);
  let band = smoothstep(0.17, 0.172, r) * smoothstep(0.215, 0.212, r) * step(0.0, u) * step(u, 1.0);
  let scale = mix(vec3f(0.08, 0.25, 0.8), vec3f(0.9, 0.18, 0.04), sat(u));
  col = mix(col, scale, band);
  // ticks every 10 °C (-20..50: 7 spans)
  let tick = 1.0 - smoothstep(0.0, 0.006, abs(fract(u * 7.0 + 0.5) - 0.5) / 7.0 * 4.712 * r);
  col = mix(col, vec3f(0.05), tick * smoothstep(0.14, 0.145, r) * smoothstep(0.17, 0.165, r) * step(-0.01, u) * step(u, 1.01));
  // the needle
  let na = -2.356 + G.dial.x * 4.712;
  let nd = vec2f(sin(na), cos(na));
  let along = dot(q, nd);
  let across = abs(q.x * nd.y - q.y * nd.x);
  let needle = (1.0 - smoothstep(0.004, 0.007, across - (0.01 - along * 0.04) * 0.3)) * step(-0.03, along) * step(along, 0.2);
  col = mix(col, vec3f(0.6, 0.05, 0.02), needle);
  col = mix(col, vec3f(0.85, 0.65, 0.3), 1.0 - smoothstep(0.012, 0.016, r));
  var s = surface(col, 0.45);
  s.emit = scale * band * 0.12;
  return s;
}

@fragment fn fs(i: VOut) -> @location(0) vec4f {
  let p = i.world;
  let n = normalize(i.n);
  let tint = vec3f(1.0);
  var s: Surface;
  var keep = true;
  switch (i.mat) {
    case 0u: { s = floorSurface(p); }
    case 1u: { s = plasterSurface(p, n); }
    case 2u: { s = stoneSurface(p, n); }
    case 3u: { s = walnutSurface(p, n, 0.35); }
    case 4u: {
      // black lacquer: a deep mirror with a hair of the case's grain under it
      s = surface(vec3f(0.012, 0.011, 0.012), 0.12);
      s.ao = 0.9;
    }
    case 5u: {
      s = surface(vec3f(0.9, 0.66, 0.32), 0.28);
      s.metal = 1.0;
    }
    case 6u: { s = rugSurface(p); }
    case 7u: { s = windowSurface(p, n); keep = windowInside(p); }
    case 8u: {
      // the firebox's soot, the embers' bed glowing where the logs lie
      s = surface(vec3f(0.03, 0.025, 0.022) * (0.7 + 0.6 * fbm2(p.yz * 5.0)), 0.95);
      let bed = smoothstep(0.2, 0.08, p.y) * (0.5 + 0.5 * fbm2(p.xz * 9.0 + vec2f(0.0, G.moonColor.w * 0.3)));
      s.emit = G.fireColor.rgb * 0.012 * bed * bed * G.fire.w;
    }
    case 9u: { s = dialSurface(p); }
    case 21u: {
      // the piano lamp's shade: brass outside, its lit inside glowing
      s = surface(vec3f(0.9, 0.66, 0.32), 0.3);
      s.metal = 1.0;
      if (n.y < -0.3) { s.emit = vec3f(1.1, 0.75, 0.4); }
    }
    case 10u: {
      s = surface(vec3f(0.0), 1.0);
      s.emit = vec3f(6.0, 2.6, 0.8) * (0.85 + 0.15 * sin(G.moonColor.w * 11.0 + p.z * 40.0));
    }
    case 11u: { s = vaultSurface(p); }
    case 12u: {
      s = surface(vec3f(0.05, 0.045, 0.04), 0.55);
      s.metal = 0.7;
    }
    case 13u: {
      // the plate (gold) and the strings over it, running along the piano's length
      let strings = 1.0 - smoothstep(0.0, 0.0012, abs(fract(p.x * 90.0) - 0.5) / 90.0);
      s = surface(mix(vec3f(0.62, 0.42, 0.12), vec3f(0.85, 0.85, 0.82), strings), mix(0.35, 0.2, strings));
      s.metal = 1.0;
      s.ao = 0.75;
    }
    case 14u: {
      s = surface(vec3f(0.2, 0.025, 0.035) * (0.8 + 0.3 * vnoise2(p.xz * 200.0)), 0.9);
      s.sheen = 1.0;
      s.wrap = 0.3;
    }
    case 15u: {
      // charred logs: bark in plates, the cracks between them glowing with the fire
      let bark = vnoise3(p * vec3f(12.0, 12.0, 4.0));
      let crack = smoothstep(0.38, 0.5, bark) * smoothstep(0.62, 0.5, bark);
      s = surface(vec3f(0.04, 0.03, 0.025) * (0.6 + bark), 0.9);
      let pulse = 0.6 + 0.4 * vnoise3(p * 6.0 + vec3f(0.0, G.moonColor.w * 0.7, 0.0));
      s.emit = vec3f(3.2, 0.9, 0.18) * crack * pulse * G.fire.w;
    }
    case 16u: {
      // the thermometer: glass over a column of red spirit risen to the air's temperature
      let y01 = (p.y - (1.18 + 0.3 - 0.31)) / 0.62;
      let filled = step(y01, G.dial.y);
      let spirit = mix(vec3f(0.05, 0.2, 0.9), vec3f(0.95, 0.08, 0.04), G.dial.y);
      s = surface(mix(vec3f(0.6, 0.62, 0.65), spirit, filled), 0.08);
      s.emit = spirit * filled * 0.35;
    }
    case 17u: { s = walnutSurface(p, n, 1.0); s.albedo = s.albedo * vec3f(1.5, 1.35, 1.1); }
    case 18u: {
      // books: spines of many colours and heights (by z), gilt bands
      let id = floor(p.z * 28.0);
      let h = hash11(id * 1.37);
      var colors = array<vec3f, 5>(vec3f(0.25, 0.04, 0.04), vec3f(0.05, 0.12, 0.08), vec3f(0.06, 0.06, 0.16), vec3f(0.3, 0.22, 0.1), vec3f(0.12, 0.08, 0.05));
      var c = colors[u32(h * 4.99)];
      let band = step(0.92, fract(p.y * 7.0 + h));
      c = mix(c, vec3f(0.7, 0.5, 0.2), band * 0.7);
      s = surface(c * (0.7 + 0.5 * hash11(id)), 0.75);
      s.ao = 0.5 + 0.5 * smoothstep(0.0, 0.02, abs(fract(p.z * 28.0) - 0.5));
    }
    case 19u: {
      s = surface(vec3f(0.85, 0.8, 0.7), 0.6);
      s.wrap = 0.6;
    }
    case 20u: {
      // the music page: staves of five lines, note heads scattered on them
      let q = vec2f(p.x * 40.0, p.y * 40.0);
      let staff = floor(q.y / 2.2);
      let inStaff = fract(q.y / 2.2);
      let lineY = fract(inStaff * 8.0);
      let onLines = step(0.18, inStaff) * step(inStaff, 0.75);
      let line = (1.0 - smoothstep(0.0, 0.12, abs(lineY - 0.5))) * onLines;
      let cell = vec2f(floor(q.x * 1.6), staff);
      let head = hash12(cell);
      let hy = 0.2 + 0.5 * hash12(cell + 3.1);
      let hc = vec2f(fract(q.x * 1.6) - 0.5, (inStaff - hy) * 6.0);
      let note = (1.0 - smoothstep(0.25, 0.32, length(hc))) * step(0.45, head);
      let ink = max(line * 0.75, note);
      s = surface(vec3f(0.86, 0.82, 0.72) * (1.0 - 0.85 * ink), 0.85);
    }
    default: { s = surface(vec3f(0.5), 0.6); }
  }
  if (!keep) {
    // outside a window's arch: the wall's plaster
    s = plasterSurface(p, n);
  }
  let col = shade(s, p, n) * tint;
  return vec4f(col, 1.0);
}
