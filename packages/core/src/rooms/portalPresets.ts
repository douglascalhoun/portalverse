import { organicPortalDefaults, portalVariations, type OrganicPortalSettings } from '../engine/organicPortalTuning';
import { portalShapeCatalog } from '../engine/portalShapeVariants';
import { normalizeWarpSettings } from './warpTuning';
import lumpy from './portalPresets/galaxy-lumpy.json';

export interface PortalPreset {
  id: string;
  label: string;
  description: string;
  settings: OrganicPortalSettings;
}
export interface PortalPresetExport {
  schemaVersion: 1;
  selectedId: string;
  portals: PortalPreset[];
}

/** Whitelist portal controls: exports never include floor/overhead-galaxy settings. */
export function portalSettings(input: Partial<OrganicPortalSettings>): OrganicPortalSettings {
  const normalized = normalizeWarpSettings(input);
  return Object.fromEntries(Object.keys(organicPortalDefaults).map(key =>
    [key, normalized[key as keyof OrganicPortalSettings]])) as unknown as OrganicPortalSettings;
}

export const portalPresetDefaults: PortalPreset[] = [
  { ...lumpy, settings: portalSettings(lumpy.settings) },
  ...portalVariations.map(option => ({
    id: option.value, label: option.label,
    description: portalShapeCatalog.get(option.value)?.description
      ?? 'An organic destination window. Walk through the main opening; detached pieces reveal the same room.',
    settings: portalSettings({ ...organicPortalDefaults, portalVariation: option.value }),
  })),
];

/** Each dropdown entry owns its own latest settings; the shipped preset stays immutable. */
export class PortalPresetBook {
  selectedId: string;
  private readonly entries = new Map<string, PortalPreset>();
  constructor(active: OrganicPortalSettings, saved?: unknown) {
    for (const preset of portalPresetDefaults) this.entries.set(preset.id, { ...preset, settings: { ...preset.settings } });
    this.selectedId = this.entries.has(active.portalVariation) ? active.portalVariation : organicPortalDefaults.portalVariation;
    this.remember(active);
    if (!saved || typeof saved !== 'object') return;
    const data = saved as Partial<PortalPresetExport>;
    if (data.schemaVersion !== 1 || !Array.isArray(data.portals)) return;
    for (const item of data.portals) {
      if (!item || typeof item !== 'object' || typeof item.id !== 'string') continue;
      const original = this.entries.get(item.id);
      if (!original || !item.settings || typeof item.settings !== 'object') continue;
      this.entries.set(item.id, { ...original,
        description: typeof item.description === 'string' ? item.description : original.description,
        settings: portalSettings({ ...original.settings, ...item.settings, portalVariation: original.settings.portalVariation }),
      });
    }
    if (typeof data.selectedId === 'string' && this.entries.has(data.selectedId)) this.selectedId = data.selectedId;
  }
  get current(): PortalPreset {
    const entry = this.entries.get(this.selectedId)!;
    return { ...entry, settings: { ...entry.settings } };
  }
  select(id: string): OrganicPortalSettings {
    if (this.entries.has(id)) this.selectedId = id;
    return this.current.settings;
  }
  remember(settings: OrganicPortalSettings): void {
    const original = this.entries.get(this.selectedId)!;
    this.entries.set(this.selectedId, { ...original, settings: portalSettings({ ...settings, portalVariation: original.settings.portalVariation }) });
  }
  restore(): OrganicPortalSettings {
    const original = portalPresetDefaults.find(p => p.id === this.selectedId)!;
    this.entries.set(original.id, { ...original, settings: { ...original.settings } });
    return this.current.settings;
  }
  /** One-time application of the chosen outline style without losing shape experiments. */
  applyOutlineDefaults(): void {
    for (const entry of this.entries.values()) {
      entry.settings = { ...entry.settings,
        portalOutline: true,
        portalOutlineColor: organicPortalDefaults.portalOutlineColor,
        portalOutlineOpacity: organicPortalDefaults.portalOutlineOpacity,
      };
    }
  }
  export(): PortalPresetExport {
    return { schemaVersion: 1, selectedId: this.selectedId,
      portals: [...this.entries.values()].map(entry => ({ ...entry, settings: { ...entry.settings } })) };
  }
}
