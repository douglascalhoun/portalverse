// The pianist: a @ericrius1/cast body (a DNC1 file: quantised positions, normals with baked AO, strand flow, four bones
// and weights a vertex) skinned on the GPU from the dual quaternions cast's HeroRig poses each frame (weft/skin), and lit
// by the hall: the fire on her left, the moon's shafts, the room's fill. Skin wraps the light a little (it scatters
// under the surface), hair has a sheen along its strands, strand cards are cut into strands.
#include "./common"
#include "weft/skin"

struct PianistU {
  pal: array<vec4f, 16>,  // per material slot: linear rgb, silk
  qmin: vec4f,
  qmax: vec4f,
}
@group(2) @binding(0) var<storage, read> DQ: array<vec4f>;
@group(2) @binding(1) var<uniform> HU: PianistU;

struct VIn {
  @location(0) pm: vec4u,
  @location(1) nrm: vec4f,
  @location(2) flow: vec4f,
  @location(3) bones: vec4u,
  @location(4) weights: vec4f,
}
struct VOut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
  @location(1) n: vec3f,
  @location(2) flow: vec3f,
  @location(3) @interpolate(flat) mat: u32,
  @location(4) across: vec4f,
  @location(5) ao: f32,
}

fn bindPos(v: VIn) -> vec3f { return HU.qmin.xyz + vec3f(v.pm.xyz) / 65535.0 * (HU.qmax.xyz - HU.qmin.xyz); }

@vertex fn vs(v: VIn) -> VOut {
  var o: VOut;
  let q = skinBlend(v.bones, v.weights);
  let wp = skinPoint(q, v.bones, v.weights, bindPos(v));
  let card = (v.pm.w & 0x8000u) != 0u;
  o.world = wp;
  o.pos = clipAt(wp);
  o.n = normalize(skinDir(q, v.bones, v.weights, v.nrm.xyz) + vec3f(0.0, 1e-6, 0.0));
  o.flow = skinDir(q, v.bones, v.weights, select(v.flow.xyz, vec3f(0.0, -1.0, 0.0), card));
  o.mat = (v.pm.w & 0xffu) | select(0u, 0x100u, card);
  o.across = v.flow;
  o.ao = v.nrm.w * 0.5 + 0.5;
  return o;
}

@vertex fn vsShadow(v: VIn) -> @builtin(position) vec4f {
  if ((v.pm.w & 0x8000u) != 0u) { return vec4f(0.0, 0.0, -2.0, 1.0); }
  let q = skinBlend(v.bones, v.weights);
  return clipAt(skinPoint(q, v.bones, v.weights, bindPos(v)));
}

@fragment fn fs(i: VOut) -> @location(0) vec4f {
  let mat = i.mat & 0xffu;
  let card = (i.mat & 0x100u) != 0u;
  if (card) {
    // a strand card: its ribbon cut into a few tapering strands (across -1..1, along 0..1, a seed)
    let a = i.across;
    let k = 3.0 + floor(fract(a.z * 7.31) * 2.99);
    let x = (a.x * 0.5 + 0.5) * k;
    let fx = fract(x) - 0.5;
    let r = hash11(floor(x) * 7.0 + a.z * 97.0);
    let w = 0.36 * (1.0 - a.y * a.y * 0.8) * (0.65 + 0.7 * r);
    if (abs(fx) > w || ign(i.pos.xy) > smoothstep(1.0, 0.75, a.y)) { discard; }
  }
  let p = HU.pal[min(mat, 15u)];
  var s = surface(p.rgb, mix(0.75, 0.35, p.w));
  s.ao = mix(0.55, 1.0, i.ao);
  let skin = mat == 0u || mat == 6u || mat == 11u;
  if (skin) {
    s.wrap = 0.45;
    s.rough = 0.55;
  } else if (mat == 3u || mat == 10u) {
    s.rough = 0.45;
  } else {
    s.wrap = 0.2;
    s.sheen = p.w * 1.5;
  }
  var n = normalize(i.n);
  var col = shade(s, i.world, n);
  if (mat == 3u || mat == 10u) {
    // hair: a Kajiya-Kay sheen along the strands, the fire's colour in it
    let t = normalize(i.flow);
    let v = normalize(frame.camPos - i.world);
    let l = normalize(firePos() - i.world);
    let h = normalize(l + v);
    let th = dot(t, h);
    let spec = pow(sqrt(max(0.0, 1.0 - th * th)), 60.0);
    let d2 = dot(firePos() - i.world, firePos() - i.world);
    col += G.fireColor.rgb / (d2 + 0.25) * spec * 0.06 * fireShadow(i.world, n) * mix(vec3f(1.0), p.rgb * 2.0, 0.5);
  }
  if (skin) {
    // light through thin skin (ears, fingers) reddens toward the fire
    let v = normalize(frame.camPos - i.world);
    let l = normalize(firePos() - i.world);
    let back = pow(sat(dot(v, -l)), 3.0) * 0.08;
    let d2 = dot(firePos() - i.world, firePos() - i.world);
    col += G.fireColor.rgb / (d2 + 0.25) * back * vec3f(1.0, 0.25, 0.1);
  }
  return vec4f(col, 1.0);
}
