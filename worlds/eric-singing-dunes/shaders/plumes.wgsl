// Sand in the air, blown by the wind (../plumes.ts): a pool of grains and veils stepped on the GPU once a frame and
// drawn as soft billboards. Three kinds, by their place in the pool:
//   - saltation (the first 55%): grains hopping along the surface within ~40 m of the eye, a few cm up, streaked by
//     their speed: where the gusts pass the saltation threshold (wind.wgsl), the ground seems to stream;
//   - plumes (the next 33%): sand torn off the brinks within ~220 m, lifted over the slip face and carried downwind;
//   - veils (the last 12%): broad sheets off far brinks out to ~900 m, the crests smoking against the sky.
// Each is born only where the wind at its place lifts sand (saltation of the speed with its gust), so a gust can be
// seen sweeping across the erg, the same gust the audio hears arrive.
#include "./common"

struct Grain { pos: vec3f, life: f32, vel: vec3f, size: f32 }
struct PlumeU {
  counts: vec4u,   // x the pool, y the end of the saltation grains, z the end of the plumes, w the frame
  step: vec4f,     // x dt, y how many are born a frame (0..1 of the dead), z -, w -
}
@group(1) @binding(4) var<storage, read_write> grains: array<Grain>;
@group(1) @binding(5) var<uniform> PU: PlumeU;
@group(1) @binding(6) var<storage, read> grainsR: array<Grain>;

fn rnd(i: u32, k: u32) -> f32 { return f32(pcg(i * 1664525u + k * 1013904223u + PU.counts.w * 69069u) & 0xffffu) / 65535.0; }

// the wind here: its velocity (m/s) with its gust, and the sand it lifts (0..1.5)
fn windHere(p: vec2f) -> vec3f {
  let v = G.wind.z * gustAt(p, G.wind.w, G.windT.x);
  return vec3f(G.wind.xy * v, saltation(v));
}

// a little turbulence: the eddies the wind tumbles the sand in
fn eddy(p: vec3f, t: f32) -> vec3f {
  let q = p * 0.35 + vec3f(0.0, 0.0, t * 0.7);
  return vec3f(gnoise(q.xy + vec2f(q.z, 3.1)), gnoise(q.yz + vec2f(7.3, q.x)) * 0.6, gnoise(q.zx + vec2f(1.7, q.y)));
}

@compute @workgroup_size(64)
fn stepPlumes(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x;
  if (i >= PU.counts.x) { return; }
  var g = grains[i];
  let dt = PU.step.x;
  let kind = select(select(2u, 1u, i < PU.counts.z), 0u, i < PU.counts.y);
  let eye = G.eye.xyz;
  if (g.life <= 0.0) {
    // ---- a dead one may be born: somewhere round the eye, if the wind lifts sand there
    if (rnd(i, 1u) > PU.step.y) { grains[i] = g; return; }
    let a = rnd(i, 2u) * 6.2831853;
    var r = 0.0;
    if (kind == 0u) { r = 1.0 + 40.0 * rnd(i, 3u) * rnd(i, 3u); }
    else if (kind == 1u) { r = 8.0 + 210.0 * sqrt(rnd(i, 3u)); }
    else { r = 160.0 + 740.0 * sqrt(rnd(i, 3u)); }
    // (upwind of the eye a little more: what's blown in front of you started there)
    let p = eye.xz + vec2f(cos(a), sin(a)) * r - G.wind.xy * r * 0.15;
    let s = duneSample(p, select(0.5, 4.0, kind == 2u));
    let w = windHere(p);
    var chance = w.z * (1.0 - s.w) * (1.0 - s.z);
    if (kind > 0u) { chance *= sstep(0.12, 0.55, s.y) * 1.5; }
    if (rnd(i, 4u) > chance * 1.6) { grains[i] = g; return; }
    let ground = s.x + bendAt(p).x;
    let wv = vec3f(w.x, 0.0, w.y);
    if (kind == 0u) {
      g.pos = vec3f(p.x, ground + 0.02, p.y);
      g.vel = wv * (0.45 + 0.35 * rnd(i, 5u)) + vec3f(0.0, 1.2 + 1.6 * rnd(i, 6u), 0.0);
      g.size = 0.012 + 0.02 * rnd(i, 7u);
      g.life = 0.5 + 1.0 * rnd(i, 8u);
    } else if (kind == 1u) {
      g.pos = vec3f(p.x, ground + 0.1 + 0.4 * rnd(i, 5u), p.y);
      g.vel = wv * (0.6 + 0.3 * rnd(i, 6u)) + vec3f(0.0, 0.6 + 1.4 * rnd(i, 7u), 0.0);
      g.size = 0.8 + 1.8 * rnd(i, 8u);
      g.life = 2.5 + 3.5 * rnd(i, 9u);
    } else {
      g.pos = vec3f(p.x, ground + 0.5 + 2.0 * rnd(i, 5u), p.y);
      g.vel = wv * (0.7 + 0.3 * rnd(i, 6u)) + vec3f(0.0, 0.8 + 1.5 * rnd(i, 7u), 0.0);
      g.size = 5.0 + 9.0 * rnd(i, 8u);
      g.life = 5.0 + 5.0 * rnd(i, 9u);
    }
    grains[i] = g;
    return;
  }
  // ---- carried by the wind: drag toward its speed, gravity on the grains, eddies on the dust
  g.life -= dt;
  let w = windHere(g.pos.xz);
  let wv = vec3f(w.x, 0.0, w.y);
  if (kind == 0u) {
    // (a hopping grain: heavy, ballistic, dragged toward the wind)
    g.vel += (wv - g.vel) * min(dt * 1.6, 1.0) + vec3f(0.0, -9.8 * dt, 0.0);
  } else {
    // (dust: light, the wind's speed in a moment, settling slowly, tumbling in eddies)
    let e = eddy(g.pos, G.windT.z) * length(wv) * select(0.35, 0.55, kind == 2u);
    g.vel += (wv + e - g.vel) * min(dt * 2.5, 1.0) + vec3f(0.0, -0.25 * dt, 0.0);
  }
  g.pos += g.vel * dt;
  let ground = duneHeight(g.pos.xz, select(0.5, 4.0, kind == 2u)) + bendAt(g.pos.xz).x;
  if (g.pos.y < ground) {
    if (kind == 0u) {
      // (a grain landing: it splashes up again a little lower, or it stops)
      if (w.z > 0.05 && g.vel.y < -0.5 && rnd(i, 11u) < 0.7) { g.pos.y = ground + 0.005; g.vel.y = abs(g.vel.y) * 0.45; }
      else { g.life = 0.0; }
    } else {
      g.pos.y = ground + 0.05;
      g.vel.y = abs(g.vel.y) * 0.2;
    }
  }
  // (too far from the eye: gone)
  let reach = select(select(950.0, 260.0, kind == 1u), 50.0, kind == 0u);
  if (length(g.pos.xz - eye.xz) > reach) { g.life = 0.0; }
  grains[i] = g;
}

