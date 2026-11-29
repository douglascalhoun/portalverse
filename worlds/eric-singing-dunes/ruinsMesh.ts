/**
 * The ruins' mesh, from the plan (ruins.ts): every stone a block of its own — a box, or a wedge where it's part of a
 * curve (an arch's voussoirs, the rotunda's and the tower's courses, the dome's, the vault's) — a few mm apart so the
 * joints show, each with its own seed for its shade and wear. A vertex is 12 floats (shaders/ruins.wgsl RuinVertex):
 * its world position, its face's normal, where on its face it is (m) and the face's size (the shader wears the edges),
 * the material, the block's seed. Built in stages with a breath between, once a session.
 */
import { PLAN, MAT, RUIN, type Box, type V3 } from './ruins';
import { pcg, unit } from '@ericrius1/loom/sand/noise';

export const RUIN_FLOATS = 12;

class Builder {
  v: number[] = [];
  i: number[] = [];
  private n = 0;

  /** a hexahedron from its 8 corners (bottom 0-3, top 4-7, each counter-clockwise seen from above) */
  hex(c: V3[], mat: number, seed: number, bottom = true) {
    // faces as corner indices, outward
    const faces = [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7], [3, 2, 1, 0]];
    const mid: V3 = [0, 0, 0];
    for (const p of c) { mid[0] += p[0] / 8; mid[1] += p[1] / 8; mid[2] += p[2] / 8; }
    for (let f = 0; f < 6; f++) {
      // (the bottom face: the one lowest in y, whichever it is, left out for a block standing on the ground)
      if (f === 5 && !bottom) continue;
      let [a, b, cc, d] = faces[f].map((k) => c[k]);
      let nn = cross(sub(b, a), sub(d, a));
      // (turned outward, whatever order the corners came in)
      const fm: V3 = [(a[0] + b[0] + cc[0] + d[0]) / 4, (a[1] + b[1] + cc[1] + d[1]) / 4, (a[2] + b[2] + cc[2] + d[2]) / 4];
      if (nn[0] * (fm[0] - mid[0]) + nn[1] * (fm[1] - mid[1]) + nn[2] * (fm[2] - mid[2]) < 0) { [b, d] = [d, b]; nn = [-nn[0], -nn[1], -nn[2]]; }
      const e1 = sub(b, a), e2 = sub(d, a);
      const l = Math.hypot(...nn);
      // (a face that's only a line: a wedge's inner side at its centre)
      if (l < 1e-6) continue;
      nn = [nn[0] / l, nn[1] / l, nn[2] / l];
      const w = Math.hypot(...e1), h = Math.hypot(...e2);
      const base = this.n;
      for (const [p, u, vv] of [[a, 0, 0], [b, w, 0], [cc, w, h], [d, 0, h]] as [V3, number, number][]) {
        this.v.push(p[0], p[1], p[2], nn[0], nn[1], nn[2], u, vv, w, h, mat, seed);
        this.n++;
      }
      this.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
  }
}

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const rnd = (k: number, i: number) => unit(pcg((i * 2654435761 + k * 40503) >>> 0));
/** local plan coordinates to the world's */
const W = (x: number, y: number, z: number): V3 => [x + RUIN.x, y + RUIN.floor, z + RUIN.z];

