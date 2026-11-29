// The ruins drawn (../ruinsMesh.ts builds them, ../ruins.ts plans them): every stone a block with its own tone and wear,
// lit as the dunes are (lighting.wgsl) with the shadow they cast on themselves baked from the sun once.
//   - sandstone, each block its own shade, faint strata running through the courses;
//   - the arrises worn round (the normal bent over near a face's edges, so the edges catch the low sun) and the joints
//     dark; the faces the wind hits pitted and fluted by blown sand;
//   - sand settled on every ledge and banked up the feet of the walls; fluted columns; on the carved courses, bands of
//     spirals and waves cut into the stone (an invented script of the wind);
//   - inside, the sky much dimmer, the sunlit sand's bounce warm, and the dust lit in the beams (lighting.wgsl).
#include "./lighting"

// a vertex is 12 floats (../ruinsMesh.ts): position, normal, uv on its face (m), the face's size, material, seed (read
// as floats: a struct of vec3fs would align them to 16 bytes)
@group(2) @binding(0) var<storage, read> ruinVerts: array<f32>;
struct RuinVertex { p: vec3f, n: vec3f, uv: vec2f, size: vec2f, mat: f32, seed: f32 }
fn ruinVertex(vi: u32) -> RuinVertex {
  let o = vi * 12u;
  var v: RuinVertex;
  v.p = vec3f(ruinVerts[o], ruinVerts[o + 1u], ruinVerts[o + 2u]);
  v.n = vec3f(ruinVerts[o + 3u], ruinVerts[o + 4u], ruinVerts[o + 5u]);
  v.uv = vec2f(ruinVerts[o + 6u], ruinVerts[o + 7u]);
  v.size = vec2f(ruinVerts[o + 8u], ruinVerts[o + 9u]);
  v.mat = ruinVerts[o + 10u];
  v.seed = ruinVerts[o + 11u];
  return v;
}

struct ROut {
  @builtin(position) pos: vec4f,
  @location(0) wp: vec3f,
  @location(1) n: vec3f,
  @location(2) uv: vec2f,
  @location(3) @interpolate(flat) size: vec2f,
  @location(4) @interpolate(flat) info: vec2f,
}

@vertex fn vsRuin(@builtin(vertex_index) vi: u32) -> ROut {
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
}

@vertex fn vsRuinShadow(@builtin(vertex_index) vi: u32) -> @builtin(position) vec4f {
  return frame.viewProj * vec4f(ruinVertex(vi).p, 1.0);
}

fn rhash(s: f32, k: f32) -> f32 { return unitOf(pcg(u32(s) * 747796405u + u32(k) * 2891336453u)); }

// a spiral and a wave, cut into a carved course: depth 0..1 at the face's (u, v), in cells 0.5 m wide
fn glyph(uv: vec2f, seed: f32) -> f32 {
  let cell = floor(uv.x / 0.5);
  let q = vec2f(fract(uv.x / 0.5) - 0.5, (uv.y - 0.25) / 0.5) * 0.5;
  let kind = rhash(seed + cell, 3.0);
  var d = 1.0;
  if (kind < 0.55) {
    // (a spiral of the wind: r grows with the angle)
    let r = length(q);
    let a = atan2(q.y, q.x) / 6.2831853 + 0.5;
    let turns = r / 0.06 - a;
    d = abs(fract(turns) - 0.5) * 0.12 / max(r, 0.02) + step(0.2, r) * 2.0;
  } else {
    // (a run of dune waves)
    d = abs(q.y - 0.05 * sin(q.x * 25.0 + cell)) / 0.03 + step(0.2, abs(q.y)) * 2.0;
  }
  return 1.0 - smoothstep(0.3, 0.9, d);
}

