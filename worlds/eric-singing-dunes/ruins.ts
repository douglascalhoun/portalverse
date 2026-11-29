/**
 * The ruins: a caravanserai temple on a plateau of the erg half a kilometre out, half-buried and windswept, that you
 * can walk into. Everything here is built from one plan, so what you see, what you bump into and what you stand on
 * agree: the mesh (shaders/ruins.wgsl draws it), the walls and columns you slide along (collide), the floors, the
 * dais, the tower's stair and its roof you stand on (groundAt), the sand banked against it (drift: the ground's own,
 * in dunes.ts and dunes.wgsl), and a top-down map of what's roofed over (cover: the interiors' dimmer light).
 *
 * In its own frame (metres from its middle, x east, z south: the arrival's side is +z):
 *   - an enclosure 36 x 44 m of block masonry, ~6.5 m high, its top courses worn ragged, breached in three places
 *     (two in the sun's side wall, so the low sun's beams cross the courtyard);
 *   - the gate: two pylons 11 m high and an arch between them, facing the way you come;
 *   - an east colonnade (seven columns, some broken, roof slabs on beams, some fallen) and, west, a barrel-vaulted
 *     hall behind an arcade, its vault fallen in in places;
 *   - the rotunda against the back wall: a drum 9.5 m high with clerestory windows, a dome with an oculus, a dais;
 *   - a round tower 24 m high in the north-east corner, a stair winding up inside it to a parapet over the erg;
 *   - fallen drums and blocks, two broken obelisks outside the gate.
 * Nothing here is Journey's or any other game's: it's an invented ruin.
 */
import { pcg, unit } from '@ericrius1/loom/sand/noise';

export type V3 = [number, number, number];

/** where the ruins stand (m) and the height of their floor */
export const RUIN = { x: -90, z: -470, floor: 53.5, halfX: 18, halfZ: 22 } as const;

// ---------------------------------------------------------------- the plan's pieces (local frame)

/** a solid box: centre, half sizes, turned about y; walkable on top */
export interface Box { kind: 'box'; c: V3; h: V3; yaw: number; mat: number; roll?: number; pitch?: number }
/** a solid cylinder (a column, the tower's post) */
export interface Cyl { kind: 'cyl'; c: V3; r: number; hh: number; mat: number }
/** a ring of wall (the rotunda, the tower) from y0 to y1, with a door: its angle and width (rad) */
export interface Ring { kind: 'ring'; x: number; z: number; r0: number; r1: number; y0: number; y1: number; door: number; doorW: number; doorH: number }
export type Solid = Box | Cyl | Ring;

export const MAT = { wall: 0, column: 1, floor: 2, carved: 3, dome: 4, step: 5 } as const;

const rnd = (k: number, i: number) => unit(pcg((i * 2654435761 + k * 40503) >>> 0));

export interface Plan {
  solids: Solid[];
  /** the tower: its middle, radii, the stair's rise a turn, its foot and its top */
  tower: { x: number; z: number; post: number; inner: number; outer: number; pitch: number; y0: number; top: number; door: number };
  /** the rotunda's dais (local x, z, radius, height) */
  dais: { x: number; z: number; r: number; h: number };
  /** what's roofed (local rectangles and circles: [x0, z0, x1, z1] / [x, z, r, oculus]) */
  roofs: { rects: number[][]; domes: number[][] };
}

/** the plan, made once: deterministic, the same for everyone */
export const PLAN: Plan = makePlan();

