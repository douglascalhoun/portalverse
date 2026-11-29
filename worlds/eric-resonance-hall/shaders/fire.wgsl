// The fire in the hearth: its flames raymarched through a box in the firebox (curling fbm tongues rising off the logs,
// blue at their roots, a white-gold core reddening to their tips: a blackbody ramp), and its embers, instanced sparks
// that ride the draught up the chimney (and, when the fire roars, a few that spill out into the hall). Both additive
// over the scene, depth-tested, writing no depth. G.fire.w is the fire's size (the dial's heat), G.moonColor.w the time.
#include "./common"

const BOX_LO = vec3f(-12.93, 0.14, -2.45);
const BOX_HI = vec3f(-12.12, 1.66, 0.05);

struct FOut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
}

@vertex fn vsFlames(@builtin(vertex_index) vi: u32) -> FOut {
  let face = vi / 6u;
  let corner = vi % 6u;
  let u = f32((26u >> corner) & 1u);
  let v = f32((52u >> corner) & 1u);
  let axisN = face / 2u;
  let s = f32(face & 1u);
  var c: vec3f;
  if (axisN == 0u) { c = vec3f(s, u, v); } else if (axisN == 1u) { c = vec3f(u, s, v); } else { c = vec3f(u, v, s); }
  var o: FOut;
  o.world = mix(BOX_LO, BOX_HI, c);
  o.pos = clipAt(o.world);
  return o;
}

/** blackbody-ish colour of the flame from its heat (0..1): red, orange, gold, white */
fn flameColor(h: f32) -> vec3f {
  let a = vec3f(1.0, 0.18, 0.02);
  let b = vec3f(1.0, 0.5, 0.08);
  let c = vec3f(1.0, 0.82, 0.42);
  let d = vec3f(1.0, 0.96, 0.85);
  return select(select(mix(c, d, (h - 0.66) * 3.0), mix(b, c, (h - 0.33) * 3.0), h < 0.66), mix(a, b, h * 3.0), h < 0.33);
}

fn flameDensity(p: vec3f, t: f32, size: f32) -> vec2f {
  let base = 0.26;
  let H = 0.55 + 0.75 * size;
  let y = (p.y - base) / H;
  if (y < 0.0 || y > 1.2) { return vec2f(0.0); }
  // the tongues stand on the logs: along z, a few roots that sway
  let q = vec3f(p.x * 3.2, p.y * 1.6 - t * 2.4, p.z * 2.4);
  let n = fbm3(q + vec3f(0.0, 0.0, t * 0.3)) ;
  let n2 = vnoise3(q * 2.7 + vec3f(3.1, -t * 1.5, 0.0));
  let zc = (p.z - HEARTH_Z) / (0.75 + 0.25 * size);
  let xc = (p.x - (HEARTH_FRONT - 0.42)) / (0.22 + 0.06 * size);
  let wid = (1.0 - y * 0.85) * (0.9 + 0.5 * n);
  let r = length(vec2f(xc * 1.0, zc * 0.85));
  let tongue = sat(wid - r * (0.55 + 0.6 * y)) * sat(1.0 - y * (0.9 + 0.5 * n2));
  let d = tongue * smoothstep(0.0, 0.08, y) * (0.7 + 0.8 * n);
  let heat = sat(d * 1.6 * (1.0 - y * 0.7));
  return vec2f(d, heat);
}

@fragment fn fsFlames(i: FOut) -> @location(0) vec4f {
  let size = G.fire.w;
  let ro = frame.camPos;
  let rd = normalize(i.world - ro);
  // the box's entry and exit along this ray; only the front face's fragment marches
  let inv = 1.0 / rd;
  let t0 = (BOX_LO - ro) * inv;
  let t1 = (BOX_HI - ro) * inv;
  let tn = max(max(min(t0.x, t1.x), min(t0.y, t1.y)), min(t0.z, t1.z));
  let tf = min(min(max(t0.x, t1.x), max(t0.y, t1.y)), max(t0.z, t1.z));
  let here = length(i.world - ro);
  if (abs(here - max(tn, 0.0)) > 0.02 * max(1.0, here * 0.05)) { discard; }
  let t = G.moonColor.w;
  let steps = 28;
  let dt = (tf - max(tn, 0.0)) / f32(steps);
  var acc = vec3f(0.0);
  var trans = 1.0;
  var s = max(tn, 0.0) + dt * ign(i.pos.xy);
  for (var k = 0; k < steps; k++) {
    let p = ro + rd * s;
    let dh = flameDensity(p, t, size);
    if (dh.x > 0.001) {
      let e = flameColor(dh.y) * dh.x * (3.0 + 9.0 * dh.y * dh.y);
      // blue roots where the gas first burns, just over the logs
      let blue = vec3f(0.15, 0.3, 1.0) * smoothstep(0.45, 0.3, p.y) * smoothstep(0.24, 0.3, p.y) * dh.x * 1.6;
      acc += (e + blue) * trans * dt * 9.0;
      trans *= exp(-dh.x * dt * 2.0);
    }
    s += dt;
  }
  let flicker = 0.9 + 0.2 * G.fireColor.w;
  return vec4f(acc * (0.25 + 0.35 * size) * flicker * 0.45, 0.0);
}

