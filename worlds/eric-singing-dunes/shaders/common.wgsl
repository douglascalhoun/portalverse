// The Singing Dunes' shared pieces: the globals (renderer.ts fills them for each view), the ground (dunes.wgsl), the
// wind's gusts (wind.wgsl), the sky and the haze (sky.wgsl), and the sand others have shaped (the bend field, from
// ../bend.ts: what the players raised and dug, a window of it round the eye).
#include "weft/frame"
#include "./wind"

struct Globals {
  sunDir: vec4f,      // xyz toward the sun, w the sun's angular radius (rad)
  sunColor: vec4f,    // rgb the sunlight at the ground (linear, scene-referred), w the exposure's scale
  skyFill: vec4f,     // rgb the sky's light on an up-facing surface, w the haze's density (1/m at the ground)
  wind: vec4f,        // xy which way the wind blows (toward), z its speed (m/s, before gusts), w the gusts' travel (m)
  windT: vec4f,       // x the wind's clock (s), y the sand blowing at the eye (0..1.5), z the room's time (s), w a storm's dust (0..1)
  clip: vec4f,        // the terrain mesh: x the finest ring's spacing (m), y quads across a ring, z rings, w the first ring drawn
  centers: array<vec4f, 14>, // each ring: xy its centre (m), zw where the finer ring's hole sits in it (quads)
  quality: vec4f,     // x sun-shadow steps, y glitter (0/1), z the bend field on (0/1), w 1 the room's own view, 0 a portal's
  aim: vec4f,         // the sandbending aim: xyz the point on the sand, w the brush's radius (0: none)
  aimInfo: vec4f,     // x the form (0..), y held (0..1), z the form's own size, w the time it's been held (s)
  bendWin: vec4f,     // the bend field's window: xy its first cell (index), z metres a cell, w cells across
  vp: vec4f,          // this view's viewport (px)
  waves: array<vec4f, 4>, // sand waves rolling out: xy centre, z radius (m), w height (m; 0: none)
  eye: vec4f,         // xyz the eye (m), w the player's feet height (for the haze's ground)
  sand0: vec4f,       // the footprints' near window: xy its first texel's corner (m), z m a texel, w texels across (0: none)
  sand1: vec4f,       // the far window, the same
  sandNow: vec4f,     // x the sand clock (h), y on, z -, w parallax (1)
}
@group(1) @binding(0) var<uniform> G: Globals;
@group(1) @binding(1) var bendTex: texture_2d<f32>;
@group(1) @binding(2) var sand0Tex: texture_2d<u32>;
@group(1) @binding(3) var sand1Tex: texture_2d<u32>;

#include "./sky"

// ---------------------------------------------------------------- small helpers
fn sat(x: f32) -> f32 { return clamp(x, 0.0, 1.0); }
fn luma(c: vec3f) -> f32 { return dot(c, vec3f(0.2126, 0.7152, 0.0722)); }
fn hash3u(p: vec3i) -> u32 { return pcg(bitcast<u32>(p.x) + pcg(bitcast<u32>(p.y) + pcg(bitcast<u32>(p.z)))); }
fn rnd4(h: u32) -> vec4f {
  let a = pcg(h);
  let b = pcg(a);
  return vec4f(f32(a & 0xffffu), f32(a >> 16u), f32(b & 0xffffu), f32(b >> 16u)) / 65535.0;
}

// ---------------------------------------------------------------- the bend field (../bend.ts)

fn bendTexel(c: vec2i) -> vec2f {
  let n = i32(G.bendWin.w);
  let d = c - vec2i(G.bendWin.xy);
  if (any(d < vec2i(0)) || any(d >= vec2i(n))) { return vec2f(0.0); }
  let s = ((c % vec2i(n)) + vec2i(n)) % vec2i(n);
  return textureLoad(bendTex, s, 0).xy;
}
// (height the players added, packing 0..1) at xz, bilinear over its cells
fn bendAt(xz: vec2f) -> vec2f {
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
}

// the sand waves rolling out from a blast: a travelling swell of sand, its crest at the radius
fn wavesAt(xz: vec2f) -> f32 {
  var h = 0.0;
  for (var i = 0; i < 4; i++) {
    let w = G.waves[i];
    if (w.w <= 0.0) { continue; }
    let d = length(xz - w.xy) - w.z;
    h += w.w * exp(-d * d / 1.8) * sat(1.0 - d * 0.15);
  }
  return h;
}

// the ground with what's been bent into it
fn groundAt(xz: vec2f, lod: f32) -> f32 { return duneHeight(xz, lod) + bendAt(xz).x + wavesAt(xz); }