function makePlan(): Plan {
  const solids: Solid[] = [];
  const box = (c: V3, h: V3, yaw = 0, mat: number = MAT.wall) => solids.push({ kind: 'box', c, h, yaw, mat });
  const COURSE = 0.55, BLOCK = 1.1, T = 0.7;
  // ---- the enclosure's walls, block by block, their top courses worn ragged and breached
  const wall = (ax: number, az: number, bx: number, bz: number, H: number, seed: number, gaps: [number, number, number][]) => {
    const len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len, yaw = Math.atan2(-uz, ux);
    const courses = Math.round(H / COURSE);
    for (let k = 0; k < courses; k++) {
      const off = (k & 1) * BLOCK * 0.5;
      for (let s = -off; s < len; s += BLOCK) {
        const s0 = Math.max(0, s), s1 = Math.min(len, s + BLOCK);
        if (s1 - s0 < 0.2) continue;
        const mid = (s0 + s1) / 2;
        // (the top worn ragged: each run of blocks stops at its own height; the breaches lower still)
        let top = H * (0.72 + 0.28 * rnd(seed, Math.floor(mid / 2.2)) - 0.12 * rnd(seed + 9, Math.floor(mid / 0.9)));
        for (const [g0, g1, gh] of gaps) if (mid > g0 && mid < g1) top = Math.min(top, gh + 0.6 * rnd(seed + 3, Math.floor(mid)));
        if ((k + 1) * COURSE > top) continue;
        const id = k * 131 + Math.floor(mid * 3);
        // (the odd stone fallen out of the face, above the third course)
        if (k > 3 && (k + 1) * COURSE < top - COURSE && rnd(seed + 29, id) < 0.018) continue;
        const jit = (rnd(seed + 17, id) - 0.5) * 0.1;
        const twist = (rnd(seed + 19, id) - 0.5) * 0.035;
        // (the top course's stones tumbled a little)
        const loose = (k + 2) * COURSE > top;
        const x = ax + ux * mid, z = az + uz * mid;
        box([x - uz * jit, (k + 0.5) * COURSE - (loose ? 0.02 * rnd(seed + 23, id) : 0), z + ux * jit], [(s1 - s0) / 2 - 0.014, COURSE / 2 - 0.012, T - 0.01 - 0.04 * rnd(seed + 31, id)], yaw + twist + (loose ? (rnd(seed + 37, id) - 0.5) * 0.12 : 0));
      }
    }
  };
  const HX = RUIN.halfX, HZ = RUIN.halfZ;
  // the sun's side (-z): breached twice
  wall(-HX, -HZ, HX, -HZ, 6.6, 11, [[6, 10, 1.1], [23, 27, 2.0]]);
  // west and east
  wall(-HX, HZ, -HX, -HZ, 6.2, 23, [[30, 33, 2.4]]);
  wall(HX, -HZ, HX, HZ, 6.4, 37, [[20, 23.5, 1.8]]);
  // the arrival's side (+z): either side of the gate
  wall(-HX, HZ, -5, HZ, 6.0, 41, []);
  wall(5, HZ, HX, HZ, 6.1, 43, [[8, 10.5, 2.6]]);
  // ---- the gate: two pylons, an arch of voussoirs between them, a lintel course over it
  for (const sx of [-1, 1]) {
    for (let k = 0; k < 20; k++) {
      const y = (k + 0.5) * COURSE, taper = 1 - k * 0.006;
      if (y > 11 - (sx > 0 ? 0.9 : 0)) break;
      box([sx * 3.3, y, HZ], [1.7 * taper - 0.012, COURSE / 2 - 0.012, 1.25 * taper], 0, k > 14 ? MAT.carved : MAT.wall);
    }
  }
  for (let k = 0; k < 5; k++) box([0, 7.6 + k * COURSE, HZ], [1.7 - 0.012, COURSE / 2 - 0.012, 1.2], 0, k === 2 ? MAT.carved : MAT.wall);
  // ---- the east colonnade: columns, beams, roof slabs (some fallen)
  const colZ = [-6, -2, 2, 6, 10, 14, 18];
  colZ.forEach((z, i) => {
    const broken = i === 2 ? 2.2 : i === 5 ? 3.6 : 5.2;
    solids.push({ kind: 'cyl', c: [11.5, broken / 2, z], r: 0.48, hh: broken / 2, mat: MAT.column });
    if (broken > 5) box([11.5, 5.35, z], [0.62, 0.15, 0.62], 0, MAT.carved);
  });
  for (let i = 0; i < colZ.length - 1; i++) {
    const z = (colZ[i] + colZ[i + 1]) / 2;
    if (i === 1 || i === 2 || i === 4) continue; // (fallen with the broken columns)
    box([11.5, 5.7, z], [0.45, 0.2, 2.0], 0, MAT.carved);
    box([14.4, 6.05, z], [2.9, 0.15, 2.0], 0, MAT.wall);
  }
  // ---- the west hall: an arcade of piers on the courtyard, a vault over it (built in the mesh), end walls
  for (const z of [-4, 0.4, 4.8, 9.2, 13.6, 18]) box([-11.4, 2.6, z], [0.55, 2.6, 0.55]);
  box([-14.4, 2.7, -4.4], [2.9, 2.7, 0.4]);
  // ---- the rotunda: a drum with a door and clerestory (the mesh cuts the windows), a dais
  solids.push({ kind: 'ring', x: 0, z: -13.6, r0: 6.4, r1: 7.2, y0: 0, y1: 9.5, door: Math.PI / 2, doorW: 0.2, doorH: 4.2 });
  // ---- the tower
  const tower = { x: 13.6, z: -17.6, post: 0.6, inner: 2.85, outer: 3.6, pitch: 3.2, y0: 0.2, top: 22.2, door: Math.PI };
  solids.push({ kind: 'ring', x: tower.x, z: tower.z, r0: tower.inner, r1: tower.outer, y0: 0, y1: 23.6, door: tower.door, doorW: 0.5, doorH: 2.6 });
  solids.push({ kind: 'cyl', c: [tower.x, tower.top / 2, tower.z], r: tower.post, hh: tower.top / 2, mat: MAT.column });
  // ---- rubble spilled at each breach, both sides of the wall
  const breaches: [number, number, number][] = [[-10, -HZ, 0], [7, -HZ, 0], [HX, 0, Math.PI / 2], [-HX, 11.5, Math.PI / 2], [14.25, HZ, 0]];
  breaches.forEach(([bx, bz, along], b) => {
    for (let i = 0; i < 16; i++) {
      const side = i % 2 ? 1 : -1, s = (rnd(91 + b, i) - 0.5) * 5, out = side * (0.9 + 2.6 * rnd(93 + b, i));
      const x = bx + Math.cos(along) * s + Math.sin(along) * out, z = bz + Math.sin(along) * s + Math.cos(along) * out;
      solids.push({ kind: 'box', c: [x, 0.12 + 0.14 * rnd(95 + b, i), z], h: [0.5 + 0.08 * rnd(97 + b, i), 0.26, 0.6], yaw: rnd(99 + b, i) * 3, mat: MAT.wall, roll: (rnd(101 + b, i) - 0.5) * 0.7, pitch: (rnd(103 + b, i) - 0.5) * 0.5 });
    }
  });
  // ---- rubble: fallen drums and blocks, the obelisks outside the gate
  const rubble: [number, number, number][] = [[9.6, 1.5, 0.3], [8.4, -0.4, 1.2], [9.9, 8.8, 2.1], [-6, -19.5, 0.4], [-9.5, -24, 0.9], [7.2, -24.4, 2.6], [19.6, 1.2, 0.7], [-19.8, -15, 1.9]];
  rubble.forEach(([x, z, yaw], i) => box([x, 0.3, z], [0.55 + 0.2 * rnd(77, i), 0.3, 0.32], yaw));
  [[8.6, 0.5, -0.4], [10.1, 7.2, 1.1]].forEach(([x, z, yaw]) => solids.push({ kind: 'box', c: [x, 0.45, z], h: [0.45, 0.45, 0.9], yaw, mat: MAT.column }));
  box([-8, 2.8, 30], [0.6, 2.8, 0.6], 0.2, MAT.carved);
  box([8.6, 0.5, 31.5], [2.6, 0.5, 0.5], 0.5, MAT.carved);
  return {
    solids,
    tower,
    dais: { x: 0, z: -13.6, r: 2.6, h: 0.42 },
    roofs: {
      rects: [[11, -8, 17.3, -0.2], [11, 3.8, 17.3, 8], [11, 12, 17.3, 20], [-17.3, -4.4, -11, 2.6], [-17.3, 6.8, -11, 18]],
      domes: [[0, -13.6, 7.2, 1.1], [tower.x, tower.z, tower.outer, 0]],
    },
  };
}

