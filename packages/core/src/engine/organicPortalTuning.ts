import { portalShapeVariants } from './portalShapeVariants';
import { spiralDefaults, type SpiralSettings } from './portalShapeVariants/spiral/settings';
import { portalExperimentDefaults, type PortalExperimentSettings } from './portalShapeVariants/experimentSettings';

export const portalVariations = [
  { value: 'plain', label: 'Organic opening' },
  { value: 'strips', label: 'Orbiting strips' },
  { value: 'blobs', label: 'Orbiting blobs' },
  { value: 'both', label: 'Strips + blobs' },
  { value: 'lava-blobs', label: 'Lava · budding blobs' },
  { value: 'lava-ribbons', label: 'Lava · flowing ribbons' },
  { value: 'lava-mixed', label: 'Lava · ribbons + blobs' },
  ...portalShapeVariants.map(variant => ({ value: variant.id, label: variant.label })),
] as const;
export interface OrganicPortalSettings extends SpiralSettings, PortalExperimentSettings {
  portalOutline: boolean;
  portalOutlineColor: string;
  portalOutlineOpacity: number;
  portalSpeed: number;
  portalWobble: number;
  portalVariation: typeof portalVariations[number]['value'];
}
export const organicPortalDefaults: OrganicPortalSettings = {
  ...spiralDefaults,
  ...portalExperimentDefaults,
  portalSpeed: 1, portalWobble: 1, portalVariation: 'noise-bloom', portalOutline: true,
  portalOutlineColor: '#b5c8dc', portalOutlineOpacity: .52,
};
let current = { ...organicPortalDefaults };
const listeners = new Set<(settings: OrganicPortalSettings) => void>();
/** Shared by active/preview mounts; only the development controls change these. */
export function setOrganicPortalSettings(settings: OrganicPortalSettings): void {
  current = { ...settings };
  for (const listener of listeners) listener(current);
}
export function observeOrganicPortalSettings(listener: (settings: OrganicPortalSettings) => void): () => void {
  listeners.add(listener); listener(current);
  return () => { listeners.delete(listener); };
}
