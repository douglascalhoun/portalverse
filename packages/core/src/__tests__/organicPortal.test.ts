import { afterEach, describe, expect, it } from 'vitest';
import * as THREE from 'three/webgpu';
import { createArchwayPortal } from '../engine/PortalMesh';
import { organicPortalRadius } from '../engine/OrganicPortal';
import { detectCameraCrossing, detectFeetCrossing } from '../engine/portalCrossing';
import { setOrganicPortalSettings, organicPortalDefaults } from '../engine/organicPortalTuning';
import { PORTAL_CENTER_Y } from '../portal/roomLayout';

const make = () => createArchwayPortal({ id: 'test-organic', label: 'Test', targetWorldId: 'jp-reef',
  position: [0, 0, 0], visualStyle: 'organic' }, { routeGate: true });

describe('organic portal openings', () => {
  afterEach(() => setOrganicPortalSettings(organicPortalDefaults));
  it('stays approximately circular, smoothly morphs and keeps its bottom on the floor', () => {
    const handle = make();
    const positions = handle.aperture.geometry.getAttribute('position');
    const initial = Array.from(positions.array);
    let changed = false;
    for (const seconds of [0, 2, 10, 30, 60, 120]) {
      handle.update!(1 / 60, seconds);
      let bottom = Infinity;
      for (let i = 1; i < 162; i++) {
        const x = positions.getX(i), y = positions.getY(i);
        expect(Math.hypot(x, y)).toBeGreaterThan(2.5);
        expect(Math.hypot(x, y)).toBeLessThan(3.1);
        bottom = Math.min(bottom, y + PORTAL_CENTER_Y);
      }
      expect(bottom).toBeCloseTo(0, 5);
      changed ||= positions.getX(1) !== initial[3];
    }
    expect(changed).toBe(true);
    for (let angle = 0; angle < Math.PI * 2; angle += .1) {
      expect(Math.abs(organicPortalRadius(angle, 10) - organicPortalRadius(angle, 10 + 1 / 60))).toBeLessThan(.002);
    }
    handle.dispose!();
  });

  it('has only an opening and fine rim, and follows the same edge for raycasts and crossings', () => {
    const handle = make();
    expect(handle.group.children).toHaveLength(2);
    for (const child of handle.group.children) expect(child.type).toBe('Mesh');
    for (const seconds of [0, 8, 20]) {
      handle.update!(1 / 60, seconds);
      handle.group.updateMatrixWorld(true);
      expect(detectFeetCrossing(handle, new THREE.Vector3(0, 0, .2), new THREE.Vector3(0, 0, -.2))).toBe(1);
      expect(detectFeetCrossing(handle, new THREE.Vector3(0, 0, -.2), new THREE.Vector3(0, 0, .2))).toBeNull();
      const positions = handle.aperture.geometry.getAttribute('position');
      for (let i = 1; i < 161; i += 8) {
        const edge = new THREE.Vector2(positions.getX(i), positions.getY(i));
        for (const offset of [-.16, .16]) {
          const p = edge.clone().setLength(edge.length() + offset);
          const inside = offset < 0;
          expect(handle.containsOpeningPoint!(p.x, p.y)).toBe(inside);
          const origin = new THREE.Vector3(p.x, p.y + PORTAL_CENTER_Y, 1);
          const ray = new THREE.Raycaster(origin, new THREE.Vector3(0, 0, -1));
          expect(ray.intersectObject(handle.aperture).length > 0).toBe(inside);
          expect(detectCameraCrossing(handle, origin, new THREE.Vector3(origin.x, origin.y, -.1))).toBe(inside ? 1 : null);
        }
      }
    }
    handle.dispose!();
  });

  it('adds destination islands to the same aperture while keeping transit in the main opening', () => {
    const handle = make();
    try {
      const g = handle.aperture.geometry;
      const positions = g.getAttribute('position');
      const mainIndices = 160 * 3;
      const findIsland = () => {
        const index = g.index!;
        for (let i = mainIndices; i < index.count; i += 3) {
          const a = new THREE.Vector3().fromBufferAttribute(positions, index.getX(i));
          const b = new THREE.Vector3().fromBufferAttribute(positions, index.getX(i + 1));
          const c = new THREE.Vector3().fromBufferAttribute(positions, index.getX(i + 2));
          const area = b.clone().sub(a).cross(c.clone().sub(a)).length();
          const center = a.add(b).add(c).divideScalar(3);
          if (area > .0001 && center.length() > 3 && center.y > -2) return center;
        }
      };
      expect(findIsland()).toBeUndefined();
      for (const portalVariation of ['strips', 'blobs', 'both'] as const) {
        setOrganicPortalSettings({ ...organicPortalDefaults, portalVariation });
        handle.group.updateMatrixWorld(true);
        const point = findIsland()!;
        expect(point).toBeDefined();
        const origin = new THREE.Vector3(point.x, point.y + PORTAL_CENTER_Y, 1);
        expect(new THREE.Raycaster(origin, new THREE.Vector3(0, 0, -1)).intersectObject(handle.aperture).length).toBeGreaterThan(0);
        expect(handle.containsOpeningPoint!(point.x, point.y)).toBe(false);
        expect(detectCameraCrossing(handle, origin, origin.clone().setZ(-1))).toBeNull();
        expect(handle.group.children).toHaveLength(2);
      }
      setOrganicPortalSettings(organicPortalDefaults);
      expect(findIsland()).toBeUndefined();
    } finally { handle.dispose!(); }
  });

  it('freezes motion, changes speed without jumping, and can make the main opening round', () => {
    const handle = make();
    const positions = handle.aperture.geometry.getAttribute('position');
    const vertices = () => Array.from(positions.array);
    try {
      handle.update!(1, 10);
      setOrganicPortalSettings({ ...organicPortalDefaults, portalSpeed: 0 });
      const frozen = vertices();
      handle.update!(1, 20);
      expect(vertices()).toEqual(frozen);
      setOrganicPortalSettings({ ...organicPortalDefaults, portalSpeed: 3 });
      expect(vertices()).toEqual(frozen);
      handle.update!(1 / 60, 20 + 1 / 60);
      expect(Math.abs(positions.getX(1) - frozen[3])).toBeLessThan(.01);
      const once = vertices();
      handle.update!(1 / 60, 20 + 1 / 60);
      handle.update!(1 / 60, 1); // snapshot pose must not rewind the clock
      expect(vertices()).toEqual(once);
      setOrganicPortalSettings({ ...organicPortalDefaults, portalWobble: 0 });
      for (let i = 1; i < 162; i++) expect(Math.hypot(positions.getX(i), positions.getY(i))).toBeCloseTo(PORTAL_CENTER_Y, 5);
    } finally { handle.dispose!(); }
  });

  it('keeps geometry alive when a live-window material replaces the fallback, and disposes owned resources once', () => {
    const a = make(), b = make();
    const resources: Array<THREE.BufferGeometry | THREE.Material> = [];
    a.group.traverse(object => {
      if (object instanceof THREE.Mesh) resources.push(object.geometry, object.material as THREE.Material);
    });
    b.group.traverse(object => {
      if (object instanceof THREE.Mesh) expect(resources).not.toContain(object.geometry);
    });
    const live = new THREE.MeshBasicMaterial();
    a.aperture.material = live;
    a.update!(1, 15);
    expect(a.aperture.material).toBe(live);
    const counts = resources.map(resource => { const counter = { n: 0 }; resource.addEventListener('dispose', () => counter.n++); return counter; });
    let liveDisposed = false; live.addEventListener('dispose', () => { liveDisposed = true; });
    a.dispose!(); a.dispose!();
    expect(counts.every(counter => counter.n === 1)).toBe(true);
    expect(liveDisposed).toBe(false);
    live.dispose(); b.dispose!();
  });
});
