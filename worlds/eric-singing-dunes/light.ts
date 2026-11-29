/**
 * The Singing Dunes' light: a low sun in the west of the afternoon, ahead and to the left as you arrive (toward it),
 * and its colour at the ground. The renderer's globals and the players' Three.js lights both read these.
 */
export type V3 = [number, number, number];

/** toward the sun (unit) */
export const SUN_DIR: V3 = (() => { const v: V3 = [-0.45, 0.25, -0.86]; const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; })();
/** the sunlight at the ground (linear, scene-referred) */
export const SUN_COLOR: V3 = [1.0 * 3.5, 0.81 * 3.5, 0.6 * 3.5];
/** the sky's light on an up-facing surface */
export const SKY_FILL: V3 = [0.17, 0.25, 0.44];
