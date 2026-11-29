import { describe, expect, it } from 'vitest';
import { BendField, CELL, holdStep } from '@ericrius1/loom/sand/bend';
import { TAN_REPOSE } from './dunes';

// (on flat ground, so what moves is only the players' sand)
const flat = () => new BendField(() => 0);

const settle = (f: BendField, seconds: number, blow = 0) => {
  let slid = 0;
  for (let t = 0; t < seconds; t += 0.05) slid += f.step(0.05, blow, [0, 1], 1e9).mass;
  return slid;
};

describe('the bend field', () => {
  it('raises a pillar from its own moat: no sand made', () => {
    const f = flat();
    f.pillar(0, 0, 1, 0, 5);
    expect(f.heightAt(0, 0)).toBeCloseTo(5, 1);
    expect(Math.abs(f.volume())).toBeLessThan(0.05);
    // the moat round it is below the ground
    expect(f.heightAt(2.2, 0)).toBeLessThan(0);
  });

  it('stands while packed, then slumps toward the angle of repose as the packing wears off', () => {
    const f = flat();
    f.pillar(0, 0, 1, 0, 5);
    const v0 = f.volume();
    settle(f, 2);
    // two seconds on: still a pillar
    expect(f.heightAt(0, 0)).toBeGreaterThan(4.5);
    f.release(0, 0, 10);
    const slid = settle(f, 30);
    expect(slid).toBeGreaterThan(0);
    // a cone now, much lower, its flanks no steeper than loose sand holds (with the sim's discrete slack)
    const top = f.heightAt(0, 0);
    expect(top).toBeLessThan(4);
    let steepest = 0;
    for (let x = 0; x < 6; x += CELL) steepest = Math.max(steepest, (f.heightAt(x, 0) - f.heightAt(x + CELL, 0)) / CELL);
    expect(steepest).toBeLessThan(TAN_REPOSE * 1.6);
    // and none of it lost
    expect(f.volume()).toBeCloseTo(v0, 2);
  });

  it('lets loose sand hold no steeper than repose, packed sand near vertical', () => {
    expect(holdStep(0) / CELL).toBeCloseTo(TAN_REPOSE, 5);
    expect(holdStep(1) / CELL).toBeGreaterThan(10);
  });

  it('heaps a dune that slumps into a cone, and digs a crater whose sand rims it', () => {
    const f = flat();
    for (let i = 0; i < 40; i++) f.mound(0, 0, 1.5, 1.5, 0.05);
    settle(f, 10);
    expect(f.heightAt(0, 0)).toBeGreaterThan(0.3);
    const g = flat();
    g.dig(0, 0, 1.5, 1.6, 1);
    expect(g.heightAt(0, 0)).toBeLessThan(-0.5);
    expect(g.heightAt(1.9, 0)).toBeGreaterThan(0);
    expect(Math.abs(g.volume())).toBeLessThan(0.05);
  });

  it('builds stairs in 30 cm steps', () => {
    const f = flat();
    f.stairs(0, 0, 0, -6, 1.6, 0, 3);
    // (a 3 m rise over 6 m: 60 cm treads; the middles of two in a row)
    const h1 = f.heightAt(0, -0.9), h2 = f.heightAt(0, -1.5);
    expect(h2).toBeGreaterThan(h1);
    expect(Math.abs(h2 - h1 - 0.3)).toBeLessThan(0.12);
  });
});
