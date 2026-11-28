/**
 * Where Ember Havens sits in Seven Havens' canyon, and the troupe's stage.
 *
 * The room's origin is the middle of Seven Havens' south plaza (its world/layout.ts PLAZA: x 0, z 462, on the star's
 * floor; its paving 0.07 m over FLOOR_Y, city/ground.ts FLOOR.square). Room metres are the canyon's (x east, y up, z
 * south) moved by CANYON_ORIGIN, so the entrance (z +36.25) is on the plaza's south side, toward the grand hall's close,
 * and the exit (z -36.25) on its north, up the processional carpet toward the stair square, the grand stair and the
 * golden lotus temple on its plateau.
 *
 * The plaza (city/plaza.ts): the great eight-pointed star fountain in the middle (its points 15 m out, its step 16.4),
 * four braziers on the diagonals at 18.6 m, benches at 19.2, flower parterres 21-30 m out on the diagonals, palms at
 * 34.5, an outer ring of beds 50-57, lantern posts at 60, the lantern canopy's masts at 44, the riwaq's arcade at 84.6.
 * The firebenders dance in the four open sectors of paving between the fountain and the palms (DANCE_RING).
 */

export const CANYON_ORIGIN: readonly [number, number, number] = [0, 0.07, 462];

/**
 * The troupe's spots: the four open sectors of paving between the fountain's step (16.4 m) and the palms (34.5), north,
 * south, east and west, between the diagonal parterres (21-30 m, ±24° of each diagonal) — two dancers in each, either
 * side of the carpet and the cross-paths, so whoever arrives from the south portal walks straight into the show.
 */
export const DANCE_RING = 25;
/** each sector's pair either side of its axis (radians) */
export const PAIR_SPREAD = 0.2;
/** the sectors' axes: south (the entrance's), east, north (the exit's), west */
export const SECTORS = [Math.PI / 2, 0, -Math.PI / 2, Math.PI];

/** the music's tempo (Portalverse's soundtrack: 88 BPM) */
export const BPM = 88;
export const BEAT = 60 / BPM;

/**
 * The canyon's hour: dusk going to night and back, slowly (a 10 minute swing between the blue hour and the night's
 * aurora), so the fire always has a dark sky to burn against and the lanterns and windows are lit.
 */
export function canyonHour(seconds: number): number {
  const swing = 0.5 - 0.5 * Math.cos((seconds / 600) * Math.PI * 2);
  return 20.25 + swing * 0.75;
}
