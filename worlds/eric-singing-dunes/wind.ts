/**
 * The wind over the Singing Dunes: loom's aeolian model (`@ericrius1/loom/sand/aeolian`, the GPU's half in
 * shaders/wind.wgsl) at an erg's climate, `DESERT`: one model the picture and the sound both read, so a gust you see
 * coming across the dunes (the sand lifting, the haze thickening) is the gust you then hear arrive. A function of the
 * wall clock alone, so everyone in the room, and every portal's view of it, has the same weather with nothing sent.
 */
import { DESERT, gustAt as loomGust, saltation, SALTATION_V, windAt as loomWind, windClock, type Wind } from '@ericrius1/loom/sand/aeolian';

export { saltation, SALTATION_V, windClock, type Wind };

/** the wind at clock time t (s) */
export const windAt = (t: number): Wind => loomWind(t, DESERT);
/** the gusts' factor on the wind's speed at (x, z) */
export const gustAt = (x: number, z: number, w: Wind) => loomGust(x, z, w, DESERT);
/** the wind's speed at (x, z) with its gust (m/s) */
export const windSpeedAt = (x: number, z: number, w: Wind) => w.speed * gustAt(x, z, w);
