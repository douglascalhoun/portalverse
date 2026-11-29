import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PLAN, RUIN, ruinMove, ruinStand, ruinPad } from './ruins';
import { buildRuins, RUIN_FLOATS } from './ruinsMesh';
import { duneHeight } from './dunes';

const W = (x: number, z: number) => [x + RUIN.x, z + RUIN.z] as const;
const ground = (lx: number, lz: number) => duneHeight(lx + RUIN.x, lz + RUIN.z);
/** where you'd stand at (local) x, z coming from height y: the ground or what the ruins give */
const stand = (lx: number, lz: number, y: number) => {
  const [x, z] = W(lx, lz);
  const s = ruinStand(x, z, y);
  return Number.isNaN(s) ? ground(lx, lz) : Math.max(ground(lx, lz), s);
};
/** a walk from a to b (local), as the engine steps it: the collider's say, then the ground under the feet */
function walk(a: [number, number], b: [number, number], steps = 200) {
  let [x, z] = W(a[0], a[1]);
  let y = stand(a[0], a[1], ground(a[0], a[1]));
  // (each step from where the last one left you, toward b, as the engine moves a walker: never more than 7 cm)
  const [bx, bz] = W(b[0], b[1]);
  for (let i = 1; i <= steps * 2; i++) {
    const dx = bx - x, dz = bz - z, d = Math.hypot(dx, dz);
    if (d < 0.01) break;
    const k = Math.min(1, 0.07 / d);
    const to = [x + dx * k, y, z + dz * k];
    const [nx, nz] = ruinMove([x, y, z], to, 0.35, 1.7);
    x = nx; z = nz;
    y = stand(x - RUIN.x, z - RUIN.z, y);
  }
  return { x: x - RUIN.x, z: z - RUIN.z, y };
}

describe('the ruins', () => {
  it('keep the WGSL twin of their pad in step', () => {
    const wgsl = readFileSync(fileURLToPath(new URL('./shaders/dunes.wgsl', import.meta.url)), 'utf8');
    expect(wgsl).toContain(`const RUIN_C = vec2f(${RUIN.x.toFixed(1)}, ${RUIN.z.toFixed(1)});`);
    expect(wgsl).toContain(`const RUIN_FLOOR = ${RUIN.floor};`);
    expect(wgsl).toContain(`const RUIN_HALF = vec2f(${RUIN.halfX.toFixed(1)}, ${RUIN.halfZ.toFixed(1)});`);
  });

  it('stand on a level floor, sand banked against them outside', () => {
    expect(ground(0, 0)).toBeCloseTo(RUIN.floor, 1);
    expect(ground(4, 6)).toBeCloseTo(RUIN.floor, 1);
    expect(ruinPad(RUIN.x, RUIN.z + RUIN.halfZ + 2)[1]).toBeGreaterThan(1);
  });

  it('let you in through the gate, and not through a wall', () => {
    // (from outside the gate, straight in)
    const inGate = walk([0, 30], [0, 10]);
    expect(inGate.z).toBeCloseTo(10, 0);
    // (into the east wall where it stands high: stopped short)
    const atWall = walk([10, 14], [24, 14]);
    expect(atWall.x).toBeLessThan(RUIN.halfX - 0.3);
    // (into the rotunda through its door, onto the dais)
    const inside = walk([0, 0], [0, -13.6]);
    expect(inside.z).toBeLessThan(-12);
    expect(inside.y).toBeCloseTo(RUIN.floor + PLAN.dais.h, 1);
  });

  it('let you climb the tower: round and round its stair to the roof', () => {
    const T = PLAN.tower;
    let y = ground(T.x - 2, T.z);
    // (round the stair a little at a time, at its middle radius, from the door: no step higher than a step)
    const r = (T.post + T.inner) / 2;
    let a = T.door;
    let worst = 0;
    for (let i = 0; i < 6000 && y < RUIN.floor + T.top - 0.01; i++) {
      a += 0.012;
      const lx = T.x + Math.cos(a) * r, lz = T.z + Math.sin(a) * r;
      const ny = stand(lx, lz, y);
      worst = Math.max(worst, ny - y);
      y = ny;
    }
    expect(y).toBeCloseTo(RUIN.floor + T.top, 1);
    expect(worst).toBeLessThan(0.63);
  });

  it('are built as a mesh of blocks', async () => {
    const m = await buildRuins(async () => {});
    expect(m.count).toBeGreaterThan(10000);
    expect(m.indices.length % 3).toBe(0);
    const n = m.vertices.length / RUIN_FLOATS;
    for (let i = 0; i < n; i += 97) {
      const o = i * RUIN_FLOATS;
      expect(Math.hypot(m.vertices[o + 3], m.vertices[o + 4], m.vertices[o + 5])).toBeCloseTo(1, 3);
      expect(Math.abs(m.vertices[o] - RUIN.x)).toBeLessThan(40);
      expect(m.vertices[o + 1]).toBeGreaterThan(RUIN.floor - 1);
    }
  });
});