@fragment fn fsRuin(i: ROut) -> @location(0) vec4f {
  let p = i.wp;
  let toEye = frame.camPos - p;
  let dist = length(toEye);
  let V = toEye / dist;
  let mat = u32(i.info.x + 0.5);
  let seed = i.info.y;
  var n = normalize(i.n);
  // the face's frame from the screen derivatives: along u and along v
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

  // ---- the stone
  // (each stone its own: most a warm sandstone, some redder with iron, some paler, a few dark with the desert's varnish)
  let tone = rhash(seed, 1.0);
  let kind = rhash(seed, 5.0);
  var albedo = mix(vec3f(0.55, 0.35, 0.21), vec3f(0.71, 0.51, 0.34), tone);
  if (kind < 0.18) { albedo = mix(albedo, vec3f(0.62, 0.3, 0.17), 0.6); }
  else if (kind > 0.9) { albedo *= vec3f(0.62, 0.58, 0.55); }
  else if (kind > 0.8) { albedo = mix(albedo, vec3f(0.8, 0.68, 0.52), 0.5); }
  albedo *= 0.9 + 0.14 * vnoise(i.uv * 2.3 + vec2f(seed * 0.37, 0.0));
  albedo *= 0.96 + 0.04 * sin(p.y * 9.0 + 2.0 * vnoise(p.xz * 0.3));
  if (mat == 4u) { albedo = mix(albedo, vec3f(0.74, 0.58, 0.42), 0.35); }
  // the edges: worn round (the normal bent out over the last few cm), the joints dark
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
  // the wind's side: pitted and fluted by the sand it throws
  let windward = sat(dot(i.n, -vec3f(WIND_DIR.x, 0.0, WIND_DIR.y)) * 1.5);
  let pits = vnoise(i.uv * 9.0 + vec2f(seed * 1.7, 0.0)) * vnoise(i.uv * 23.0 + vec2f(0.0, seed));
  let flutes = sin(dot(p.xz, vec2f(-WIND_DIR.y, WIND_DIR.x)) * 14.0 + p.y * 3.0 + 3.0 * vnoise(p.xz * 2.0));
  n = normalize(n + (tu * (pits - 0.15) + tv * flutes * 0.15) * windward * 0.35 * fine);
  albedo *= 1.0 - 0.18 * pits * windward;
  // fluted columns: a flute across each of a drum's sixteen faces
  if (mat == 1u && i.size.x < 0.4) {
    let x = i.uv.x / i.size.x;
    n = normalize(n + tu * cos(x * 3.14159265) * 0.45 * fine);
  }
  // carved courses: the wind's script
  if (mat == 3u && abs(i.n.y) < 0.5) {
    let g = glyph(i.uv, seed);
    let e = 0.01;
    let gx = glyph(i.uv + vec2f(e, 0.0), seed) - g;
    let gy = glyph(i.uv + vec2f(0.0, e), seed) - g;
    n = normalize(n - (tu * gx + tv * gy) / e * 0.012 * fine);
    albedo *= 1.0 - 0.25 * g;
  }
  // weathering: dark varnish streaking down the faces from the tops, a pale bloom of salt at the feet, honeycomb pits in
  // the softer stones, the odd crack across a block
  if (abs(i.n.y) < 0.6) {
    let along = dot(p.xz, vec2f(-i.n.z, i.n.x));
    let streak = sstep(0.55, 0.85, vnoise(vec2f(along * 2.6 + seed, p.y * 0.18))) * sstep(0.3, 0.7, vnoise(vec2f(along * 0.7, p.y * 0.5 + 3.0)));
    albedo *= 1.0 - 0.32 * streak;
    let salt = (1.0 - sstep(0.15, 0.9, p.y - RUIN_FLOOR)) * (0.6 + 0.4 * vnoise(p.xz * 2.0 + vec2f(p.y * 3.0, 0.0)));
    albedo = mix(albedo, vec3f(0.8, 0.74, 0.64), salt * 0.35);
    if (rhash(seed, 6.0) < 0.35) {
      // (tafoni: hollows the salt and the wind eat into the softer stones, in clusters, darker in their depths)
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
      // (a crack across the stone)
      let cu = i.uv.x / max(i.size.x, 0.01);
      let line = abs(i.uv.y - i.size.y * (0.3 + 0.4 * rhash(seed, 9.0)) - (cu - 0.5) * 0.25 - 0.03 * sin(cu * 19.0 + seed));
      albedo *= 1.0 - 0.55 * (1.0 - sstep(0.0, 0.006 + foot * 0.5, line)) * fine;
    }
  }
  // sand: settled on every ledge, banked up the walls' feet, in the stair's treads
  let rp = ruinPad(p.xz);
  let ground = RUIN_FLOOR + rp.y;
  let banked = 1.0 - smoothstep(0.0, 0.5 + 0.4 * vnoise(p.xz * 1.3), p.y - ground);
  let ledge = smoothstep(0.55, 0.85, i.n.y) * (0.55 + 0.45 * vnoise(p.xz * 3.0 + vec2f(seed, 0.0)));
  let sandy = sat(max(banked, ledge * select(0.8, 0.5, mat == 5u)));
  albedo = mix(albedo, vec3f(0.69, 0.47, 0.27), sandy);
  n = normalize(mix(n, i.n, sandy * 0.7));

  // ---- the light
  let L = G.sunDir.xyz;
  let E = G.sunColor.rgb;
  let sh = ruinShadowAt(p, i.n) * select(sunShadow(p, foot), 1.0, dist < 2.0);
  let cover = ruinCover(p + i.n * 0.3);
  let diffuse = orenNayar(n, L, V, 0.45);
  // (the contact shade at the feet, the joints)
  let ao = mix(0.6, 1.0, sat((p.y - ground) / 1.2)) * joint;
  let bounce = E * vec3f(0.69, 0.47, 0.27) * 0.1 * sat(0.6 - n.y * 0.5);
  var col = albedo * (E * diffuse * sh / 3.14159265 + (skyAmbient(n) * mix(1.0, 0.16, cover) + bounce * mix(1.0, 0.7, cover)) * ao);
  col += E * ggxSpec(n, V, L, 0.6, 0.035) * sh * 0.25;
  col += ruinShafts(p, i.pos.xy);
  col = aerial(col, p);
  return vec4f(col, 1.0);
}
