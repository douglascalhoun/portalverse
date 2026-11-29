// Sand in the air over the Singing Dunes: loom's blown sand (loom/sand_blown: grains hopping near you, plumes off the
// brinks, veils off far crests, each born only where the gusts lift sand) on this erg's ground, wind and light. The
// renderer drives it with loom's BlownSand (sand/blown).
#include "./common"

// the wind at p: its velocity (x, z) with the gust there, and the sand it lifts
fn blownWind(p: vec2f) -> vec3f {
  let v = G.wind.z * gustAt(p, G.wind.w, G.windT.x);
  return vec3f(G.wind.xy * v, saltation(v));
}

// the ground at p: its height (with the bent sand), how near a brink, how much of it is loose sand (none on the
// buttes' rock or the playa's floor)
fn blownSource(p: vec2f, far: bool) -> vec3f {
  let s = duneSample(p, select(0.5, 4.0, far));
  return vec3f(s.x + bendAt(p).x, s.y, (1.0 - s.w) * (1.0 - s.z));
}

fn blownGround(p: vec2f, far: bool) -> f32 { return duneHeight(p, select(0.5, 4.0, far)) + bendAt(p).x; }

// the light on sand in the air: a grain is a solid speck, lit like the sand; dust glows toward the sun (forward
// scattering), and takes the sky's blue in its shade
fn blownLight(p: vec3f, toEye: vec3f, kind: u32) -> vec3f {
  let mu = dot(-toEye, G.sunDir.xyz);
  let phase = select(0.45 + 0.4 * sat(mu), hgPhase(mu, select(0.55, 0.72, kind == 2u)) * 4.0 + 0.25, kind > 0u);
  return vec3f(0.78, 0.55, 0.33) * (G.sunColor.rgb * phase * 0.32 + skyAmbient(vec3f(0.0, 1.0, 0.0)) * 0.8);
}

fn blownAir(c: vec3f, p: vec3f) -> vec3f { return aerial(c, p); }

#include "loom/sand_blown"
