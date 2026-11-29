import { expect, it } from 'vitest';
import { organicPortalDefaults, portalVariations } from '../engine/organicPortalTuning';
import { PortalPresetBook, portalPresetDefaults, portalSettings } from '../rooms/portalPresets';
import lumpy from '../rooms/portalPresets/galaxy-lumpy.json';

it('applies the pale 3% outline to every saved preset without changing its shape controls', () => {
  const book = new PortalPresetBook({ ...organicPortalDefaults, portalNoiseScale: 2.4, portalOutlineColor: '#ff0000', portalOutlineOpacity: .8, portalOutline: false });
  const before = book.export();
  book.applyOutlineDefaults();
  for (const entry of book.export().portals) {
    expect(entry.settings).toEqual({ ...before.portals.find(p => p.id === entry.id)!.settings,
      portalOutline: true, portalOutlineColor: '#b5c8dc', portalOutlineOpacity: .03 });
  }
  book.remember({ ...book.current.settings, portalOutlineOpacity: .12 });
  const restored = new PortalPresetBook(organicPortalDefaults, book.export());
  expect(restored.current.settings.portalOutlineOpacity).toBe(.12);
});

it('preserves the screenshot as a separate restorable preset with the requested notes', () => {
  const book = new PortalPresetBook(organicPortalDefaults);
  expect(book.select('galaxy-lumpy')).toEqual(portalSettings(lumpy.settings));
  expect(book.current.description).toContain('lumpy');
  expect(book.current.description).toContain('bunch up oddly');
  expect(book.current.description).toContain('tearing artifacts');
  expect(book.current.description).toContain('sorta cool');
  book.remember({ ...book.current.settings, portalSpeed: .5, portalSpiralLength: .9 });
  expect(lumpy.settings.portalSpeed).toBe(4.8);
  expect(book.restore()).toEqual(portalSettings(lumpy.settings));
});

it('remembers different edits for each dropdown entry, including two using the same renderer', () => {
  const book = new PortalPresetBook({ ...organicPortalDefaults, portalSpeed: 2.7 });
  expect(book.select('noise-bloom').portalSpeed).toBe(2.7);
  book.select('galaxy-spiral');
  book.remember({ ...book.current.settings, portalSpeed: 1.9, portalSpiralLevels: 1 });
  expect(book.select('galaxy-lumpy').portalSpeed).toBe(4.8);
  book.remember({ ...book.current.settings, portalSpeed: 4.1 });
  expect(book.select('galaxy-spiral')).toMatchObject({ portalSpeed: 1.9, portalSpiralLevels: 1 });
  expect(book.select('galaxy-lumpy').portalSpeed).toBe(4.1);
  const restored = new PortalPresetBook(organicPortalDefaults, JSON.parse(JSON.stringify(book.export())));
  expect(restored.selectedId).toBe('galaxy-lumpy');
  expect(restored.select('galaxy-spiral')).toMatchObject({ portalSpeed: 1.9, portalSpiralLevels: 1 });
  expect(restored.select('galaxy-lumpy').portalSpeed).toBe(4.1);
});

it('exports every option with descriptions and portal-only normalized controls', () => {
  const book = new PortalPresetBook(organicPortalDefaults);
  const exported = book.export();
  expect(exported.portals.length).toBe(portalVariations.length + 1);
  expect(new Set(exported.portals.map(p => p.id)).size).toBe(portalPresetDefaults.length);
  for (const entry of exported.portals) {
    expect(entry.description.length).toBeGreaterThan(0);
    expect(Object.keys(entry.settings).every(key => key.startsWith('portal'))).toBe(true);
  }
  const malformed = new PortalPresetBook(organicPortalDefaults, { schemaVersion: 1, selectedId: 'galaxy-lumpy',
    portals: [null, { id: 'not-a-preset', settings: {} }, { id: 'galaxy-lumpy', settings: { portalVariation: 'blobs', portalSpeed: 99, portalSpiralLevels: -10 } }] });
  expect(malformed.current.settings).toMatchObject({ portalVariation: 'galaxy-spiral', portalSpeed: 5, portalSpiralLevels: 1 });
});
