import type { PortalShapeDefinition } from '../types';
import { WhirlpoolField, type WhirlpoolStyle } from './whirlpoolField';

/** One long trailing arm and a faint counter-arm opposite, the pattern of an
 * interacting pair in Toomre & Toomre (1972). The arm sheds its tail now and then. */
export const tidalTailStyle: WhirlpoolStyle = {
  spin: .045, shear: .5, bodyBlend: .16, armBlend: .14,
  shoulders: [
    { at: 0, height: .74, lead: 1.5, trail: .45, breathe: .09 },
    { at: Math.PI + .3, height: .32, lead: .9, trail: .4, breathe: .07 },
  ],
  arms: [
    { shoulder: 0, span: 2.2, thickness: .32, rest: .9 },
    { shoulder: 1, span: 1.2, thickness: .2, rest: .7 },
  ],
  peel: { period: 28, duty: .85, gap: .5, lag: .4, weights: [1, 0], salt: 5, lift: [.06, .3], zip: [.38, .56] },
  shed: { arm: 0, from: .58, thickness: .3, lag: .45 },
};

export const tidalTail: PortalShapeDefinition = {
  id: 'claude-tidal-tail',
  label: 'Claude · Tidal tail',
  description: 'Round opening with one long trailing arm and a faint counter-arm. Now and then the arm peels away and zips back on without its tail: the tail drifts on as its own crescent window, then zips back onto the rim head-first.',
  create: () => new WhirlpoolField(tidalTailStyle),
};
