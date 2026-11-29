import { describe, expect, it } from 'vitest';
import * as THREE from 'three/webgpu';
import { uniform } from 'three/tsl';
import type { WarpVariantInstance } from '../types';
import { warpDefaults } from '../../warpTuning';
import { variants } from './index';
import { GALAXY_DISTANCE, GALAXY_RADIUS, PATTERN_RATE, galaxyFrame, orbitRate } from './galaxy';
import { followFeet, OUTER_RADIUS, type FieldState } from './shared';

const view = { azimuth: 24, elevation: 33, inclination: 64, roll: 16, spin: 0 };

async function build(id: string) {
  let yields = 0;
  const definition = variants.find(variant => variant.id === id)!;
  const instance: WarpVariantInstance = await definition.create({
    accent: '#70dfbd', view, radius: 16, gateRadius: 12, clock: uniform(0),
    breathe: async () => { yields++; },
  });
  const meshes: THREE.Mesh[] = [];
  instance.root.traverse(object => { if (object instanceof THREE.Mesh) meshes.push(object); });
  const floor = meshes.find(mesh => mesh.name.includes('floor'))!;
  return { instance, yields, meshes, floor };
}

describe('Claude warp variants', () => {
  it('exports described variants whose ids carry the claude- prefix', () => {
    expect(variants.length).toBeGreaterThanOrEqual(1);
    expect(new Set(variants.map(variant => variant.id)).size).toBe(variants.length);
    for (const variant of variants) {
      expect(variant.id.startsWith('claude-')).toBe(true);
      expect(variant.label.length).toBeGreaterThan(3);
      expect(variant.description.length).toBeGreaterThan(40);
    }
  });

  for (const { id } of variants) {
    it(`${id}: yields while building and stops the floor at the 14 m circle`, async () => {
      const { instance, yields, meshes, floor } = await build(id);
      expect(yields).toBeGreaterThanOrEqual(3);
      expect(instance.backgroundNode).toBeTruthy();
      expect(meshes.filter(mesh => mesh.name.includes('floor'))).toHaveLength(1);
      const material = floor.material as THREE.Material;
      expect(material.transparent).toBe(true);
      expect(material.depthWrite).toBe(false);
      const positions = floor.geometry.getAttribute('position');
      let furthest = 0;
      for (let i = 0; i < positions.count; i++) {
        furthest = Math.max(furthest, Math.hypot(positions.getX(i), positions.getZ(i)));
        expect(Math.abs(positions.getY(i))).toBeLessThan(1e-6);
      }
      expect(furthest).toBeCloseTo(OUTER_RADIUS, 5);
      instance.dispose();
    });

    it(`${id}: adds nothing that can be hit except the walkable floor`, async () => {
      const { instance, floor } = await build(id);
      instance.root.updateMatrixWorld(true);
      // Along both promenades at head height, and from every doorway inward: no hits.
      for (const [from, dir] of [
        [[0, 1.7, 12], [0, 0, -1]], [[0, 1.7, -12], [0, 0, 1]], [[12, 1.7, 0], [-1, 0, 0]], [[-12, 1.7, 0], [1, 0, 0]],
      ] as const) {
        const ray = new THREE.Raycaster(new THREE.Vector3(...from), new THREE.Vector3(...dir), 0, 24);
        expect(ray.intersectObject(instance.root, true)).toHaveLength(0);
      }
      // Looking down or up, only the floor (if anything) is hit; the sky is never solid.
      const down = new THREE.Raycaster(new THREE.Vector3(3, 5, -2), new THREE.Vector3(0, -1, 0));
      expect(down.intersectObject(instance.root, true).map(hit => hit.object)).toEqual([floor]);
      const up = new THREE.Raycaster(new THREE.Vector3(3, 1.7, -2), new THREE.Vector3(0, 1, 0));
      expect(up.intersectObject(instance.root, true)).toHaveLength(0);
      instance.dispose();
    });

    it(`${id}: disposes every geometry and material it created, once`, async () => {
      const a = await build(id);
      const b = await build(id);
      const resources = new Set<THREE.BufferGeometry | THREE.Material>();
      for (const mesh of a.meshes) { resources.add(mesh.geometry); resources.add(mesh.material as THREE.Material); }
      for (const mesh of b.meshes) {
        expect(resources.has(mesh.geometry)).toBe(false);
        expect(resources.has(mesh.material as THREE.Material)).toBe(false);
      }
      const released = new Map<unknown, number>();
      resources.forEach(resource => resource.addEventListener('dispose', () => released.set(resource, (released.get(resource) ?? 0) + 1)));
      a.instance.dispose();
      a.instance.dispose();
      expect(released.size).toBe(resources.size);
      expect([...released.values()].every(count => count === 1)).toBe(true);
      b.instance.dispose();
    });

    it(`${id}: follows the current feet exactly and fades only presence in previews`, async () => {
      const { instance, floor } = await build(id);
      const state = floor.userData.glow as FieldState;
      instance.setSettings({ ...warpDefaults, opacityDefault: 0, opacityActive: 0 });
      instance.update(new THREE.Vector3(2, 0, -5), 1);
      expect(state).toMatchObject({ x: 2, z: -5 });
      expect(state.presence).toBeCloseTo(1);
      instance.update(new THREE.Vector3(3, 0, -5), 1 / 60);
      expect(state.x).toBe(3);
      for (let i = 0; i < 60; i++) instance.update(null, 1 / 60);
      expect(state.presence).toBe(0);
      instance.dispose();
    });
  }
});

