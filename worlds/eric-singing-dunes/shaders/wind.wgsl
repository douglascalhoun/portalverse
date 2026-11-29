// The wind's gusts on the GPU: loom's aeolian model (loom/sand_aeolian) at this erg's prevailing wind and gust size, as
// ../wind.ts reads it on the CPU. The wind itself (its way, speed, the gusts' travel, the clock) comes in the globals
// each frame from loom sand/aeolian windAt.
#include "./dunes"
#include "loom/sand_aeolian"

// the gusts' factor on the wind's speed at p (0.35 .. 1.65): `travel` how far the field's been carried (m), `t` the
// wind's clock (s)
fn gustAt(p: vec2f, travel: f32, t: f32) -> f32 { return sandGust(p, WIND_DIR, travel, t, 190.0); }
fn saltation(v: f32) -> f32 { return sandSaltation(v); }
