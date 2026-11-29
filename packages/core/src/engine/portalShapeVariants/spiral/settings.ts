export interface SpiralSettings {
  portalSpiralLevels: number;
  portalSpiralSpacing: number;
  portalSpiralArms: number;
  portalSpiralLength: number;
  portalSpiralThickness: number;
  portalSpiralTwist: number;
  portalSpiralMorph: number;
  portalSpiralBlend: number;
}
export const spiralDefaults: SpiralSettings = {
  portalSpiralLevels: 2,
  portalSpiralSpacing: .8,
  portalSpiralArms: 5,
  portalSpiralLength: .85,
  portalSpiralThickness: .45,
  portalSpiralTwist: .85,
  portalSpiralMorph: .45,
  portalSpiralBlend: .5,
};