struct POut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
  @location(1) col: vec4f,
}

@vertex fn vsPlume(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> POut {
  var o: POut;
  let g = grainsR[ii];
  if (g.life <= 0.0) { o.pos = vec4f(0.0, 0.0, -1.0, 1.0); return o; }
  let kind = select(select(2u, 1u, ii < PU.counts.z), 0u, ii < PU.counts.y);
  let corner = vec2f(f32(vi & 1u), f32(vi >> 1u)) * 2.0 - 1.0;
  let toCam = frame.camPos - g.pos;
  let d = length(toCam);
  let f = toCam / d;
  // (stretched along its motion as seen: a grain's streak, a plume's smear downwind)
  var along = g.vel - f * dot(g.vel, f);
  let sp = length(along);
  along = select(normalize(cross(vec3f(0.0, 1.0, 0.0), f)), along / max(sp, 1e-4), sp > 0.05);
  let across = normalize(cross(f, along));
  let pixAng = 2.0 * tan(frame.fovY * 0.5) / frame.res.y;
  let s = max(g.size, d * pixAng * 0.8);
  var stretch = 1.0;
  if (kind == 0u) { stretch = 1.0 + min(sp * 0.035, 0.25) / s; }
  else { stretch = 1.0 + min(sp * 0.08, 1.5); }
  let p = g.pos + along * corner.x * s * stretch + across * corner.y * s;
  o.pos = clipAt(p);
  o.uv = corner;
  // the light on it: the sun through the dust, bright toward the sun (forward scattering), the sky's blue in its shade
  let L = G.sunDir.xyz;
  let mu = dot(-f, L);
  // (a grain is a solid speck, lit like the sand; dust glows toward the sun)
  let phase = select(0.45 + 0.4 * sat(mu), hgPhase(mu, select(0.55, 0.72, kind == 2u)) * 4.0 + 0.25, kind > 0u);
  let sand = vec3f(0.78, 0.55, 0.33);
  var c = sand * (G.sunColor.rgb * phase * 0.32 + skyAmbient(vec3f(0.0, 1.0, 0.0)) * 0.8);
  // how thick: a grain is nearly opaque but tiny; dust is thin; fade in and out of life and with distance
  let fadeLife = sat(g.life * 2.0) * sat((select(select(10.0, 6.0, kind == 1u), 1.6, kind == 0u) - g.life) * 3.0 + 0.2);
  var a = 0.0;
  if (kind == 0u) { a = 0.32 * pow(g.size / s, 0.7) * (1.0 - sstep(25.0, 48.0, d)); }
  else if (kind == 1u) { a = 0.12 * (1.0 - sstep(180.0, 250.0, d)); }
  else { a = 0.09 * (1.0 - sstep(800.0, 940.0, d)) * sstep(100.0, 220.0, d); }
  a *= fadeLife * (1.0 - sstep(0.0, 1.5, -d + 1.0));
  // (the air between: the far ones in the haze)
  c = aerial(c, g.pos);
  o.col = vec4f(c * a, a);
  return o;
}

@fragment fn fsPlume(i: POut) -> @location(0) vec4f {
  let r2 = dot(i.uv, i.uv);
  if (r2 > 1.0) { discard; }
  // (soft-edged: a gaussian falloff, a little lumpy for the dust)
  let k = exp(-r2 * 3.0);
  return i.col * k;
}