/** a box solid's corners (its yaw, and its roll for an arch's stones) */
function boxCorners(b: Box, roll = b.roll ?? 0): V3[] {
  const cy = Math.cos(b.yaw), sy = Math.sin(b.yaw), cr = Math.cos(roll), sr = Math.sin(roll);
  const cp = Math.cos(b.pitch ?? 0), sp = Math.sin(b.pitch ?? 0);
  const out: V3[] = [];
  for (const yy of [-1, 1]) for (const [xx, zz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    // (counter-clockwise from above in its own frame: x then z)
    const lx = xx * b.h[0], ly0 = yy * b.h[1], lz0 = zz * b.h[2];
    const ly = ly0 * cp - lz0 * sp, lz = ly0 * sp + lz0 * cp;
    const x1 = lx * cr - ly * sr, y1 = lx * sr + ly * cr;
    out.push(W(b.c[0] + x1 * cy + lz * sy, b.c[1] + y1, b.c[2] - x1 * sy + lz * cy));
  }
  // (from below the corners run x then z, which is clockwise seen from above with z south: swap to keep faces outward)
  return [out[0], out[3], out[2], out[1], out[4], out[7], out[6], out[5]];
}

/** a wedge between radii r0, r1 and angles a0, a1 round (x, z), from y0 to y1 (a curved wall's block) */
function ringBlock(x: number, z: number, r0: number, r1: number, a0: number, a1: number, y0: number, y1: number): V3[] {
  const P = (r: number, a: number, y: number) => W(x + Math.cos(a) * r, y, z + Math.sin(a) * r);
  return [P(r1, a0, y0), P(r1, a1, y0), P(r0, a1, y0), P(r0, a0, y0), P(r1, a0, y1), P(r1, a1, y1), P(r0, a1, y1), P(r0, a0, y1)];
}

/** a voussoir of an arch: the annulus r0..r1 between angles a0, a1 in the plane z = zc (spanning zc ± t), springing at
 *  (xc, yc); axis along z (`alongX` turns it to run along x: a vault's ring across the hall) */
function archBlock(xc: number, yc: number, zc: number, r0: number, r1: number, a0: number, a1: number, t: number): V3[] {
  const P = (r: number, a: number, dz: number) => W(xc - Math.cos(a) * r, yc + Math.sin(a) * r, zc + dz);
  return [P(r1, a0, -t), P(r1, a1, -t), P(r0, a1, -t), P(r0, a0, -t), P(r1, a0, t), P(r1, a1, t), P(r0, a1, t), P(r0, a0, t)].map((p) => p) as V3[];
}

/**
 * A stone worn by the wind: each top corner pulled in toward the stone's middle and down a little, by its own amount
 * (a few cm, now and then a chipped corner of ten), so no two stones' silhouettes match and the courses' tops read
 * rounded and broken rather than sawn.
 */
function erode(c: V3[], seed: number, k: number): V3[] {
  const mid: V3 = [0, 0, 0];
  for (let i = 4; i < 8; i++) { mid[0] += c[i][0] / 4; mid[1] += c[i][1] / 4; mid[2] += c[i][2] / 4; }
  return c.map((p, i) => {
    if (i < 4) return p;
    const r = rnd(seed * 13 + i, 7), chip = rnd(seed * 17 + i, 11) < 0.12 ? 0.1 : 0;
    const a = Math.min(0.3, (0.025 + 0.05 * r + chip) * k / Math.max(0.2, Math.hypot(p[0] - mid[0], p[2] - mid[2])));
    return [p[0] + (mid[0] - p[0]) * a, p[1] - (0.015 + 0.04 * r + chip * 0.8) * k, p[2] + (mid[2] - p[2]) * a] as V3;
  });
}

export interface RuinMesh { vertices: Float32Array; indices: Uint32Array; count: number }

/** the ruins' mesh; `breathe` between stages */
export async function buildRuins(breathe: () => Promise<void>): Promise<RuinMesh> {
  const B = new Builder();
  let seed = 0;
  // ---- every solid in the plan: the walls' blocks, the gate, the beams and slabs, the rubble (the voussoirs rolled)
  for (const s of PLAN.solids) {
    seed++;
    if (s.kind === 'box') {
      const ground = s.c[1] - s.h[1] < 0.05;
      B.hex(erode(boxCorners(s), seed, s.mat === MAT.wall || s.mat === MAT.carved ? 1 : 0.4), s.mat, seed, !ground || !!s.roll || !!s.pitch);
    } else if (s.kind === 'cyl') {
      // a column: drums of 16 sides, 0.9 m tall, each a little off true
      const n = 16, drums = Math.max(1, Math.round((s.hh * 2) / 0.9));
      for (let k = 0; k < drums; k++) {
        const y0 = s.c[1] - s.hh + (k * s.hh * 2) / drums, y1 = s.c[1] - s.hh + ((k + 1) * s.hh * 2) / drums - 0.01;
        const twist = rnd(seed, k) * 0.4;
        for (let i = 0; i < n; i++) {
          const a0 = twist + (i / n) * Math.PI * 2, a1 = twist + ((i + 1) / n) * Math.PI * 2;
          B.hex(ringBlock(s.c[0], s.c[2], 0, s.r, a0, a1, y0, y1), s.mat, seed * 7 + k, false);
        }
      }
    }
    if (seed % 200 === 0) await breathe();
  }
  // ---- the gate's arch: eleven wedge voussoirs springing at 5.5 m, a keystone among them
  for (let i = 0; i < 11; i++) {
    const a0 = (i / 11) * Math.PI + 0.004, a1 = ((i + 1) / 11) * Math.PI - 0.004;
    B.hex(archBlock(0, 5.5, RUIN.halfZ, 1.6, i === 5 ? 2.55 : 2.35, a0, a1, 1.2), MAT.carved, 80000 + i);
  }
  // ---- the rotunda: courses of curved blocks, its door and clerestory windows left open; its dome; its dais
  const rot = PLAN.solids.find((s) => s.kind === 'ring' && s.r0 > 6)!;
  if (rot.kind === 'ring') {
    const n = 40, courses = Math.round(rot.y1 / 0.55);
    for (let k = 0; k < courses; k++) {
      const y0 = k * 0.55, y1 = y0 + 0.54, off = (k & 1) * 0.5;
      for (let i = 0; i < n; i++) {
        const a0 = ((i + off) / n) * Math.PI * 2, a1 = ((i + off + 1) / n) * Math.PI * 2 - 0.004, am = (a0 + a1) / 2;
        const dDoor = Math.abs(Math.atan2(Math.sin(am - rot.door), Math.cos(am - rot.door)));
        if (dDoor < rot.doorW && y0 < rot.doorH) continue;
        // (eight clerestory windows, 6.6 to 8.8 m)
        const w = (((am / (Math.PI * 2)) * 8) % 1 + 1) % 1;
        if (y0 > 6.5 && y1 < 8.9 && Math.abs(w - 0.5) < 0.12) continue;
        B.hex(ringBlock(rot.x, rot.z, rot.r0, rot.r1, a0, a1, y0, y1), MAT.wall, 9000 + k * n + i, k > 0);
      }
      if (k % 4 === 0) await breathe();
    }
    // the dome: courses of wedge blocks up to its oculus, a few fallen
    const R0 = rot.r0, R1 = rot.r1, cy = rot.y1;
    const rings = 11;
    for (let j = 0; j < rings; j++) {
      const p0 = (j / rings) * (Math.PI / 2) * 0.92, p1 = ((j + 1) / rings) * (Math.PI / 2) * 0.92;
      if (Math.cos(p1) * R0 < 1.1) break;
      const nn = Math.max(8, Math.round(40 * Math.cos(p0)));
      for (let i = 0; i < nn; i++) {
        if (j > 6 && rnd(55, j * 100 + i) < 0.08) continue;
        const a0 = (i / nn) * Math.PI * 2, a1 = ((i + 1) / nn) * Math.PI * 2 - 0.004;
        const P = (r: number, p: number, a: number): V3 => W(rot.x + Math.cos(a) * Math.cos(p) * r, cy + Math.sin(p) * r, rot.z + Math.sin(a) * Math.cos(p) * r);
        B.hex([P(R1, p0, a0), P(R1, p0, a1), P(R0, p0, a1), P(R0, p0, a0), P(R1, p1, a0), P(R1, p1, a1), P(R0, p1, a1), P(R0, p1, a0)], MAT.dome, 20000 + j * 100 + i);
      }
    }
    const D = PLAN.dais;
    for (let i = 0; i < 24; i++) B.hex(ringBlock(D.x, D.z, 0, D.r, (i / 24) * Math.PI * 2, ((i + 1) / 24) * Math.PI * 2, -0.2, D.h), MAT.carved, 30000 + i, false);
  }
  await breathe();
  // ---- the tower: courses of curved blocks, its door, slit windows up the stair; the stair; the parapet
  const T = PLAN.tower;
  {
    const n = 22, courses = Math.round(23.6 / 0.55);
    for (let k = 0; k < courses; k++) {
      const y0 = k * 0.55, y1 = y0 + 0.54, off = (k & 1) * 0.5;
      for (let i = 0; i < n; i++) {
        const a0 = T.door + ((i + off) / n) * Math.PI * 2, a1 = T.door + ((i + off + 1) / n) * Math.PI * 2 - 0.006, am = (a0 + a1) / 2;
        const dDoor = Math.abs(Math.atan2(Math.sin(am - T.door), Math.cos(am - T.door)));
        if (dDoor < 0.5 && y0 < 2.6) continue;
        // (a slit every half turn of the stair, beside it)
        const turn = (((am - T.door) / (Math.PI * 2)) % 1 + 1) % 1;
        const stairY = T.y0 + turn * T.pitch;
        const slit = [0, 1, 2, 3, 4, 5, 6].some((m) => Math.abs(y0 - (stairY + m * T.pitch + 1.1)) < 0.6) && (i % 11 === 3 || i % 11 === 8);
        if (slit && y0 < T.top - 0.5) continue;
        // (the parapet's crenels)
        if (y0 > T.top + 0.7 && i % 2 === 0) continue;
        B.hex(ringBlock(T.x, T.z, T.inner, T.outer, a0, a1, y0, y1), MAT.wall, 40000 + k * n + i, k > 0);
      }
      if (k % 6 === 0) await breathe();
    }
    // the stair: wedges between the post and the wall, 16 a turn, each 20 cm above the last
    const per = 16, steps = Math.ceil(((T.top - T.y0) / T.pitch) * per);
    for (let s = 0; s < steps; s++) {
      const a0 = T.door + (s / per) * Math.PI * 2, a1 = a0 + (Math.PI * 2) / per;
      const top = Math.min(T.top, T.y0 + ((s + 1) / per) * T.pitch);
      B.hex(ringBlock(T.x, T.z, T.post, T.inner, a0, a1, top - 0.32, top), MAT.step, 50000 + s);
    }
    // the roof's floor at the top, open over the stair's last third of a turn
    const end = (((steps / per) % 1) + 1) % 1;
    for (let i = 0; i < 16; i++) {
      const t = i / 16;
      if ((((end - t) % 1) + 1) % 1 < 0.36) continue;
      B.hex(ringBlock(T.x, T.z, 0, T.inner, T.door + t * Math.PI * 2, T.door + (t + 1 / 16) * Math.PI * 2, T.top - 0.3, T.top), MAT.floor, 51000 + i);
    }
  }
  await breathe();
  // ---- the west hall's vault: rings of voussoirs along the hall, some bays fallen in
  {
    const xc = -14.15, r0 = 2.85, r1 = 3.4, yc = 5.2;
    for (let k = 0; k < 40; k++) {
      const z = -4.1 + k * 0.555;
      if (z > 18.2) break;
      const bay = Math.floor((z + 4) / 4.4);
      if (bay === 2 || (bay === 4 && rnd(61, k) < 0.6)) continue;
      const n = 12;
      for (let i = 0; i < n; i++) {
        const a0 = (i / n) * Math.PI, a1 = ((i + 1) / n) * Math.PI - 0.006;
        B.hex(archBlock(xc, yc, z, r0, r1, a0, a1, 0.27), MAT.wall, 60000 + k * n + i);
      }
    }
    // the arcade's arches between its piers
    const piers = [-4, 0.4, 4.8, 9.2, 13.6, 18];
    for (let p = 0; p < piers.length - 1; p++) {
      const zc = (piers[p] + piers[p + 1]) / 2, span = (piers[p + 1] - piers[p]) / 2 - 0.55;
      for (let i = 0; i < 9; i++) {
        const a0 = (i / 9) * Math.PI, a1 = ((i + 1) / 9) * Math.PI - 0.006;
        // (the arch in the plane x = -11.4, across z)
        const P = (r: number, a: number, dx: number): V3 => W(-11.4 + dx, 3.4 + Math.sin(a) * r, zc - Math.cos(a) * r);
        B.hex([P(span + 0.5, a0, -0.5), P(span + 0.5, a1, -0.5), P(span, a1, -0.5), P(span, a0, -0.5), P(span + 0.5, a0, 0.5), P(span + 0.5, a1, 0.5), P(span, a1, 0.5), P(span, a0, 0.5)], MAT.carved, 70000 + p * 10 + i);
      }
    }
  }
  return { vertices: new Float32Array(B.v), indices: new Uint32Array(B.i), count: B.i.length };
}
