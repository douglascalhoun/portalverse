import { describe, expect, it } from 'vitest';
import { BendField, CELL } from '@ericrius1/loom/sand/bend';
import { ShapeShare, applyShared } from './share';

describe('shared sandbending', () => {
  it('batches what you bend, rounded, a growing pillar sent once with its latest height', () => {
    const sent: unknown[] = [];
    const s = new ShapeShare((d) => { sent.push(d); return true; });
    s.push([0, 1.234567, 2, 1, 0, 1]);
    s.push([0, 1.234567, 2, 1, 0, 2.5]);
    s.push([3, 5, 5, 1.6, 1.5, 0.016]);
    s.update(0.1);
    expect(sent).toHaveLength(0);
    s.update(0.1);
    expect(sent).toEqual([{ v: 1, ops: [[0, 1.23, 2, 1, 0, 2.5], [3, 5, 5, 1.6, 1.5, 0.02]] }]);
  });

  it('raises the same pillar in another player\'s sand, once however often it arrives', () => {
    const theirs = new BendField(() => 0);
    const msg = { v: 1, ops: [[0, 0, 0, 1, 0, 5]] };
    applyShared(msg, 101, 0.2, theirs, null, []);
    expect(theirs.heightAt(0, 0)).toBeCloseTo(5, 1);
    const v = theirs.volume();
    applyShared({ v: 1, ops: [[3, 3, 3, 1.5, 1.5, 0.1]] }, 102, 0.2, theirs, null, []);
    applyShared({ v: 1, ops: [[3, 3, 3, 1.5, 1.5, 0.1]] }, 102, 0.2, theirs, null, []);
    // (the dune heaped once: its sand from round it, so the total's unchanged; the heap there)
    expect(theirs.heightAt(3, 3)).toBeGreaterThan(0.05);
    expect(theirs.volume()).toBeCloseTo(v, 2);
  });

  it('brings an old form back crumbling, and ignores what isn\'t an operation', () => {
    const f = new BendField(() => 0);
    applyShared({ v: 1, ops: [[0, 20, 0, 1, 0, 6]] }, 201, 400, f, null, []);
    for (let t = 0; t < 20; t += 0.05) f.step(0.05, 0, [0, 1], 1e9);
    expect(f.heightAt(20, 0)).toBeLessThan(4);
    const g = new BendField(() => 0);
    applyShared({ v: 1, ops: [[0, 'x', 0, 1, 0, 6], [42, 1, 2], [0, 1e9, 0, 1, 0, 6]] }, 202, 0, g, null, []);
    applyShared({ v: 2, ops: [[0, 0, 0, 1, 0, 6]] }, 203, 0, g, null, []);
    expect(g.size).toBe(0);
    expect(CELL).toBe(0.25);
  });
});