// ---------------------------------------------------------------- the sand banked on and in it

const sdBox = (x: number, z: number, hx: number, hz: number) => {
  const dx = Math.abs(x) - hx, dz = Math.abs(z) - hz;
  return Math.hypot(Math.max(dx, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dz), 0);
};

/** how much of the ground here is the ruins' pad (1 its level floor .. 0 the open dunes) and the sand drifted on it
 *  (m): banked against the enclosure outside, heaped along its walls' feet inside (as dunes.wgsl ruinPad) */
export function ruinPad(x: number, z: number): [number, number] {
  const lx = x - RUIN.x, lz = z - RUIN.z;
  const d = sdBox(lx, lz, RUIN.halfX, RUIN.halfZ);
  if (d > 70) return [0, 0];
  const w = 1 - smooth(6, 60, d);
  let drift = 0;
  if (d > 0) drift = 2.2 * Math.exp(-d / 7) * (0.75 + 0.25 * Math.sin(lx * 0.21 + lz * 0.13));
  else drift = 0.85 * Math.exp(d / 1.4);
  return [w, drift];
}

function smooth(a: number, b: number, x: number) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

// ---------------------------------------------------------------- standing and bumping

const toLocal = (x: number, z: number): [number, number] => [x - RUIN.x, z - RUIN.z];
const near = (x: number, z: number, pad = 6) => Math.abs(x - RUIN.x) < RUIN.halfX + pad + 14 && Math.abs(z - RUIN.z) < RUIN.halfZ + pad + 14;

