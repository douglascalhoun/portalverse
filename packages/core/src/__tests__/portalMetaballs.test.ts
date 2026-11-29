import { describe, expect, it } from 'vitest';
import * as THREE from 'three/webgpu';
import { PortalMetaballs, smoothPortalUnion } from '../engine/portalMetaballs';
import { organicPortalRadius } from '../engine/OrganicPortal';
import { portalShapeVariants } from '../engine/portalShapeVariants';

describe('merged portal windows', () => {
  it('forms a soft bridge before two nearby surfaces touch', () => {
    expect(smoothPortalUnion(.04, .04, .38)).toBeLessThan(0);
    expect(smoothPortalUnion(.4, .4, .38)).toBeGreaterThan(0);
    expect(smoothPortalUnion(-.3, .6, .38)).toBeCloseTo(-.3);
  });

  it('renders real destination-window triangles below the ground instead of flattening the contour', () => {
    const shape = new PortalMetaballs();
    const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(shape.geometry, material);
    try {
      shape.update(0, 0, 1, 'lava-mixed', () => 3.3);
      const point = new THREE.Vector3(0, -3.1, 1);
      expect(shape.sample(point.x, point.y)).toBeLessThan(0);
      expect(new THREE.Raycaster(point, new THREE.Vector3(0, 0, -1)).intersectObject(mesh).length).toBeGreaterThan(0);
      expect(shape.contours.some(loop => loop.some(p => p.y < -3.25))).toBe(true);
    } finally { shape.dispose(); material.dispose(); }
  });

  it('merges and separates, with only field boundaries in the outline and correct window coverage', () => {
    const shape = new PortalMetaballs();
    const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(shape.geometry, material);
    const counts = new Set<number>();
    let lowest = Infinity;
    try {
      for (const variation of ['both', 'lava-blobs', 'lava-ribbons', 'lava-mixed', ...portalShapeVariants.map(v => v.id)]) {
        for (const seconds of [0, 5, 12, 22]) {
          shape.update(seconds, 1, 1, variation, angle => organicPortalRadius(angle, seconds, 1));
          counts.add(shape.contours.length);
          expect(shape.contours.length).toBeGreaterThan(0);
          expect(shape.geometry.drawRange.count).toBeGreaterThan(0);
          // A merged outline never retains an internal rim across a connected lobe.
          for (const contour of shape.contours) for (let i = 0; i < contour.length; i += 7) {
            expect(Math.abs(shape.sample(contour[i].x, contour[i].y))).toBeLessThan(.065);
            lowest = Math.min(lowest, contour[i].y);
          }
          // Compare mesh intersections with the implicit field away from its grid tolerance.
          for (let i = 0; i < 50; i++) {
            const angle = i * 2.39996, radius = 2.3 + (i % 7) * .22;
            const x = Math.cos(angle) * radius, y = Math.sin(angle) * radius;
            const field = shape.sample(x, y);
            if (Math.abs(field) < .065) continue;
            const hits = new THREE.Raycaster(new THREE.Vector3(x, y, 1), new THREE.Vector3(0, 0, -1)).intersectObject(mesh);
            expect(hits.length > 0, `${variation} ${seconds} at ${x}, ${y}`).toBe(field < 0);
          }
        }
      }
      expect(counts.size).toBeGreaterThan(1);
      expect(lowest).toBeLessThan(-3.1);
    } finally { shape.dispose(); material.dispose(); }
  });

  it('keeps model studies finite, inside the meshing bounds and open at walking height', () => {
    const ids = portalShapeVariants.map(v => v.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const definition of portalShapeVariants) {
      const shape = new PortalMetaballs();
      try {
        for (const wobble of [0, 1, 2.5]) for (const seconds of [0, 13, 47]) {
          shape.update(seconds, 2.7, wobble, definition.id, a => organicPortalRadius(a, seconds, 2.7, wobble));
          expect(shape.contours.length, definition.id).toBeGreaterThan(0);
          for (const loop of shape.contours) for (const p of loop) {
            expect(Number.isFinite(p.x) && Number.isFinite(p.y), definition.id).toBe(true);
            expect(Math.max(Math.abs(p.x), Math.abs(p.y)), definition.id).toBeLessThan(4.7);
          }
          // Body-height sample on the unchanged level walking path.
          expect(shape.sample(0, -1.85), definition.id).toBeLessThan(-.1);
        }
      } finally { shape.dispose(); }
    }
  });
});
