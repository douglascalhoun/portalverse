import { organicPortalDefaults, portalVariations, type OrganicPortalSettings } from '../engine/organicPortalTuning';
import { DEFAULT_GALAXY_SPEED, MAX_GALAXY_SPEED } from './warpMotion';

export const floorEffects = [
  { value: 0, label: 'Soft glass', description: 'A quiet, broad reveal with clear centres and polished edges.' },
  { value: 1, label: 'Silk veil', description: 'A softly drifting, organic field that reveals the floor around you.' },
  { value: 2, label: 'Luminous edges', description: 'Light flows smoothly along the honeycomb outlines; centres stay clearer.' },
] as const;
export const reflectionBlends = [
  { value: 0, label: 'Add' }, { value: 1, label: 'Screen' }, { value: 2, label: 'Normal' },
  { value: 3, label: 'Overlay' }, { value: 4, label: 'Subtract' }, { value: 5, label: 'Multiply' },
] as const;
export interface WarpSettings extends OrganicPortalSettings {
  reflectionOpacity: number;
  reflectionBlend: number;
  design: string;
  galaxySpeed: number;
  floorEffect: number;
  opacityDefault: number;
  opacityActive: number;
  flickerMin: number;
  flickerMax: number;
  flickerSpeed: number;
  flickerScale: number;
}
export const warpDefaults: WarpSettings = {
  ...organicPortalDefaults,
  reflectionOpacity: .04, reflectionBlend: 1,
  design: 'original', galaxySpeed: DEFAULT_GALAXY_SPEED, floorEffect: 0, opacityDefault: 0.12, opacityActive: 0.65,
  flickerMin: .05, flickerMax: 1.5, flickerSpeed: 1, flickerScale: 1,
};
/** Approved public look; independent of development-only saved comparison settings. */
export const warpProductionSettings: WarpSettings = {
  ...warpDefaults, design: 'claude-quiet-glow', galaxySpeed: 16,
  opacityDefault: .01, opacityActive: .03,
  flickerMin: .29, flickerMax: 1.17, flickerSpeed: .7, flickerScale: 4.9,
};
export function normalizeWarpSettings(input: Partial<WarpSettings>): WarpSettings {
  const bounded = (value: unknown, fallback: number, maximum: number) =>
    typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.min(maximum, value)) : fallback;
  const flickerMax = bounded(input.flickerMax, warpDefaults.flickerMax, 5);
  return {
    reflectionOpacity: bounded(input.reflectionOpacity, warpDefaults.reflectionOpacity, 1),
    reflectionBlend: reflectionBlends.some(mode => mode.value === input.reflectionBlend) ? input.reflectionBlend! : warpDefaults.reflectionBlend,
    portalNoiseScale: Math.max(.3, bounded(input.portalNoiseScale, organicPortalDefaults.portalNoiseScale, 3)),
    portalNoiseSpeed: bounded(input.portalNoiseSpeed, organicPortalDefaults.portalNoiseSpeed, 3),
    portalNoiseAmount: bounded(input.portalNoiseAmount, organicPortalDefaults.portalNoiseAmount, 1.5),
    portalNoiseCoverage: bounded(input.portalNoiseCoverage, organicPortalDefaults.portalNoiseCoverage, 1),
    portalNoiseWarp: bounded(input.portalNoiseWarp, organicPortalDefaults.portalNoiseWarp, 1),
    portalFlowPitch: Math.max(8, bounded(input.portalFlowPitch, organicPortalDefaults.portalFlowPitch, 50)),
    portalFlowArms: Math.max(2, Math.round(bounded(input.portalFlowArms, organicPortalDefaults.portalFlowArms, 6))),
    portalFlowReach: bounded(input.portalFlowReach, organicPortalDefaults.portalFlowReach, 1),
    portalFlowWidth: bounded(input.portalFlowWidth, organicPortalDefaults.portalFlowWidth, 1),
    portalFlowEvolution: bounded(input.portalFlowEvolution, organicPortalDefaults.portalFlowEvolution, 1),
    portalFlowBreakup: bounded(input.portalFlowBreakup, organicPortalDefaults.portalFlowBreakup, 1),
    portalSpiralLevels: Math.max(1, Math.round(bounded(input.portalSpiralLevels, organicPortalDefaults.portalSpiralLevels, 3))),
    portalSpiralSpacing: bounded(input.portalSpiralSpacing, organicPortalDefaults.portalSpiralSpacing, 2),
    portalSpiralArms: Math.max(2, Math.round(bounded(input.portalSpiralArms, organicPortalDefaults.portalSpiralArms, 8))),
    portalSpiralLength: bounded(input.portalSpiralLength, organicPortalDefaults.portalSpiralLength, 1),
    portalSpiralThickness: bounded(input.portalSpiralThickness, organicPortalDefaults.portalSpiralThickness, 1),
    portalSpiralTwist: bounded(input.portalSpiralTwist, organicPortalDefaults.portalSpiralTwist, 1),
    portalSpiralMorph: bounded(input.portalSpiralMorph, organicPortalDefaults.portalSpiralMorph, 1),
    portalSpiralBlend: bounded(input.portalSpiralBlend, organicPortalDefaults.portalSpiralBlend, 1),
    portalOutline: typeof input.portalOutline === 'boolean' ? input.portalOutline : organicPortalDefaults.portalOutline,
    portalOutlineColor: typeof input.portalOutlineColor === 'string' && /^#[0-9a-f]{6}$/i.test(input.portalOutlineColor) ? input.portalOutlineColor.toLowerCase() : organicPortalDefaults.portalOutlineColor,
    portalOutlineOpacity: bounded(input.portalOutlineOpacity, organicPortalDefaults.portalOutlineOpacity, 1),
    portalSpeed: bounded(input.portalSpeed, organicPortalDefaults.portalSpeed, 5),
    portalWobble: bounded(input.portalWobble, organicPortalDefaults.portalWobble, 2.5),
    portalVariation: portalVariations.some(option => option.value === input.portalVariation) ? input.portalVariation! : organicPortalDefaults.portalVariation,
    design: typeof input.design === 'string' && /^[a-z0-9-]{1,80}$/.test(input.design) ? input.design : warpDefaults.design,
    galaxySpeed: bounded(input.galaxySpeed, warpDefaults.galaxySpeed, MAX_GALAXY_SPEED),
    floorEffect: floorEffects.some(effect => effect.value === input.floorEffect) ? input.floorEffect! : warpDefaults.floorEffect,
    opacityDefault: bounded(input.opacityDefault, warpDefaults.opacityDefault, 1),
    opacityActive: bounded(input.opacityActive, warpDefaults.opacityActive, 1),
    flickerMin: Math.min(bounded(input.flickerMin, warpDefaults.flickerMin, 5), flickerMax),
    flickerMax,
    flickerSpeed: bounded(input.flickerSpeed, warpDefaults.flickerSpeed, 8),
    flickerScale: Math.max(.1, bounded(input.flickerScale, warpDefaults.flickerScale, 10)),
  };
}
