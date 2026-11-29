import { describe, expect, it } from 'vitest';
import * as THREE from 'three/webgpu';
import { createArchwayPortal } from '../engine/PortalMesh';
import { organicPortalRadius } from '../engine/OrganicPortal';
import { detectCameraCrossing, detectFeetCrossing } from '../engine/portalCrossing';
import { PORTAL_CENTER_Y } from '../portal/roomLayout';

const make = () => createArchwayPortal({ id: 'test-organic', label: 'Test', targetWorldId: 'jp-reef',
  position: [0, 0, 0], visualStyle: 'organic' }, { routeGate: true });

describe('organic portal openings', () => {
  it('stays approximately circular, smoothly morphs and keeps its bottom on the floor', () => {
    const handle = make();
    const positions = handle.aperture.geometry.getAttribute('position');
    const initial = Array.from(positions.array);
    let changed = false;
    for (const seconds of [0, 2, 10, 30, 60, 120]) {
      handle.update!(1 / 60, seconds);
      let bottom = Infinity;
      for (let i = 1; i < positions.count; i++) {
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
      for (let i = 1; i < positions.count - 1; i += 8) {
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
