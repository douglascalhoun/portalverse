import type { PortalShapeDefinition } from '../types';
import { WhirlpoolField, type WhirlpoolStyle } from './whirlpoolField';

const SECOND = Math.PI + .55; // minor shoulder, deliberately not opposite (no bar or pinwheel)

export const galaxyWhirlpoolStyle: WhirlpoolStyle = {
  spin: .05, shear: .55, bodyBlend: .16, armBlend: .14,
  shoulders: [
    { at: 0, height: .8, lead: 1.35, trail: .42, breathe: .11 },
    { at: SECOND, height: .42, lead: 1.1, trail: .38, breathe: .083 },
  ],
  arms: [
    { shoulder: 0, span: 1.85, thickness: .34, rest: .9 },
    { shoulder: 1, span: 1.45, thickness: .27, rest: .75 },
  ],
  peel: { period: 22, duty: .8, gap: .5, lag: .45, weights: [.66, .34], salt: 11, lift: [.1, .42], zip: [.6, .84] },
};

export const galaxyWhirlpool: PortalShapeDefinition = {
  id: 'claude-galaxy-whirlpool',
  label: 'Claude · Galaxy whirlpool',
  description: 'Broad round opening turning slowly, with one major and one minor trailing shoulder whose tapered arms hug the rim. Now and then an arm peels off tail-first, drifts behind like a tidal tail, then zips back on.',
  create: () => new WhirlpoolField(galaxyWhirlpoolStyle),
};
