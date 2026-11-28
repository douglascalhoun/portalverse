/**
 * Where everything in the Resonance Hall is (room metres: y up, the entrance portal at z = +36.25, the exit at
 * z = -36.25, both at x = 0). One long vaulted hall: the hearth on the west wall with the grand piano before it, glass
 * organ pipes beside the fire, tall windows onto a snowy night along the east wall, Schroeder diffusers on the walls.
 * Shared by the room's code, the collider, the sound's image sources and (through renderer.ts) the shaders.
 */
import type { RoomCollider, Vec3Tuple } from '@portalverse/core/types';
import type { Hall } from './physics';

export type V3 = [number, number, number];

/** the hall's inside: x and z half extents, the walls' height at the vault's springing, the vault's crown */
export const HALL = { halfW: 13, halfL: 38.5, spring: 8, crown: 12.5 } as const;
/** the flat ceiling the sound's image sources reflect from: the vault's mean height */
export const CEILING_Y = HALL.spring + (HALL.crown - HALL.spring) * (Math.PI / 4);

/** the hearth: the firebox's opening on the west wall (centre on the floor), its size, the fire's middle */
export const HEARTH = { x: -HALL.halfW, z: -1.2, openW: 2.6, openH: 1.7, depth: 0.85, breastW: 5.2, mantelY: 2.35, front: -HALL.halfW + 0.9, slab: -HALL.halfW + 2.1 } as const;
/** the fire's heart, in the firebox recessed into the chimney breast */
export const FIRE: V3 = [HEARTH.front - 0.42, 0.45, HEARTH.z];

/**
 * The grand piano (a 2.1 m parlour grand). Its frame: the middle of the keyboard's front edge on the floor. The
 * pianist sits south of it facing north (-z); the keys run low to high along +x (her left to her right), so the
 * path, east of her, is on her right and sees her face and right hand past the open lid.
 */
export const PIANO = { x: -6.6, z: 2.4, keyTop: 0.74, caseW: 1.48, length: 2.1, rimTop: 1.0, rimBottom: 0.64 } as const;
/** white key pitch and the lowest key's left edge, along +x from the keyboard's middle */
export const WHITE_W = 0.0235;
export const KEYS_LEFT = -26 * WHITE_W;
/** the bench: its top's middle, its size */
export const BENCH = { x: PIANO.x, z: PIANO.z + 0.5, top: 0.5, w: 0.82, d: 0.36 } as const;
/** where the piano's sound comes from: the soundboard under the open lid */
export const PIANO_SOURCE: V3 = [PIANO.x + 0.1, 0.95, PIANO.z - 1.0];

/** three open glass pipes beside the fire, tuned to B2, F♯3 and B3 at 20 °C; their foot on the organ chest */
export const PIPES = [
  { note: 47, x: -11.7, z: 3.5 },
  { note: 54, x: -11.7, z: 4.15 },
  { note: 59, x: -11.7, z: 4.7 },
] as const;
export const PIPE_FOOT = 1.05;
export const PIPE_R = 0.07;
/** an open pipe's length for f at 20 °C (m), its end corrections (0.6 r a mouth) taken off */
export const pipeLength = (hz: number) => 343.2 / (2 * hz) - 1.2 * PIPE_R;

/** the brass thermostat on its pedestal by the path: the dial the panel turns */
export const DIAL = { x: -2.3, z: 5.4, height: 1.18 } as const;

/** the east wall's windows: their middles along z, their width, sill and head */
export const WINDOWS = { zs: [-27, -13.5, 0, 13.5, 27], w: 3.4, sill: 1.3, head: 7.0 } as const;
/** the moon through the windows (toward it): low in the east, so its light lies long across the floor */
export const MOON_DIR: V3 = (() => {
  const v: V3 = [0.78, 0.42, -0.18];
  const l = Math.hypot(...v);
  return [v[0] / l, v[1] / l, v[2] / l];
})();

/** the hearth's rug and the floor's brass distance rings round the piano (1, 2, 4, 8, 16 m: −6 dB a doubling) */
export const RUG = { x: -6.2, z: 2.6, hw: 3.6, hd: 4.2 } as const;
export const RINGS = [1, 2, 4, 8, 16, 32];

/** the hall as the reverb sees it: inside volume, surfaces, and their mean absorption per octave band */
export const HALL_ACOUSTICS: Hall = (() => {
  const w = HALL.halfW * 2, l = HALL.halfL * 2, h = CEILING_Y;
  const floor = w * l, walls = 2 * l * h + 2 * w * h;
  // oak floor and rug, plaster, glass, the diffusers, bookcases and drapes: a concert-room mix
  return {
    volume: w * l * h,
    surface: floor * 2 + walls,
    alpha: [0.18, 0.2, 0.23, 0.25, 0.27, 0.28, 0.28, 0.27],
  };
})();