// ---------------------------------------------------------------- embers
struct EOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
  @location(1) glow: vec3f,
}

const EMBER_LIFE = 2.6;

@vertex fn vsEmbers(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> EOut {
  let t = G.moonColor.w;
  let size = G.fire.w;
  let seed = f32(ii) * 1.618;
  let life = EMBER_LIFE * (0.6 + 0.8 * hash11(seed));
  let phase = hash11(seed + 3.1) * life;
  let cycle = floor((t + phase) / life);
  let age = (t + phase) - cycle * life;
  let k = seed + cycle * 17.17;
  // born on the logs, a few thrown forward out of the opening (more when the fire roars)
  let escape = step(1.0 - 0.18 * size * size, hash11(k + 9.0));
  var p = vec3f(HEARTH_FRONT - 0.42 + (hash11(k + 1.0) - 0.5) * 0.3, 0.3 + hash11(k + 2.0) * 0.2, HEARTH_Z + (hash11(k + 4.0) - 0.5) * 1.5);
  let rise = 0.5 + 0.9 * hash11(k + 5.0) + 0.4 * size;
  let swirl = vec3f(sin(age * 3.0 + k) * 0.12, 0.0, cos(age * 2.3 + k * 1.3) * 0.18);
  var vel = vec3f(escape * (0.5 + 0.6 * hash11(k + 6.0)), rise, 0.0) + swirl * 2.0;
  p += vec3f(escape * (0.5 + 0.6 * hash11(k + 6.0)) * age * (1.0 - age * 0.2), rise * age - 0.06 * age * age * escape, 0.0) + swirl * age;
  // the draught takes the rest up the chimney: gone into the throat above the opening
  var alive = smoothstep(0.0, 0.1, age) * (1.0 - smoothstep(life * 0.6, life, age));
  if (escape < 0.5 && p.y > OPEN_H - 0.05) { alive = 0.0; }
  alive *= smoothstep(0.1, 0.3, size + hash11(k + 8.0) * 0.4);
  let corner = vi % 6u;
  let cu = f32((26u >> corner) & 1u) * 2.0 - 1.0;
  let cv = f32((52u >> corner) & 1u) * 2.0 - 1.0;
  // a spark streaks along its motion: the quad stretched along its velocity on screen
  let c0 = clipAt(p);
  let c1 = clipAt(p + vel * 0.03);
  let d = (c1.xy / c1.w - c0.xy / c0.w);
  let dl = max(length(d), 1e-5);
  let along = d / dl;
  let across = vec2f(-along.y, along.x);
  let px = 2.0 / frame.res;
  let r = (0.004 + 0.006 * hash11(k + 7.0)) / max(c0.w, 0.1) * frame.proj[1][1];
  let off = along * cu * (r + dl * 0.5) + across * cv * max(r, px.x * 0.7);
  var o: EOut;
  o.pos = vec4f(c0.xy + off * c0.w, c0.z, c0.w);
  o.uv = vec2f(cu, cv);
  let cool = age / life;
  o.glow = mix(vec3f(5.0, 1.8, 0.35), vec3f(1.4, 0.18, 0.02), cool) * alive * (0.6 + 0.6 * size);
  if (alive <= 0.0) { o.pos = vec4f(0.0, 0.0, -2.0, 1.0); }
  return o;
}

@fragment fn fsEmbers(i: EOut) -> @location(0) vec4f {
  let r = length(i.uv * vec2f(0.6, 1.0));
  let a = smoothstep(1.0, 0.0, r);
  return vec4f(i.glow * a * a, 0.0);
}