/** the point (local) in the box's own frame */
function boxLocal(b: Box, x: number, z: number): [number, number] {
  const dx = x - b.c[0], dz = z - b.c[2], c = Math.cos(b.yaw), s = Math.sin(b.yaw);
  return [dx * c - dz * s, dx * s + dz * c];
}

/** whether (local) x, z is inside a ring's wall at this height (its door left open) */
function inRingWall(g: Ring, x: number, z: number, y: number): boolean {
  const r = Math.hypot(x - g.x, z - g.z);
  if (r < g.r0 || r > g.r1 || y > g.y1 || y < g.y0 - 0.5) return false;
  const a = Math.atan2(z - g.z, x - g.x);
  const da = Math.abs(Math.atan2(Math.sin(a - g.door), Math.cos(a - g.door)));
  return !(da < g.doorW && y < g.doorH);
}

/**
 * The highest thing to stand on at (x, z) no higher than a step above `fromY` (the ruins' floor is the ground's own):
 * a block's or a column's top, the dais, the tower's stair at the turn you're on, its roof. NaN: nothing of the ruins.
 */
export function ruinStand(x: number, z: number, fromY: number): number {
  if (!near(x, z)) return NaN;
  const [lx, lz] = toLocal(x, z);
  const y = fromY - RUIN.floor;
  const reach = y + 0.62;
  let best = -Infinity;
  for (const s of PLAN.solids) {
    let top = -Infinity;
    if (s.kind === 'box') {
      const [u, v] = boxLocal(s, lx, lz);
      if (Math.abs(u) <= s.h[0] && Math.abs(v) <= s.h[2]) top = s.c[1] + s.h[1];
    } else if (s.kind === 'cyl') {
      if (Math.hypot(lx - s.c[0], lz - s.c[2]) <= s.r) top = s.c[1] + s.hh;
    } else if (inRingWall(s, lx, lz, Math.min(reach, s.y1))) top = s.y1;
    if (top <= reach && top > best) best = top;
  }
  const D = PLAN.dais;
  if (Math.hypot(lx - D.x, lz - D.z) < D.r && D.h <= reach) best = Math.max(best, D.h);
  // the tower's stair: a ramp winding up between the post and the wall, the turn whose height is just under you
  const T = PLAN.tower;
  const r = Math.hypot(lx - T.x, lz - T.z);
  if (r > T.post && r < T.inner) {
    const a = Math.atan2(lz - T.z, lx - T.x);
    const t = (((a - T.door) / (2 * Math.PI)) % 1 + 1) % 1;
    const base = T.y0 + t * T.pitch;
    const k = Math.floor((reach - base) / T.pitch);
    if (k >= 0) best = Math.max(best, Math.min(base + k * T.pitch, T.top));
    if (reach >= T.top) best = Math.max(best, T.top);
  }
  return best > -Infinity ? best + RUIN.floor : NaN;
}

