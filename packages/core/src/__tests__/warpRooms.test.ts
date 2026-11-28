import { describe, expect, it } from 'vitest';
import * as THREE from 'three/webgpu';
import registry from '../../../../registry.json';
import type { RegistryFile, WorldContext, RoomCollider } from '../types';
import { catalogForTour } from '../portal/roomTour';
import { routeGates, threshold } from '../portal/roomLayout';
import { carryThroughPortal, crossingYawDelta } from '../engine/portalCrossing';
import { mountWarpRoom, WARP_WALK_RADIUS } from '../rooms/warpRoom';

const catalog = catalogForTour(registry as unknown as RegistryFile, '').worlds;
const hubIds = ['jp-warp-jade', 'jp-warp-amber', 'jp-warp-violet'];
const polished = ['jp-reef', 'jp-jungle-path', 'jp-apartment', 'jp-relay', 'jp-abyss',
  'jp-visage', 'eric-palace-lagoon', 'laser-lab', 'alpine-sled', 'eric-biolum-grove',
  'eric-sun-observatory', 'honey-hood', 'doug-cassette-station', 'frostfire-hollow', 'eric-starlight-pavilion'];

describe('warp junction network', () => {
  it('preserves the fifteen polished rooms in order and inserts a junction after each five', () => {
    expect(catalog.filter(room => !hubIds.includes(room.id)).map(room => room.id)).toEqual(polished);
    hubIds.forEach((id, index) => expect(catalog[(index + 1) * 6 - 1].id).toBe(id));
    const archived = new Set(registry.worlds.filter(room => room.inRotation === false || room.comparisonOnly).map(room => room.id));
    for (const room of catalog) {
      for (const portal of [...routeGates(room.id, catalog), ...(room.portals ?? [])]) {
        expect(archived.has(portal.targetWorldId)).toBe(false);
      }
    }
  });

  it('walking straight across a hub reaches the former next room, forward and backward', () => {
    for (const id of hubIds) {
      const at = catalog.findIndex(room => room.id === id);
      const before = catalog[(at - 1 + catalog.length) % catalog.length];
      const after = catalog[(at + 1) % catalog.length];
      expect(routeGates(before.id, catalog)[1].targetWorldId).toBe(id);
      expect(routeGates(id, catalog)[1].targetWorldId).toBe(after.id);
      expect(routeGates(after.id, catalog)[0].targetWorldId).toBe(id);
      expect(routeGates(id, catalog)[0].targetWorldId).toBe(before.id);
      for (const source of [before.id, id, after.id]) {
        for (const portal of routeGates(source, catalog)) {
          const arrival = threshold(portal.targetSpawnId as 'entrance' | 'exit');
          expect(crossingYawDelta(portal.yaw!, 1, arrival.yaw)).toBeCloseTo(0);
          expect(portal.position[0]).toBe(0);
          expect(portal.position[1]).toBe(0);
        }
      }
    }
  });

  it('side warps connect all hubs reciprocally and land inside the destination doorway', () => {
    for (const id of hubIds) {
      const hub = catalog.find(room => room.id === id)!;
      expect(hub.portals?.map(portal => portal.targetWorldId).sort()).toEqual(hubIds.filter(other => other !== id).sort());
      for (const portal of hub.portals!) {
        const destination = catalog.find(room => room.id === portal.targetWorldId)!;
        const back = destination.portals!.find(p => p.id === portal.targetSpawnId)!;
        expect(back.targetWorldId).toBe(id);
        expect(back.targetSpawnId).toBe(portal.id);
        const arrival = destination.spawns[portal.targetSpawnId!];
        expect(arrival.position).toEqual(back.position);
        const source = new THREE.Vector3(...portal.position);
        const inwardStep = new THREE.Vector3(0, 0, -0.3).applyAxisAngle(new THREE.Vector3(0, 1, 0), portal.yaw!);
        const landed = carryThroughPortal(source.clone().add(inwardStep), source,
          crossingYawDelta(portal.yaw!, 1, arrival.yaw), new THREE.Vector3(...arrival.position));
        expect(Math.abs(landed.x)).toBeCloseTo(35.95);
        expect(landed.z).toBeCloseTo(0);
      }
    }
  });
});

it('mounts independent, level rotundas with clear straight paths and complete cleanup', async () => {
  const mount = async () => {
    const scene = new THREE.Scene();
    const cleanups: Array<() => void> = [];
    let collider!: RoomCollider;
    let height!: (x: number, z: number) => number;
    let yields = 0;
    await mountWarpRoom({ scene, onDispose: fn => cleanups.push(fn), onUpdate: () => {},
      setTerrainHeight: fn => { height = fn; }, setCollider: value => { collider = value; },
      breathe: async () => { yields++; },
    } as Partial<WorldContext> as WorldContext, '#70dfbd', 1);
    return { scene, cleanups, collider, height, yields };
  };
  const a = await mount();
  const b = await mount();
  expect(a.yields).toBeGreaterThan(20);
  for (let z = -36.5; z <= 36.5; z += 0.5) {
    expect(a.height(0, z)).toBe(0);
    expect(a.collider.move([0, 0, z + 0.5], [0, 0, z], 0.35, 1.8)).toEqual([0, z]);
  }
  const [x, z] = a.collider.move([0, 0, 0], [100, 0, 100], 0.35, 1.8);
  expect(Math.hypot(x, z)).toBeCloseTo(WARP_WALK_RADIUS - 0.35);
  a.scene.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(new THREE.Vector3(0, 1.7, 36.25), new THREE.Vector3(0, 0, -1), 0, 72.5);
  expect(ray.intersectObject(a.scene, true)).toHaveLength(0);
  const resources = new Set<THREE.BufferGeometry | THREE.Material>();
  const released = new Set<unknown>();
  a.scene.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return;
    resources.add(object.geometry);
    for (const mat of Array.isArray(object.material) ? object.material : [object.material]) resources.add(mat);
  });
  resources.forEach(resource => resource.addEventListener('dispose', () => released.add(resource)));
  b.scene.traverse(object => { if (object instanceof THREE.Mesh) expect(resources.has(object.geometry)).toBe(false); });
  a.cleanups.forEach(fn => fn());
  expect(released.size).toBe(resources.size);
  expect(a.scene.children).toHaveLength(0);
  expect(b.scene.children.length).toBeGreaterThan(0);
  b.cleanups.forEach(fn => fn());
});
