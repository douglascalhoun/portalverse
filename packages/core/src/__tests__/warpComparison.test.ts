import { expect, it, vi } from 'vitest';
import * as THREE from 'three/webgpu';
import { loadWarpVariants } from '../rooms/warpVariants/catalog';
import { WarpComparison } from '../rooms/warpVariants/comparison';
import { warpDefaults } from '../rooms/warpTuning';
import type { WarpVariantDefinition, WarpVariantInstance, WarpVariantOptions } from '../rooms/warpVariants/types';

const instance = (): WarpVariantInstance => ({ root: new THREE.Group(), backgroundNode: { isNode: true },
  setSettings: vi.fn(), update: vi.fn(), dispose: vi.fn() });
const options = {} as WarpVariantOptions;
const flush = async () => { await Promise.resolve(); await Promise.resolve(); };

it('swaps complete designs and restores the original without leaking scene objects', async () => {
  const scene = new THREE.Scene();
  const baseline = { floor: new THREE.Group(), sky: { isNode: true } };
  scene.add(baseline.floor);
  const a = instance(), b = instance();
  const variants: WarpVariantDefinition[] = [
    { id: 'a', label: 'A', description: '', create: () => a },
    { id: 'b', label: 'B', description: '', create: () => b },
  ];
  const comparison = new WarpComparison(scene, baseline, variants, options, warpDefaults, vi.fn());
  comparison.apply({ ...warpDefaults, design: 'a' }); await flush();
  expect(scene.children).toContain(a.root); expect(baseline.floor.visible).toBe(false);
  comparison.apply({ ...warpDefaults, design: 'b' }); await flush();
  expect(a.dispose).toHaveBeenCalledOnce(); expect(scene.children).not.toContain(a.root);
  expect(scene.children).toContain(b.root);
  const player = new THREE.Vector3(2, 0, 3);
  comparison.update(player, .02); expect(b.update).toHaveBeenCalledWith(player, .02);
  comparison.apply({ ...warpDefaults, design: 'b', opacityActive: .8 });
  expect(b.setSettings).toHaveBeenLastCalledWith({ ...warpDefaults, design: 'b', opacityActive: .8 });
  comparison.apply(warpDefaults);
  expect(b.dispose).toHaveBeenCalledOnce(); expect(baseline.floor.visible).toBe(true);
  expect(scene.backgroundNode).toBe(baseline.sky);
  comparison.dispose(); expect(scene.children).toEqual([baseline.floor]);
});

it('disposes stale async designs when the user changes selection or leaves the room', async () => {
  const scene = new THREE.Scene(), floor = new THREE.Group();
  const pending: Array<(value: WarpVariantInstance) => void> = [];
  const variants = ['slow', 'fast'].map(id => ({ id, label: id, description: '',
    create: () => new Promise<WarpVariantInstance>(resolve => pending.push(resolve)) }));
  const comparison = new WarpComparison(scene, { floor, sky: null }, variants, options, warpDefaults, vi.fn());
  comparison.apply({ ...warpDefaults, design: 'slow' });
  comparison.apply({ ...warpDefaults, design: 'fast' });
  const fast = instance(), slow = instance();
  pending[1](fast); await flush();
  pending[0](slow); await flush();
  expect(slow.dispose).toHaveBeenCalledOnce(); expect(scene.children).toEqual([fast.root]);
  comparison.apply({ ...warpDefaults, design: 'slow' });
  comparison.dispose();
  const late = instance(); pending[2](late); await flush();
  expect(late.dispose).toHaveBeenCalledOnce(); expect(fast.dispose).toHaveBeenCalledOnce();
  expect(scene.children).toHaveLength(0);
});


it('offers all five completed model designs once in the live catalog', async () => {
  const variants = await loadWarpVariants();
  const ids = variants.map(variant => variant.id);
  expect(ids).toEqual(expect.arrayContaining([
    'codex-perihelion', 'claude-prism', 'claude-foam', 'gemini-prism-strata', 'gemini-aether-vortex',
  ]));
  expect(new Set(ids).size).toBe(ids.length);
  for (const variant of variants) expect(typeof variant.create).toBe('function');
});
