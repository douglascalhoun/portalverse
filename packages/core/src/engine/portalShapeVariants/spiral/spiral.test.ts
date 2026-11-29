import { expect, it } from 'vitest';
import { variants } from './index';
import { spiralDefaults, type SpiralSettings } from './settings';
import { PortalMetaballs } from '../../portalMetaballs';
import { organicPortalRadius } from '../../OrganicPortal';
import { normalizeWarpSettings } from '../../../rooms/warpTuning';
import { LayeredSpiralPortal } from '../../LayeredSpiralPortal';
import * as THREE from 'three/webgpu';

it('makes every spiral control materially change the aperture field', () => {
  const field = variants[0].create();
  function samples(settings: SpiralSettings) {
    field.update({ seconds: 9, phase: .4, wobble: 1, radiusAt: () => 2.77, spiral: settings });
    return Array.from({ length: 1100 }, (_, i) => {
      const a = i * 2.39996, r = 2.7 + i % 13 * .12;
      return field.sample(Math.cos(a) * r, Math.sin(a) * r, r - 2.77);
    });
  }
  for (const key of Object.keys(spiralDefaults) as (keyof SpiralSettings)[]) {
    if (key === 'portalSpiralLevels' || key === 'portalSpiralSpacing') continue;
    const low = samples({ ...spiralDefaults, [key]: key === 'portalSpiralArms' ? 2 : 0 });
    const high = samples({ ...spiralDefaults, [key]: key === 'portalSpiralArms' ? 8 : 1 });
    expect(high.some((v, i) => Math.abs(v - low[i]) > .03), key).toBe(true);
  }
});

it('stacks complete galaxies at distinct depths, preserving the central passage on every layer', () => {
  const stack = new LayeredSpiralPortal();
  const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(stack.geometry, material);
  try {
    for (const layers of [1, 2, 3]) {
      stack.update(9, .2, 1, { ...spiralDefaults, portalSpiralLevels: layers, portalSpiralSpacing: 1 }, organicPortalRadius);
      const p = stack.geometry.getAttribute('position'), idx = stack.geometry.index!;
      const planes = new Map<number, Set<number>>();
      for (let i = 0; i < stack.geometry.drawRange.count; i++) {
        const j = idx.getX(i), z = Math.round(p.getZ(j));
        const quadrants = planes.get(z) ?? new Set<number>();
        quadrants.add((p.getX(j) < 0 ? 1 : 0) + (p.getY(j) < 0 ? 2 : 0));
        planes.set(z, quadrants);
      }
      expect(planes.size).toBe(layers);
      for (let i = 0; i < layers; i++) expect(planes.get(-i)?.size).toBe(4);
      const hits = new THREE.Raycaster(new THREE.Vector3(0, 0, 5), new THREE.Vector3(0, 0, -1)).intersectObject(mesh);
      expect(new Set(hits.map(hit => Math.round(hit.point.z))).size).toBe(layers);
    }
    // The same feature at two layer depths shifts differently under translation.
    const camera = new THREE.PerspectiveCamera(60, 1, .1, 100);
    camera.position.set(3, 0, 10); camera.lookAt(3, 0, 0); camera.updateMatrixWorld();
    const front = new THREE.Vector3(0, 0, 0).project(camera);
    const back = new THREE.Vector3(0, 0, -2).project(camera);
    expect(Math.abs(front.x - back.x)).toBeGreaterThan(.05);
  } finally { stack.dispose(); material.dispose(); }
});

it('keeps extreme slider combinations closed, bounded and walkable through time', () => {
  const mesh = new PortalMetaballs();
  try {
    for (const levels of [1, 2, 3]) for (const thin of [0, 1]) for (const long of [0, 1]) {
      for (const time of [0, 7, 23, 61]) {
        mesh.update(time, time * .37, 2.5, 'galaxy-spiral', a => organicPortalRadius(a, time, time * .37, 2.5), {
          ...spiralDefaults, portalSpiralLevels: levels, portalSpiralThickness: thin,
          portalSpiralLength: long, portalSpiralTwist: 1, portalSpiralMorph: 1, portalSpiralBlend: 1,
        });
        expect(mesh.contours.length).toBeGreaterThan(0);
        expect(mesh.sample(0, -1.85)).toBeLessThan(-.2);
        for (const loop of mesh.contours) for (const p of loop) {
          expect(Number.isFinite(p.x) && Number.isFinite(p.y)).toBe(true);
          expect(p.length()).toBeLessThan(4.65);
        }
      }
    }
  } finally { mesh.dispose(); }
});

it('migrates older controls and clamps invalid spiral settings', () => {
  expect(normalizeWarpSettings({})).toMatchObject(spiralDefaults);
  expect(normalizeWarpSettings({ portalSpiralLevels: 2.7, portalSpiralLength: -1, portalSpiralMorph: Infinity, portalSpiralThickness: 4 }))
    .toMatchObject({ portalSpiralLevels: 3, portalSpiralLength: 0, portalSpiralMorph: spiralDefaults.portalSpiralMorph, portalSpiralThickness: 1 });
});
