// The wind's gusts on the GPU (../wind.ts is the CPU's half: keep them together). The wind itself (its way, speed,
// how far the gust field's been carried, the clock) comes in the globals each frame from wind.ts windAt.
#include "./dunes"

// the gusts' factor on the wind's speed at p (0.5 .. 1.5): `travel` how far the field's been carried downwind (m), `t`
// the wind's clock (s)
fn gustAt(p: vec2f, travel: f32, t: f32) -> f32 {
  let q = (p - WIND_DIR * travel) / 190.0 + vec2f(t * 0.011, -t * 0.0077);
  let f = 0.55 * vnoise(q) + 0.3 * vnoise(q * 2.03 + vec2f(5.2, 1.3)) + 0.15 * vnoise(q * 4.1 + vec2f(9.7, 3.1));
  return 0.35 + 1.3 * f;
}

const SALTATION_V = 6.2;
fn saltation(v: f32) -> f32 {
  if (v <= SALTATION_V) { return 0.0; }
  return min(1.5, (v * v - SALTATION_V * SALTATION_V) * v / 2744.0);
}
