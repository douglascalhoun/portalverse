import { describe, expect, it } from 'vitest';
import {
  absorptionDbPerM, cents, density, impedance, itd, midiHz, pipeHz, rt60, speedOfSound, stringCents, wavefront,
} from './physics';
import { HALL_ACOUSTICS } from './layout';

const air = (temperature: number, humidity = 50) => ({ temperature, humidity });

describe('the air', () => {
  it('carries sound at the textbook speeds', () => {
    expect(speedOfSound(air(0, 0))).toBeCloseTo(331.3, 0);
    expect(speedOfSound(air(20, 0))).toBeCloseTo(343.2, 0);
    // (humid air is a little faster: lighter water molecules)
    expect(speedOfSound(air(20, 100))).toBeGreaterThan(speedOfSound(air(20, 0)) + 0.5);
    expect(speedOfSound(air(40))).toBeGreaterThan(354);
  });

  it('thins as it warms, and the impedance falls with it', () => {
    expect(density(air(20, 0))).toBeCloseTo(1.204, 2);
    expect(density(air(-10))).toBeGreaterThan(density(air(40)));
    expect(impedance(air(20, 0))).toBeCloseTo(413, -1);
  });

  it('absorbs the treble as ISO 9613-1 says', () => {
    // ISO 9613-1 table, 20 °C, 50 % RH: ~4.7 dB/km at 1 kHz, ~9.9 at 2 kHz, ~29 at 4 kHz, ~105 at 8 kHz
    expect(absorptionDbPerM(1000, air(20)) * 1000).toBeGreaterThan(4);
    expect(absorptionDbPerM(1000, air(20)) * 1000).toBeLessThan(5.5);
    expect(absorptionDbPerM(4000, air(20)) * 1000).toBeGreaterThan(24);
    expect(absorptionDbPerM(4000, air(20)) * 1000).toBeLessThan(34);
    expect(absorptionDbPerM(8000, air(20)) * 1000).toBeGreaterThan(85);
    expect(absorptionDbPerM(8000, air(20)) * 1000).toBeLessThan(125);
    // dry air swallows the treble much faster than humid air at room temperature
    expect(absorptionDbPerM(4000, air(20, 10))).toBeGreaterThan(2 * absorptionDbPerM(4000, air(20, 70)));
  });

  it('sends pipes sharp and strings flat in the heat', () => {
    const b2 = midiHz(47);
    expect(pipeHz(b2, air(20))).toBeCloseTo(b2, 6);
    expect(cents(b2, pipeHz(b2, air(40)))).toBeGreaterThan(50);
    expect(cents(b2, pipeHz(b2, air(-10)))).toBeLessThan(-80);
    expect(stringCents(20)).toBeCloseTo(0, 6);
    expect(stringCents(40)).toBeLessThan(0);
    expect(stringCents(40)).toBeGreaterThan(-10);
  });

  it('bends wavefronts toward the slow side, as spheres', () => {
    const flat = wavefront(0.1, 343, 0);
    expect(flat.radius).toBeCloseTo(34.3, 6);
    expect(flat.lift).toBe(0);
    const warmAbove = wavefront(0.1, 343, 1);
    expect(warmAbove.lift).toBeGreaterThan(1.5);
    expect(warmAbove.radius).toBeGreaterThan(34.3);
    // (small gradients agree with the exact form's series)
    expect(wavefront(0.1, 343, 1e-6).lift).toBeCloseTo(343 * 0.1 * 1e-7 / 2, 9);
  });

  it('gives a big hall a shorter treble tail, more so in dry air', () => {
    const t = rt60(HALL_ACOUSTICS, air(20));
    expect(t[2]).toBeGreaterThan(1.2);
    expect(t[2]).toBeLessThan(4);
    expect(t[6]).toBeLessThan(t[2]);
    expect(rt60(HALL_ACOUSTICS, air(20, 15))[6]).toBeLessThan(rt60(HALL_ACOUSTICS, air(20, 70))[6]);
  });

  it('reaches the far ear later, by up to ~0.65 ms', () => {
    expect(itd(0, 343)).toBeCloseTo(0, 9);
    expect(itd(Math.PI / 2, 343) * 1e6).toBeGreaterThan(600);
    expect(itd(Math.PI / 2, 343) * 1e6).toBeLessThan(700);
    expect(itd(-Math.PI / 2, 343)).toBeCloseTo(-itd(Math.PI / 2, 343), 9);
    // (a slower, colder air widens it)
    expect(itd(1, speedOfSound(air(-10)))).toBeGreaterThan(itd(1, speedOfSound(air(40))));
  });
});
