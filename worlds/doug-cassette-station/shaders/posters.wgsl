// All 28 Artistic Tokyo Lo-Fi Posters, Subway Route Maps & Street Graffiti Murals in 1 Single Draw Call!
#include "./common"

@group(2) @binding(0) var<storage, read> posterVerts: array<f32>;
@group(2) @binding(1) var posterAtlas: texture_2d<f32>;

struct POut {
  @builtin(position) pos: vec4f,
  @location(0) wp: vec3f,
  @location(1) n: vec3f,
  @location(2) uv: vec2f,
}

@vertex fn vsPoster(@builtin(vertex_index) vi: u32) -> POut {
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
}

@fragment fn fsPoster(i: POut) -> @location(0) vec4f {
  let tex = textureSample(posterAtlas, samp_linear, i.uv).rgb;
  let n = normalize(i.n);
  let v = normalize(frame.camPos - i.wp);
  // Subtle backlit / alley-lit vibrancy so posters & graffiti pop cleanly in midnight rain!
  let lit = shadeMidnight(i.wp, n, v, tex, 0.45, 0.1) + tex * 0.46;
  return vec4f(applyMidnightFog(lit, i.wp), 1.0);
}
