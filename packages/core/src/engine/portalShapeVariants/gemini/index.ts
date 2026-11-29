import type { PortalShapeDefinition } from '../types';
import { createCurlEddiesField } from './curlEddies';
import { createTidalCoalescenceField } from './tidalCoalescence';

export const variants: PortalShapeDefinition[] = [
  {
    id: 'gemini-curl-eddies',
    label: 'Gemini · Curl eddies',
    description:
      'A sweeping crescent and unequal liquid droplets curl around the opening, stretch, merge and drift apart.',
    create: createCurlEddiesField,
  },
  {
    id: 'gemini-tidal-coalescence',
    label: 'Gemini · Tidal coalescence',
    description:
      'Broad ink-like waves sweep around the opening, forming curved channels and floating crescents that melt back together.',
    create: createTidalCoalescenceField,
  },
];
