import { describe, expect, it } from 'vitest';
import * as THREE from 'three/webgpu';
import { uniform } from 'three/tsl';
import { WARP_GALAXY_VIEWS, WARP_GATE_RADIUS, WARP_WALK_RADIUS } from '../../warpRoom';
import { warpDefaults } from '../../warpTuning';
import { variants } from './index';
import { getGalaxyAtlasPixels } from './galaxyAtlas';
import { GEMINI_FLOOR_MAX_RADIUS, followPlayerStrict, type GeminiPlayerFieldState } from './shared';
import { AETHER_DECK_LAYOUT } from './galaxyVolumetric3D';

const noopBreathe = async () => {};

describe('gemini warp variants', () => {
  it('exports substantively distinct gemini-prefixed variant definitions', () => {
    expect(variants.length).toBeGreaterThanOrEqual(2);
    const ids = variants.map(v => v.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const v of variants) {
      expect(v.id.startsWith('gemini-')).toBe(true);
      expect(v.label.trim().length).toBeGreaterThan(3);
      expect(v.description.trim().length).toBeGreaterThan(20);
    }
  });

  it('synthesizes a rich non-empty NGC 4536 procedural atlas with organic edge falloff', async () => {
    let yields = 0;
    const atlas = await getGalaxyAtlasPixels(async () => { yields++; });
    expect(atlas.size).toBe(512);
    expect(atlas.disk.length).toBe(512 * 512 * 4);
    expect(atlas.dust.length).toBe(512 * 512 * 4);

    // Corner pixel outside the disk footprint must be strictly zeroed in all active channels.
    expect(atlas.disk[0]).toBe(0);
    expect(atlas.disk[1]).toBe(0);
    expect(atlas.disk[2]).toBe(0);
    expect(atlas.disk[3]).toBe(0);
    expect(atlas.dust[0]).toBe(0);

    // Center pixel must contain a strong warm starburst core.
    const mid = (256 * 512 + 256) * 4;
    expect(atlas.disk[mid + 1]).toBeGreaterThan(180);

    // Verify all 4 disk channels and 3 dust channels have meaningful non-zero dynamic range.
    const maxDisk = [0, 0, 0, 0];
    const maxDust = [0, 0, 0];
    for (let i = 0; i < atlas.disk.length; i += 4) {
      for (let c = 0; c < 4; c++) if (atlas.disk[i + c] > maxDisk[c]) maxDisk[c] = atlas.disk[i + c];
      for (let c = 0; c < 3; c++) if (atlas.dust[i + c] > maxDust[c]) maxDust[c] = atlas.dust[i + c];
    }
    expect(maxDisk[0]).toBeGreaterThan(150);
    expect(maxDisk[1]).toBeGreaterThan(200);
    expect(maxDisk[2]).toBeGreaterThan(150);
    expect(maxDisk[3]).toBeGreaterThan(150);
    expect(maxDust[0]).toBeGreaterThan(150);
    expect(maxDust[1]).toBeGreaterThan(140);
    expect(maxDust[2]).toBeGreaterThan(100);
    expect(yields).toBeGreaterThanOrEqual(0);
  });

  it('tracks the active player instantaneously with zero lag and fades presence only on flight or preview', () => {
    const state: GeminiPlayerFieldState = { x: 0, z: 0, presence: 0, elapsed: 0 };
    followPlayerStrict(state, new THREE.Vector3(7.5, 0, -4.2), 1 / 60);
    expect(state.x).toBe(7.5);
    expect(state.z).toBe(-4.2);

    for (let i = 0; i < 120; i++) followPlayerStrict(state, new THREE.Vector3(7.5, 0, -4.2), 1 / 60);
    expect(state.presence).toBeGreaterThan(0.99);

    // Instant teleport updates X/Z on the very next tick with zero wake.
    followPlayerStrict(state, new THREE.Vector3(-9.25, 0, 8.75), 1 / 60);
    expect(state.x).toBe(-9.25);
    expect(state.z).toBe(8.75);

    // Ascending in flight fades presence cleanly to 0.
    for (let i = 0; i < 120; i++) followPlayerStrict(state, new THREE.Vector3(-9.25, 8.0, 8.75), 1 / 60);
    expect(state.presence).toBeLessThan(0.01);

    // Preview mode (null player) fades presence cleanly to 0.
    state.presence = 1;
    for (let i = 0; i < 60; i++) followPlayerStrict(state, null, 1 / 60);
    expect(state.presence).toBe(0);
  });

  for (const variant of variants) {
    describe(variant.id, () => {
      it('enforces r <= 14 floor bounds, clear eye-height portal sightlines, and full disposal/isolation', async () => {
        const clockA = uniform(0);
        const clockB = uniform(0);
        let yieldsA = 0;
        const a = await variant.create({
          accent: '#70dfbd',
          view: WARP_GALAXY_VIEWS[1],
          radius: 16, // Intentionally pass 16 to verify strict clamping to radius 14.
          gateRadius: WARP_GATE_RADIUS,
          clock: clockA,
          breathe: async () => { yieldsA++; },
        });
        const b = await variant.create({
          accent: '#efc276',
          view: WARP_GALAXY_VIEWS[2],
          radius: WARP_WALK_RADIUS,
          gateRadius: WARP_GATE_RADIUS,
          clock: clockB,
          breathe: noopBreathe,
        });

        expect(yieldsA).toBeGreaterThanOrEqual(1);
        expect(a.backgroundNode).toBeTruthy();
        expect(b.backgroundNode).toBeTruthy();

        // Find the floor mesh (has userData.glow) and verify strict radius <= 14 and translucent blending.
        let floorMesh: THREE.Mesh | null = null;
        a.root.traverse(obj => {
          if (obj instanceof THREE.Mesh && obj.userData.glow) floorMesh = obj;
        });
        expect(floorMesh).not.toBeNull();
        const fMesh = floorMesh!;
        const fMat = fMesh.material as THREE.Material;
        expect(fMat.transparent).toBe(true);
        expect(fMat.depthWrite).toBe(false);
        expect(fMat.blending).toBe(THREE.NormalBlending);
        const pos = fMesh.geometry.getAttribute('position');
        for (let i = 0; i < pos.count; i++) {
          expect(Math.hypot(pos.getX(i), pos.getZ(i))).toBeLessThanOrEqual(GEMINI_FLOOR_MAX_RADIUS + 1e-5);
        }

        // Verify horizontal eye-height passage between all 4 portals at +-12 m is completely unobstructed.
        a.root.updateMatrixWorld(true);
        const rayZ = new THREE.Raycaster(
          new THREE.Vector3(0, 1.7, WARP_GATE_RADIUS),
          new THREE.Vector3(0, 0, -1),
          0,
          WARP_GATE_RADIUS * 2,
        );
        const rayX = new THREE.Raycaster(
          new THREE.Vector3(WARP_GATE_RADIUS, 1.7, 0),
          new THREE.Vector3(-1, 0, 0),
          0,
          WARP_GATE_RADIUS * 2,
        );
        expect(rayZ.intersectObject(a.root, true)).toHaveLength(0);
        expect(rayX.intersectObject(a.root, true)).toHaveLength(0);

        // Exercise update & settings transitions including full zero-opacity hide and preview null player.
        a.setSettings({ ...warpDefaults, opacityDefault: 0, opacityActive: 0 });
        a.update(new THREE.Vector3(3, 0, -2), 1 / 60);
        expect((fMesh.userData.glow as GeminiPlayerFieldState).x).toBe(3);
        expect((fMesh.userData.glow as GeminiPlayerFieldState).z).toBe(-2);
        a.setSettings({ ...warpDefaults, opacityDefault: 0.12, opacityActive: 0.65 });
        a.update(null, 1 / 60);

        // Verify per-instance GPU resource isolation and complete disposal on `a`.
        const resourcesA = new Set<THREE.BufferGeometry | THREE.Material>();
        const releasedA = new Set<unknown>();
        a.root.traverse(obj => {
          if (obj instanceof THREE.Mesh || obj instanceof THREE.Sprite) {
            resourcesA.add(obj.geometry);
            for (const m of Array.isArray(obj.material) ? obj.material : [obj.material]) {
              resourcesA.add(m);
            }
          }
        });
        expect(resourcesA.size).toBeGreaterThanOrEqual(2);
        resourcesA.forEach(res => res.addEventListener('dispose', () => releasedA.add(res)));

        b.root.traverse(obj => {
          if (obj instanceof THREE.Mesh || obj instanceof THREE.Sprite) {
            expect(resourcesA.has(obj.geometry)).toBe(false);
            for (const m of Array.isArray(obj.material) ? obj.material : [obj.material]) {
              expect(resourcesA.has(m)).toBe(false);
            }
          }
        });

        a.dispose();
        expect(releasedA.size).toBe(resourcesA.size);
        b.dispose();
      });

      it('keeps all 3D overhead galaxy meshes well above portals and inside mobile-lite cameraFar (200 m)', async () => {
        for (const view of Object.values(WARP_GALAXY_VIEWS)) {
          const instance = await variant.create({
            accent: '#bca1ef',
            view,
            radius: WARP_WALK_RADIUS,
            gateRadius: WARP_GATE_RADIUS,
            clock: uniform(0),
            breathe: noopBreathe,
          });
          instance.root.updateMatrixWorld(true);
          const v = new THREE.Vector3();
          instance.root.traverse(obj => {
            if (!(obj instanceof THREE.Mesh) || obj.userData.glow) return;
            const pos = obj.geometry.getAttribute('position');
            for (let i = 0; i < pos.count; i++) {
              v.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld);
              expect(v.y).toBeGreaterThan(14);
              // Furthest point from any spot on the 14 m walkable disc stays within 200 m far plane.
              expect(v.length() + WARP_WALK_RADIUS).toBeLessThan(200);
            }
          });
          instance.dispose();
        }
      });
    });
  }

  it('spaces Aether Vortex 3D galaxy decks across a 31 m depth span for true translation parallax', () => {
    expect(AETHER_DECK_LAYOUT.outerHalo.distance - AETHER_DECK_LAYOUT.starburstDeck.distance).toBeGreaterThanOrEqual(30);
    expect(AETHER_DECK_LAYOUT.coreArms.distance - AETHER_DECK_LAYOUT.dustPlane.distance).toBeGreaterThanOrEqual(10);
  });
});
