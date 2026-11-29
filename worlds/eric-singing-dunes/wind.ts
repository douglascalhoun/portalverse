/**
 * The wind over the Singing Dunes: one model the picture and the sound both read, so a gust you see coming across the
 * dunes (the sand lifting, the haze thickening) is the gust you then hear arrive.
 *
 * It's a function of the wall clock alone (seconds of the day), so everyone in the room, and every portal's view of
 * it, has the same weather without anything sent:
 *   - the wind's speed at 2 m, slowly breathing between a near calm and a gale (2 to 12 m/s, mean 7.2) as three
 *     incommensurate swells;
 *   - its way, veering a few degrees either side of the prevailing wind (dunes.ts WIND_DIR);
 *   - gusts: a field over the land carried downwind at the wind's own speed (each gust cell's place is the integral of
 *     the speed, `travel`, so a slackening wind slows them and nothing jumps), multiplying the speed by 0.5 .. 1.5;
 *   - saltation: dry sand starts to hop at about 6.2 m/s, and the sand it carries goes as the cube of the speed past
 *     that (Bagnold), which sets how hard the sand blows, how fast footprints fill and how loud the hiss is.
 *
 * shaders/wind.wgsl is the GPU's half (the gust field); keep the two together.
 */
import { WIND_DIR, vnoise } from './dunes';

/** the speed dry sand starts to blow at (m/s, at 2 m) */
export const SALTATION_V = 6.2;
const DAY = 86400;

export interface Wind {
  /** the clock (s of the day, wrapped) */
  time: number;
  /** which way it blows (toward, unit x z) */
  dir: [number, number];
  /** its speed here and now before the gusts (m/s) */
  speed: number;
  /** how far the gust field has been carried downwind (m): its integral */
  travel: number;
}

/** the clock the wind runs on: seconds of the (UTC) day */
export const windClock = (ms = Date.now()) => (ms / 1000) % DAY;

/** the wind at clock time t (s) */
export function windAt(t: number): Wind {
  const speed = 7.2 + 2.6 * Math.sin(t / 83 + 1.1) + 1.6 * Math.sin(t / 37 + 0.3) + 0.9 * Math.sin(t / 13.1 + 2.0);
  const travel = 7.2 * t - 2.6 * 83 * Math.cos(t / 83 + 1.1) - 1.6 * 37 * Math.cos(t / 37 + 0.3) - 0.9 * 13.1 * Math.cos(t / 13.1 + 2.0);
  const veer = 0.16 * Math.sin(t / 151) + 0.07 * Math.sin(t / 47 + 1);
  const c = Math.cos(veer), s = Math.sin(veer);
  const dir: [number, number] = [WIND_DIR[0] * c - WIND_DIR[1] * s, WIND_DIR[0] * s + WIND_DIR[1] * c];
  return { time: t, dir, speed, travel };
}

/** the gusts' factor on the wind's speed at (x, z): 0.5 .. 1.5, carried downwind (as wind.wgsl gustAt) */
export function gustAt(x: number, z: number, w: Wind): number {
  const qx = (x - WIND_DIR[0] * w.travel) / 190 + w.time * 0.011;
  const qz = (z - WIND_DIR[1] * w.travel) / 190 - w.time * 0.0077;
  const f = 0.55 * vnoise(qx, qz) + 0.3 * vnoise(qx * 2.03 + 5.2, qz * 2.03 + 1.3) + 0.15 * vnoise(qx * 4.1 + 9.7, qz * 4.1 + 3.1);
  return 0.35 + 1.3 * f;
}

/** the wind's speed at (x, z) with its gust (m/s) */
export const windSpeedAt = (x: number, z: number, w: Wind) => w.speed * gustAt(x, z, w);

/** how hard the sand blows at wind speed v (m/s): 0 below saltation, ~0.2 at 10 m/s, ~0.8 at 14, capped at 1.5 */
export function saltation(v: number): number {
  if (v <= SALTATION_V) return 0;
  return Math.min(1.5, ((v * v - SALTATION_V * SALTATION_V) * v) / 2744);
}
