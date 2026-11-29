export const portalVariations = [
  { value: 'plain', label: 'Organic opening' },
  { value: 'strips', label: 'Orbiting strips' },
  { value: 'blobs', label: 'Orbiting blobs' },
  { value: 'both', label: 'Strips + blobs' },
] as const;
export interface OrganicPortalSettings {
  portalSpeed: number;
  portalWobble: number;
  portalVariation: typeof portalVariations[number]['value'];
}
export const organicPortalDefaults: OrganicPortalSettings = {
  portalSpeed: 1, portalWobble: 1, portalVariation: 'plain',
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
