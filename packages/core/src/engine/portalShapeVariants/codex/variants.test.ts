import { describe, expect, it } from 'vitest';
import { organicPortalRadius } from '../../OrganicPortal';
import type { PortalShapeField } from '../types';
import { variants } from './index';

function pose(field: PortalShapeField, seconds: number, phase = 0, wobble = 1) {
  const radiusAt = (angle: number) => organicPortalRadius(angle, seconds, phase, wobble);
  field.update({ seconds, phase, wobble, radiusAt });
  return (x: number, y: number) =>
    field.sample(x, y, Math.hypot(x, y) - radiusAt(Math.atan2(y, x)));
}

// Count separate open windows on the mesher's lattice. An enclosed slit in
// the folded membrane still belongs to a single connected window.
function windowCount(sample: (x: number, y: number) => number) {
  const size = 113;
  const open = new Uint8Array(size * size);
  for (let i = 0; i < open.length; i++) {
    open[i] = Number(sample(i % size * 9.6 / 112 - 4.8, Math.floor(i / size) * 9.6 / 112 - 4.8) < 0);
  }
  let windows = 0;
  for (let i = 0; i < open.length; i++) {
    if (!open[i]) continue;
    windows++;
    open[i] = 0;
    const queue = [i];
    for (let j = 0; j < queue.length; j++) {
      // The envelope test ensures the outside row and column stay empty.
      for (const neighbour of [queue[j] - 1, queue[j] + 1, queue[j] - size, queue[j] + size]) {
        if (!open[neighbour]) continue;
        open[neighbour] = 0;
        queue.push(neighbour);
      }
    }
  }
  return windows;
}

describe.each(variants)('$label', variant => {
  it('separates into two windows, rejoins, and reproduces an earlier pose', () => {
    const field = variant.create();
    const windowsAt = (t: number) => windowCount(pose(field, t));
    const sampleRing = () => {
      const sample = pose(field, 5);
      return Array.from({ length: 64 }, (_, i) =>
        sample(3.25 * Math.cos(i * Math.PI / 32), 3.25 * Math.sin(i * Math.PI / 32)));
    };
    const before = sampleRing();
    expect([windowsAt(0), windowsAt(5), windowsAt(16)]).toEqual([1, 2, 1]);
    expect(sampleRing()).toEqual(before);
  });

  it('preserves the base aperture and core and clears the sampling boundary', () => {
    const field = variant.create();
    let outside = Infinity, inside = -Infinity;
    for (const wobble of [0, 1, 2.5]) {
      for (let i = 0; i < 45; i++) {
        const seconds = i * 2.7, phase = i * 2.39996;
        const sample = pose(field, seconds, phase, wobble);
        for (let j = 0; j < 100; j++) {
          const a = j * Math.PI / 50;
          const r = Math.max(2.5, organicPortalRadius(a, seconds, phase, wobble) - .001);
          inside = Math.max(inside, sample(r * Math.cos(a), r * Math.sin(a)));
          outside = Math.min(outside, sample(4.65 * Math.cos(a), 4.65 * Math.sin(a)));
        }
      }
    }
    expect(inside).toBeLessThan(0);
    expect(outside).toBeGreaterThan(0);
  });
});
