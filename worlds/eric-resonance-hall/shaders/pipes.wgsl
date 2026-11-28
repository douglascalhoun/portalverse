// The three open glass pipes beside the hearth (B2, F♯3, B3 at 20 °C). Each is a column of air whose fundamental is
// the half wave that fits it, f = c / 2L, so it follows the air's temperature where the piano's strings barely move.
// Drawn as thin glass with the standing wave inside made visible: the pressure's swing, zero at the open ends and
// largest in the middle (sin πy/L), breathing at the note's frequency slowed into sight, bright where it's loudest.
#include "./common"

const SEG = 28u;
const RINGS = 24u;
override PIPE_R: f32 = 0.07;
override FOOT: f32 = 1.05;

/** each pipe: x, z, its length (m), unused */
struct Pipes { at: array<vec4f, 3> }
@group(2) @binding(0) var<uniform> P: Pipes;

struct POut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
  @location(1) n: vec3f,
  @location(2) y01: f32,
  @location(3) @interpolate(flat) which: u32,
}

@vertex fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> POut {
  let spec = P.at[ii];
  let q = vi / 6u;
  let c = vi % 6u;
  let gx = q % SEG + ((26u >> c) & 1u);
  let gy = q / SEG + ((52u >> c) & 1u);
  let a = f32(gx) / f32(SEG) * 6.2831853;
  let y01 = f32(gy) / f32(RINGS);
  let n = vec3f(cos(a), 0.0, sin(a));
  var o: POut;
  o.world = vec3f(spec.x, FOOT + 0.24 + y01 * spec.z, spec.y) + n * PIPE_R;
  o.n = n;
  o.y01 = y01;
  o.which = ii;
  o.pos = clipAt(o.world);
  return o;
}

@fragment fn fs(i: POut) -> @location(0) vec4f {
  let p = i.world;
  let n0 = normalize(i.n);
  let v = normalize(frame.camPos - p);
  let n = select(-n0, n0, dot(n0, v) > 0.0);
  let cosv = sat(dot(n, v));
  // the glass: a fresnel sheen of the fire and the moon, a faint green-blue body
  let fres = 0.04 + 0.96 * pow(1.0 - cosv, 5.0);
  let l = normalize(firePos() - p);
  let d2 = dot(firePos() - p, firePos() - p);
  let h = normalize(l + v);
  let spec = pow(sat(dot(n, h)), 120.0) * G.fireColor.rgb / (d2 + 0.25) * 2.0;
  var col = spec + fres * (vec3f(0.05, 0.06, 0.08) + G.fireColor.rgb * 0.004);
  // the standing wave inside: the pressure's swing along the pipe, at the pipe's own frequency slowed ~200× into sight
  let f = select(select(G.pipes.z, G.pipes.y, i.which == 1u), G.pipes.x, i.which == 0u);
  let swing = sin(PI * i.y01);
  let beat = cos(G.moonColor.w * 6.2831853 * f / 200.0);
  let second = sin(2.0 * PI * i.y01) * 0.35 * cos(G.moonColor.w * 6.2831853 * f / 100.0);
  let pressure = swing * beat + second;
  let hue = mix(vec3f(0.25, 0.55, 1.0), vec3f(1.0, 0.5, 0.15), sat(pressure * 0.5 + 0.5));
  // seen through the glass, brightest looking through the middle of the column
  let core = pow(cosv, 1.5);
  col += hue * abs(pressure) * core * 0.22 * G.pipes.w;
  // the nodes of pressure at the open ends: a faint ring marks each
  col += vec3f(0.6, 0.7, 1.0) * (smoothstep(0.035, 0.0, i.y01) + smoothstep(0.965, 1.0, i.y01)) * 0.2 * G.pipes.w;
  let alpha = sat(fres * 0.5 + 0.04);
  return vec4f(col, alpha);
}