/** the step from `from` to `to` (world, the feet) pushed out of the ruins' walls and columns, `radius` round */
export function ruinMove(from: readonly number[], to: readonly number[], radius: number, height: number): [number, number] {
  if (!near(to[0], to[2])) return [to[0], to[2]];
  const y = from[1] - RUIN.floor;
  let [x, z] = toLocal(to[0], to[2]);
  for (let it = 0; it < 3; it++) {
    for (const s of PLAN.solids) {
      if (s.kind === 'box') {
        // (a block in the way: its top more than a step up and its bottom below your head; a wall's courses are
        // blocks stacked, so the one above the first step is what stops you)
        const top = s.c[1] + s.h[1], bottom = s.c[1] - s.h[1];
        if (top <= y + 0.62 || bottom >= y + height) continue;
        const [u, v] = boxLocal(s, x, z);
        const cu = Math.max(-s.h[0], Math.min(s.h[0], u)), cv = Math.max(-s.h[2], Math.min(s.h[2], v));
        let du = u - cu, dv = v - cv;
        const d = Math.hypot(du, dv);
        if (d >= radius) continue;
        if (d < 1e-6) {
          // (inside: out by the nearest face)
          const ex = s.h[0] - Math.abs(u), ez = s.h[2] - Math.abs(v);
          if (ex < ez) { du = Math.sign(u) || 1; dv = 0; } else { du = 0; dv = Math.sign(v) || 1; }
          const pu = ex < ez ? Math.sign(u) * (s.h[0] + radius) : u, pv = ex < ez ? v : Math.sign(v) * (s.h[2] + radius);
          [x, z] = fromBox(s, pu, pv);
          continue;
        }
        const k = (radius - d) / d;
        [x, z] = fromBox(s, u + du * k, v + dv * k);
      } else if (s.kind === 'cyl') {
        const top = s.c[1] + s.hh, bottom = s.c[1] - s.hh;
        if (top <= y + 0.62 || bottom >= y + height) continue;
        const dx = x - s.c[0], dz = z - s.c[2], d = Math.hypot(dx, dz), R = s.r + radius;
        if (d >= R || d < 1e-6) continue;
        x = s.c[0] + (dx / d) * R; z = s.c[2] + (dz / d) * R;
      } else {
        if (s.y1 <= y + 0.62 || s.y0 >= y + height) continue;
        const dx = x - s.x, dz = z - s.z, d = Math.hypot(dx, dz);
        if (d < 1e-6) continue;
        const a = Math.atan2(dz, dx);
        const da = Math.abs(Math.atan2(Math.sin(a - s.door), Math.cos(a - s.door)));
        // (through the door: its jambs as the edges)
        const doorR = d * Math.sin(Math.max(0, s.doorW - da));
        if (da < s.doorW && y + Math.min(height, 1.6) < s.doorH && doorR > radius) continue;
        if (d > s.r0 - radius && d < s.r1 + radius) {
          const mid = (s.r0 + s.r1) / 2;
          const R = d < mid ? s.r0 - radius : s.r1 + radius;
          x = s.x + (dx / d) * R; z = s.z + (dz / d) * R;
        }
      }
    }
  }
  return [x + RUIN.x, z + RUIN.z];
}

function fromBox(b: Box, u: number, v: number): [number, number] {
  const c = Math.cos(b.yaw), s = Math.sin(b.yaw);
  return [b.c[0] + u * c + v * s, b.c[2] - u * s + v * c];
}

/** how roofed over (local) x, z is: 1 under a roof or the dome, 0 open sky (the oculus open) */
export function ruinCover(lx: number, lz: number): number {
  for (const [x0, z0, x1, z1] of PLAN.roofs.rects) if (lx > x0 && lx < x1 && lz > z0 && lz < z1) return 1;
  for (const [x, z, r, oc] of PLAN.roofs.domes) { const d = Math.hypot(lx - x, lz - z); if (d < r && d > oc) return 1; }
  return 0;
}