export const ENTRANCE_Z = 36.25;
export const SPAWN: Vec3Tuple = [0, 0, 34.5];

/** solid things: the piano, its bench, the organ chest, the dial's pedestal, the hearth's stone and the walls */
const BOXES: { x0: number; x1: number; z0: number; z1: number; top: number }[] = [
  // the piano's case (a box round its plan; the tail's curve is generous)
  { x0: PIANO.x - PIANO.caseW / 2 - 0.05, x1: PIANO.x + PIANO.caseW / 2 + 0.05, z0: PIANO.z - PIANO.length - 0.05, z1: PIANO.z + 0.08, top: 1.05 },
  { x0: BENCH.x - BENCH.w / 2, x1: BENCH.x + BENCH.w / 2, z0: BENCH.z - BENCH.d / 2, z1: BENCH.z + BENCH.d / 2, top: BENCH.top },
  // the organ chest under the pipes
  { x0: -HALL.halfW, x1: -11.25, z0: 3.0, z1: 5.2, top: 2.6 },
  // the hearth's chimney breast standing out from the wall
  { x0: -HALL.halfW, x1: HEARTH.front, z0: HEARTH.z - HEARTH.breastW / 2, z1: HEARTH.z + HEARTH.breastW / 2, top: 12 },
];
const DIAL_R = 0.32;

/** a step's x, z pushed out of everything solid (players slide along it) */
export const hallCollider: RoomCollider = {
  move(_from: Readonly<Vec3Tuple>, to: Readonly<Vec3Tuple>, r: number): [number, number] {
    let x = to[0], z = to[2];
    const y = to[1];
    for (const b of BOXES) {
      if (y > b.top - 0.05) continue;
      const cx = Math.min(Math.max(x, b.x0), b.x1), cz = Math.min(Math.max(z, b.z0), b.z1);
      const dx = x - cx, dz = z - cz;
      const d2 = dx * dx + dz * dz;
      if (d2 >= r * r) continue;
      if (d2 > 1e-10) {
        const d = Math.sqrt(d2);
        x = cx + (dx / d) * r;
        z = cz + (dz / d) * r;
      } else {
        // inside: out the nearest side
        const outs = [x - b.x0 + r, b.x1 - x + r, z - b.z0 + r, b.z1 - z + r];
        const k = outs.indexOf(Math.min(...outs));
        if (k === 0) x = b.x0 - r; else if (k === 1) x = b.x1 + r; else if (k === 2) z = b.z0 - r; else z = b.z1 + r;
      }
    }
    // the dial's pedestal: a round post
    {
      const dx = x - DIAL.x, dz = z - DIAL.z, reach = DIAL_R + r;
      const d = Math.hypot(dx, dz);
      if (d < reach && y < DIAL.height) {
        x = d > 1e-6 ? DIAL.x + (dx / d) * reach : DIAL.x + reach;
        z = d > 1e-6 ? DIAL.z + (dz / d) * reach : DIAL.z;
      }
    }
    // the walls (flying up into the vault stays inside too)
    x = Math.min(Math.max(x, -HALL.halfW + 0.3 + r), HALL.halfW - 0.3 - r);
    z = Math.min(Math.max(z, -HALL.halfL + 0.3 + r), HALL.halfL - 0.3 - r);
    return [x, z];
  },
};

/** the floor everywhere, the hearth's raised stone slab, and the bench to sit on */
export function floorHeight(x: number, z: number): number {
  if (x < HEARTH.slab && Math.abs(z - HEARTH.z) < 2.3) return 0.12;
  return 0;
}

/** the room's mirror planes for first-order reflections: a point's image across each, and the plane's tag */
export const PLANES = [
  { id: 'west wall', axis: 0, at: -HALL.halfW },
  { id: 'east windows', axis: 0, at: HALL.halfW },
  { id: 'floor', axis: 1, at: 0 },
  { id: 'vault', axis: 1, at: CEILING_Y },
  { id: 'north wall', axis: 2, at: -HALL.halfL },
  { id: 'south wall', axis: 2, at: HALL.halfL },
] as const;

/** each surface's absorption (broadband, for the early reflections' level) and how much of the treble it takes */
export const PLANE_ABSORB = [0.3, 0.18, 0.12, 0.22, 0.35, 0.35];

export function mirror(p: Readonly<V3>, plane: (typeof PLANES)[number]): V3 {
  const q: V3 = [p[0], p[1], p[2]];
  q[plane.axis] = 2 * plane.at - p[plane.axis];
  return q;
}