describe('Claude galaxy geometry', () => {
  it('turns its core several times faster than its rim, with the arm pattern in between', () => {
    expect(orbitRate(0.1)).toBeGreaterThan(orbitRate(1) * 5);
    expect(PATTERN_RATE).toBeLessThan(orbitRate(0.2));
    expect(PATTERN_RATE).toBeGreaterThan(orbitRate(1));
    // At the default 6× speed the arm pattern turns perceptibly but calmly: 15–40° a minute.
    const degreesPerMinute = PATTERN_RATE * 6 * 60 * 180 / Math.PI;
    expect(degreesPerMinute).toBeGreaterThan(15);
    expect(degreesPerMinute).toBeLessThan(40);
  });

  it('is big, overhead and near enough for walking to show parallax across its depth', () => {
    for (const v of [view, { azimuth: 118, elevation: 36, inclination: 60, roll: -22, spin: 75 },
      { azimuth: 208, elevation: 31, inclination: 67, roll: 28, spin: 150 }]) {
      const frame = galaxyFrame(v);
      expect(frame.position.y).toBeGreaterThan(100);
      const inPlane = (x: number, y: number) => frame.position.clone()
        .addScaledVector(frame.u, x * GALAXY_RADIUS).addScaledVector(frame.v, y * GALAXY_RADIUS);
      const near = inPlane(frame.nearUV.x, frame.nearUV.y);
      const far = inPlane(-frame.nearUV.x, -frame.nearUV.y);
      expect(near.length()).toBeLessThan(160);
      expect(far.length()).toBeGreaterThan(380);
      // A 14 m sideways step moves the near rim at least twice as far across the sky as the far rim.
      const shift = (point: THREE.Vector3) => 14 / point.length();
      expect(shift(near)).toBeGreaterThan(shift(far) * 2.5);
      expect(GALAXY_DISTANCE).toBeGreaterThan(GALAXY_RADIUS);
    }
  });

  it('keeps the field on the feet with no smoothing or history', () => {
    const state: FieldState = { x: 0, z: 0, presence: 1 };
    for (let i = 1; i <= 30; i++) {
      followFeet(state, new THREE.Vector3(i * 0.3, 0, -i * 0.1), 1 / 60);
      expect([state.x, state.z]).toEqual([i * 0.3, -i * 0.1]);
    }
    for (let i = 0; i < 120; i++) followFeet(state, new THREE.Vector3(1, 9, 1), 1 / 60);
    expect(state.presence).toBeLessThan(0.01);
  });
});
