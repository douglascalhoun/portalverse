/** Coordinates are in metres relative to the portal centre (world Y = 2.85).
 * Negative values are open destination windows. No ground-plane clipping. */
import type { SpiralSettings } from './spiral/settings';
export interface PortalShapePose {
  seconds: number;
  phase: number;
  wobble: number;
  radiusAt: (angle: number) => number;
  spiral?: SpiralSettings;
}
export interface PortalShapeField {
  update(pose: PortalShapePose): void;
  /** Hot path: ~13k samples per pose. Cache animation maths in update().
   * baseDistance is the existing organic opening's radial signed distance. */
  sample(x: number, y: number, baseDistance: number): number;
  dispose?(): void;
}
export interface PortalShapeDefinition {
  id: string;
  label: string;
  description: string;
  create(): PortalShapeField;
}
