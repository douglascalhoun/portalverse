import { expect, it } from 'vitest';
import { variants } from './index';
import { portalExperimentDefaults as defaults } from '../experimentSettings';

it('changes shape even after removing its rigid rotation', () => {
  const field = variants[0].create();
  function samples(t: number, evolution: number) {
    field.update({ seconds: t, phase: .4, wobble: 0, radiusAt: () => 2.77, controls: {
      ...defaults, portalFlowEvolution: evolution, portalFlowBreakup: .9,
    } });
    return Array.from({ length: 1600 }, (_, i) => {
      const radius = 2.8 + (i % 19) * .08, angle = i * 2.39996 + t * .045;
      return field.sample(Math.cos(angle) * radius, Math.sin(angle) * radius, radius - 2.77);
    });
  }
  const still0 = samples(0, 0), still8 = samples(8, 0);
  expect(Math.max(...still0.map((value, i) => Math.abs(value - still8[i])))).toBeLessThan(1e-9);
  const flow0 = samples(0, 1), flow8 = samples(8, 1);
  const flips = flow0.filter((value, i) => (value < 0) !== (flow8[i] < 0)).length;
  expect(flips).toBeGreaterThan(90);
});

it('retains its doorway, stays bounded, and reproduces arbitrary poses at all control extremes', () => {
  const field = variants[0].create();
  for (const pitch of [8, 22, 50]) for (const arms of [2, 6]) for (const width of [0, 1]) {
    for (const time of [0, 11.2, 46.7]) {
      const controls = { ...defaults, portalFlowPitch: pitch, portalFlowArms: arms,
        portalFlowWidth: width, portalFlowEvolution: 1, portalFlowBreakup: 1, portalFlowReach: 1 };
      field.update({ seconds: time, phase: 1.3, wobble: 1, radiusAt: () => 2.77, controls });
      for (let i = 0; i < 80; i++) {
        const a = i * Math.PI / 40;
        expect(field.sample(2.5 * Math.cos(a), 2.5 * Math.sin(a), -.27)).toBeLessThan(0);
        expect(field.sample(4.64 * Math.cos(a), 4.64 * Math.sin(a), 1.87)).toBeGreaterThan(0);
      }
      const first = field.sample(3.4, .2, Math.hypot(3.4, .2) - 2.77);
      field.update({ seconds: time + 7, phase: 1.3, wobble: 1, radiusAt: () => 2.77, controls });
      field.update({ seconds: time, phase: 1.3, wobble: 1, radiusAt: () => 2.77, controls });
      expect(field.sample(3.4, .2, Math.hypot(3.4, .2) - 2.77)).toBe(first);
    }
  }
});
