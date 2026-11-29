export interface PortalExperimentSettings {
  portalNoiseScale: number;
  portalNoiseSpeed: number;
  portalNoiseAmount: number;
  portalNoiseCoverage: number;
  portalNoiseWarp: number;
  portalFlowPitch: number;
  portalFlowArms: number;
  portalFlowReach: number;
  portalFlowWidth: number;
  portalFlowEvolution: number;
  portalFlowBreakup: number;
}
export const portalExperimentDefaults: PortalExperimentSettings = {
  portalNoiseScale: 1.2, portalNoiseSpeed: 1, portalNoiseAmount: .8,
  portalNoiseCoverage: .5, portalNoiseWarp: .5,
  portalFlowPitch: 15, portalFlowArms: 4, portalFlowReach: .85,
  portalFlowWidth: .4, portalFlowEvolution: .7, portalFlowBreakup: .35,
};
