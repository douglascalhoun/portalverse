import { describe, expect, it } from 'vitest';
import type { PortalShapeField } from '../types';
import type { PortalExperimentSettings } from '../experimentSettings';
import { portalExperimentDefaults } from '../experimentSettings';
import { variants } from './index';

type Controls = Partial<PortalExperimentSettings>;
const radiusAt = (angle: number) => 2.9 + .24 * Math.sin(angle * 3) + .11 * Math.cos(angle * 5);
function update(field: PortalShapeField, seconds: number, controls: Controls = {}, phase = .4) {
  field.update({ seconds, phase, wobble: 1, radiusAt, controls });
}
function samples(field: PortalShapeField) {
  const values: number[] = [];
  for (let y = -4.8; y <= 4.8; y += .12) for (let x = -4.8; x <= 4.8; x += .12) {
    values.push(field.sample(x, y, Math.hypot(x, y) - radiusAt(Math.atan2(y, x))));
  }
  return values;
}
function mask(field: PortalShapeField) {
  const size = 113, open = new Uint8Array(size * size);
  let area = 0, edges = 0, components = 0;
  for (let i = 0; i < open.length; i++) {
    const x = (i % size) / 112 * 9.6 - 4.8, y = Math.floor(i / size) / 112 * 9.6 - 4.8;
    open[i] = Number(field.sample(x, y, Math.hypot(x, y) - 2.75) < 0);
    area += open[i];
    if (i % size && open[i] !== open[i - 1]) edges++;
    if (i >= size && open[i] !== open[i - size]) edges++;
  }
  for (let i = 0; i < open.length; i++) {
    if (!open[i]) continue;
    components++;
    const queue = [i]; open[i] = 0;
    for (let j = 0; j < queue.length; j++) {
      for (const n of [queue[j] - 1, queue[j] + 1, queue[j] - size, queue[j] + size]) {
        if (!open[n]) continue;
        open[n] = 0; queue.push(n);
      }
    }
  }
  return { area, edges, components };
}

describe.each(variants)('$id', definition => {
  it('retains every supplied base sample, the safe disk and a clear outer boundary at control extremes', () => {
    const f = definition.create();
    for (const scale of [.3, 3]) for (const amount of [0, .001, 1.5]) for (const coverage of [0, 1]) {
      for (const seconds of [0, 4.3, 22]) {
        update(f, seconds, { portalNoiseScale: scale, portalNoiseAmount: amount, portalNoiseCoverage: coverage, portalNoiseWarp: 1 });
        for (let i = 0; i < 180; i++) {
          const angle = i * Math.PI / 90;
          for (const r of [2.499, radiusAt(angle) - .0001]) {
            const base = r - radiusAt(angle);
            const value = f.sample(r * Math.cos(angle), r * Math.sin(angle), base);
            expect(value).toBeLessThanOrEqual(base);
            expect(value).toBeLessThan(0);
          }
          const r = 4.65;
          expect(f.sample(r * Math.cos(angle), r * Math.sin(angle), r - radiusAt(angle))).toBeGreaterThan(0);
        }
      }
    }
  });

  it('has no floor clip and restores exactly the supplied opening at zero amount', () => {
    const f = definition.create(); update(f, 7, { portalNoiseAmount: 0 });
    for (const [x, y, base] of [[0, -3.5, -.2], [1, -4, -.01], [3, 2, .4]]) {
      expect(f.sample(x, y, base)).toBe(base);
    }
    update(f, 7, { portalNoiseAmount: 1.5 });
    expect(f.sample(1, -4, -.01)).toBeLessThan(0);
  });

  it('freezes its current noise slice at speed zero and resumes without a time jump', () => {
    const f = definition.create(), reference = definition.create();
    update(f, 7); const before = samples(f);
    update(f, 7, { portalNoiseSpeed: 0 });
    update(f, 70, { portalNoiseSpeed: 0 });
    expect(samples(f)).toEqual(before);
    update(f, 70); expect(samples(f)).toEqual(before);
    update(f, 70.5); update(reference, 7.5);
    expect(samples(f)).toEqual(samples(reference));
  });

  it('honors global clock pauses, partial settings, instance isolation and deterministic seeds', () => {
    const a = definition.create(), b = definition.create();
    update(a, 3, { portalNoiseScale: 2 });
    update(b, 3, { ...portalExperimentDefaults, portalNoiseScale: 2 });
    expect(samples(a)).toEqual(samples(b));
    const before = samples(a);
    update(a, 3, { portalNoiseScale: 2 });
    update(b, 10);
    expect(samples(a)).toEqual(before);
    update(b, 3, { portalNoiseScale: 2 });
    expect(samples(a)).toEqual(samples(b));
  });

  it('changes topology and area over time instead of rotating a fixed cutout', () => {
    const f = definition.create(); const statistics = [];
    for (let seconds = 0; seconds <= 30; seconds += 1.5) {
      update(f, seconds, {}, 0); statistics.push(mask(f));
    }
    const areas = statistics.map(s => s.area), components = statistics.map(s => s.components);
    expect(Math.max(...areas) - Math.min(...areas)).toBeGreaterThan(400);
    expect(Math.max(...components)).toBeGreaterThan(1);
    expect(new Set(components).size).toBeGreaterThan(1);
  });

  it('makes coverage and amount monotonic and gives scale/warp distinct visible results', () => {
    const f = definition.create();
    for (const key of ['portalNoiseCoverage', 'portalNoiseAmount'] as const) {
      update(f, 8, { [key]: .2 }); const low = samples(f);
      update(f, 8, { [key]: 1 }); const high = samples(f);
      const lowOpen = low.map(v => v < 0), highOpen = high.map(v => v < 0);
      for (let i = 0; i < low.length; i++) if (lowOpen[i]) expect(highOpen[i]).toBe(true);
      expect(highOpen.filter(Boolean).length - lowOpen.filter(Boolean).length).toBeGreaterThan(30);
    }
    for (const key of ['portalNoiseScale', 'portalNoiseWarp'] as const) {
      update(f, 8, { [key]: .3 }); const low = samples(f);
      update(f, 8, { [key]: key === 'portalNoiseScale' ? 3 : 1 }); const high = samples(f);
      expect(low.filter((v, i) => (v < 0) !== (high[i] < 0)).length).toBeGreaterThan(20);
    }
  });

  it('uses the speed multiplier and evolves continuously at a normal frame interval', () => {
    const fast = definition.create(), normal = definition.create();
    update(fast, 2, { portalNoiseSpeed: 3 }); update(normal, 6);
    expect(samples(fast)).toEqual(samples(normal));
    const before = samples(fast);
    update(fast, 2 + 1 / 60, { portalNoiseSpeed: 3 });
    const after = samples(fast);
    expect(Math.max(...before.map((v, i) => Math.abs(after[i] - v)))).toBeLessThan(.12);
    expect(after).not.toEqual(before);
  });

  it('stays finite for invalid persisted controls', () => {
    const f = definition.create();
    update(f, 4, { portalNoiseAmount: NaN, portalNoiseScale: Infinity, portalNoiseWarp: -Infinity });
    expect(samples(f).every(Number.isFinite)).toBe(true);
  });
});
