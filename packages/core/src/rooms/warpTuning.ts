import { DEFAULT_GALAXY_SPEED, MAX_GALAXY_SPEED } from './warpMotion';

export const floorEffects = [
  { value: 0, label: 'Soft glass', description: 'A quiet, broad reveal with clear centres and polished edges.' },
  { value: 1, label: 'Silk veil', description: 'A softly drifting, organic field that reveals the floor around you.' },
  { value: 2, label: 'Luminous edges', description: 'Light flows smoothly along the honeycomb outlines; centres stay clearer.' },
] as const;
export interface WarpSettings {
  design: string;
  galaxySpeed: number;
  floorEffect: number;
  opacityDefault: number;
  opacityActive: number;
}
export const warpDefaults: WarpSettings = {
  design: 'original', galaxySpeed: DEFAULT_GALAXY_SPEED, floorEffect: 0, opacityDefault: 0.12, opacityActive: 0.65,
};
export function normalizeWarpSettings(input: Partial<WarpSettings>): WarpSettings {
  const bounded = (value: unknown, fallback: number, maximum: number) =>
    typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.min(maximum, value)) : fallback;
  return {
    design: typeof input.design === 'string' && /^[a-z0-9-]{1,80}$/.test(input.design) ? input.design : warpDefaults.design,
    galaxySpeed: bounded(input.galaxySpeed, warpDefaults.galaxySpeed, MAX_GALAXY_SPEED),
    floorEffect: floorEffects.some(effect => effect.value === input.floorEffect) ? input.floorEffect! : warpDefaults.floorEffect,
    opacityDefault: bounded(input.opacityDefault, warpDefaults.opacityDefault, 1),
    opacityActive: bounded(input.opacityActive, warpDefaults.opacityActive, 1),
  };
}
