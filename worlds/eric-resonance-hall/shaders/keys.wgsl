// The grand piano's 88 keys, one instance each (A0 = instance 0, MIDI 21): ivory and ebony boxes made in the vertex
// shader, each turning on its balance rail as the score presses it (keys[i], 0..1, from ../score.ts keysAt), so a
// finger and its key go down together.
#include "./common"

@group(2) @binding(0) var<storage, read> keys: array<f32>;

override PX: f32 = -6.6;
override PZ: f32 = 2.4;
override KEY_TOP: f32 = 0.74;
const WW = 0.0235;
const LEFT = -26.0 * 0.0235;

struct KOut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
  @location(1) n: vec3f,
  @location(2) @interpolate(flat) black: u32,
  @location(3) local: vec3f,
}

fn isBlack(n: u32) -> bool {
  let pc = n % 12u;
  return pc == 1u || pc == 3u || pc == 6u || pc == 8u || pc == 10u;
}
/** white keys below MIDI note n, counted from A0 */
fn whitesBelow(n: u32) -> f32 {
  var below = array<u32, 12>(0u, 1u, 1u, 2u, 2u, 3u, 4u, 4u, 5u, 5u, 6u, 6u);
  return f32((n / 12u) * 7u + below[n % 12u]) - 12.0;
}

@vertex fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> KOut {
  let note = 21u + ii;
  let black = isBlack(note);
  let j = whitesBelow(note);
  // the key's box: x across, y up, z from its front (0) back under the fallboard (-)
  var x0: f32; var x1: f32; var y0: f32; var y1: f32; var z0: f32; var z1: f32;
  if (black) {
    var offs = array<f32, 12>(0.0, -0.0022, 0.0, 0.0022, 0.0, 0.0, -0.0028, 0.0, 0.0, 0.0, 0.0028, 0.0);
    let cx = LEFT + j * WW + offs[note % 12u];
    x0 = cx - 0.0068; x1 = cx + 0.0068;
    y0 = KEY_TOP - 0.004; y1 = KEY_TOP + 0.0125;
    z0 = -0.16; z1 = -0.053;
  } else {
    x0 = LEFT + j * WW + 0.0005; x1 = LEFT + (j + 1.0) * WW - 0.0005;
    y0 = KEY_TOP - 0.022; y1 = KEY_TOP;
    z0 = -0.16; z1 = 0.0;
  }
  let face = (vi % 36u) / 6u;
  let corner = vi % 6u;
  let u = f32((26u >> corner) & 1u);
  let v = f32((52u >> corner) & 1u);
  let axisN = face / 2u;
  let hi = (face & 1u) == 1u;
  var c: vec3f;
  var nl: vec3f;
  let s = select(0.0, 1.0, hi);
  if (axisN == 0u) { c = vec3f(s, u, v); nl = vec3f(select(-1.0, 1.0, hi), 0.0, 0.0); }
  else if (axisN == 1u) { c = vec3f(u, s, v); nl = vec3f(0.0, select(-1.0, 1.0, hi), 0.0); }
  else { c = vec3f(u, v, s); nl = vec3f(0.0, 0.0, select(-1.0, 1.0, hi)); }
  var local = vec3f(mix(x0, x1, c.x), mix(y0, y1, c.y), mix(z0, z1, c.z));
  // a black key's top narrows a little
  if (black && c.y > 0.5) { local.x = mix(local.x, (x0 + x1) * 0.5, 0.18); }
  // pressed: turned about the balance rail 0.4 m back, its front dropping by the key's travel (cast's pressDepth)
  let press = keys[ii];
  let ang = press * 0.0105 / 0.4;
  let pivot = vec2f(0.72, -0.4);
  let yz = vec2f(local.y, local.z) - pivot;
  let ca = cos(ang); let sa = sin(ang);
  let rot = vec2f(yz.x * ca - yz.y * sa, yz.x * sa + yz.y * ca);
  local = vec3f(local.x, rot.x + pivot.x, rot.y + pivot.y);
  let nr = vec2f(nl.y * ca - nl.z * sa, nl.y * sa + nl.z * ca);
  var o: KOut;
  o.world = vec3f(PX + local.x, local.y, PZ + local.z);
  o.n = vec3f(nl.x, nr.x, nr.y);
  o.black = select(0u, 1u, black);
  o.local = vec3f(c.x, c.y, c.z);
  o.pos = clipAt(o.world);
  return o;
}

@fragment fn fs(i: KOut) -> @location(0) vec4f {
  var s: Surface;
  if (i.black == 1u) {
    s = surface(vec3f(0.018, 0.016, 0.016), 0.28);
  } else {
    // ivory: warm, a fine grain across the key
    let grain = vnoise2(vec2f(i.world.x * 900.0, i.world.z * 60.0));
    s = surface(vec3f(0.78, 0.74, 0.64) * (0.94 + 0.08 * grain), 0.32);
    s.wrap = 0.15;
  }
  // the gaps between keys and their sides fall into shadow
  let side = min(i.local.x, 1.0 - i.local.x);
  s.ao = select(0.55 + 0.45 * smoothstep(0.0, 0.25, side), 1.0, abs(i.n.y) < 0.5);
  return vec4f(shade(s, i.world, normalize(i.n)), 1.0);
}
