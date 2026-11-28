import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import * as THREE from 'three/webgpu';
import registry from '../../../../registry.json';
import type { RegistryFile, WorldContext, RoomCollider } from '../types';
import { catalogForTour } from '../portal/roomTour';
import { routeGates } from '../portal/roomLayout';
import { roomDoors, oppositeDoor, connectedRoomWindow } from '../portal/routeNetwork';
import { carryThroughPortal, crossingYawDelta } from '../engine/portalCrossing';
import { PortalPreviews } from '../engine/PortalPreviews';
import { RoomInstance } from '../engine/RoomInstance';
import { mountWarpRoom, WARP_GATE_RADIUS, WARP_WALK_RADIUS } from '../rooms/warpRoom';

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

  it('every doorway has a reciprocal receiving door, with no warp-to-warp connections', () => {
    for (const room of catalog) {
      for (const door of roomDoors(room.id, catalog)) {
        const back = roomDoors(door.targetWorldId, catalog).find(p => p.id === door.targetSpawnId)!;
        expect(back, `${room.id}:${door.id}`).toBeDefined();
        expect(back.targetWorldId).toBe(room.id);
        expect(back.targetSpawnId).toBe(door.id);
        if (hubIds.includes(room.id)) expect(polished).toContain(door.targetWorldId);
      }
    }
  });

  it('going straight from every door tours all fifteen rooms and returns through its opposite', () => {
    for (const start of catalog) {
      for (const departure of roomDoors(start.id, catalog)) {
        let world = start.id;
        let door = departure.id;
        const states = new Set<string>();
        const visits: string[] = [];
        let last = departure;
        for (let step = 0; step < 50; step++) {
          const state = `${world}:${door}`;
          if (states.has(state)) break;
          states.add(state);
          visits.push(world);
          last = roomDoors(world, catalog).find(p => p.id === door)!;
          world = last.targetWorldId;
          door = oppositeDoor(last.targetSpawnId!)!;
        }
        expect(world).toBe(start.id);
        expect(door).toBe(departure.id);
        expect(last.targetSpawnId).toBe(oppositeDoor(departure.id));
        expect(visits).toHaveLength(21);
        expect(visits.filter(id => polished.includes(id)).sort()).toEqual([...polished].sort());
        for (const id of hubIds) expect(visits.filter(visited => visited === id)).toHaveLength(2);
      }
    }
  });

  it('retains the original polished-room order on the full forward circuit', () => {
    const visits: string[] = [];
    let id = 'jp-reef';
    let door = 'exit';
    for (let i = 0; i < 21; i++) {
      if (polished.includes(id)) visits.push(id);
      const link = roomDoors(id, catalog).find(p => p.id === door)!;
      id = link.targetWorldId;
      door = oppositeDoor(link.targetSpawnId!)!;
    }
    expect(visits).toEqual(polished);
    expect(id).toBe('jp-reef');
    expect(door).toBe('exit');
  });

  it('preloads real connections two steps away rather than old catalog neighbors', () => {
    const window = connectedRoomWindow(catalog, 'jp-warp-jade');
    const direct = window.filter(r => r.distance === 1).map(r => r.id);
    expect(direct.sort()).toEqual(['jp-abyss', 'jp-visage', 'jp-jungle-path', 'jp-apartment'].sort());
    expect(window.map(r => r.id)).not.toContain('jp-warp-jade');
    expect(new Set(window.map(r => r.id)).size).toBe(window.length);
    expect(connectedRoomWindow(catalog, 'jp-jungle-path', 1, 1).map(r => r.id))
      .toEqual(['jp-warp-jade', 'jp-reef']);
  });

  it('uses compact actual doorway anchors for walking, previews, and safe spawn positions', async () => {
    for (const [index, id] of hubIds.entries()) {
      const manifest = catalog.find(room => room.id === id)!;
      const room = await RoomInstance.mount({ manifest,
        mount: ctx => mountWarpRoom(ctx, manifest.accentColor, index + 1),
      }, {} as THREE.WebGPURenderer);
      try {
        const entrance = room.portals.find(p => p.portal.id === 'entrance')!.portal;
        const exit = room.portals.find(p => p.portal.id === 'exit')!.portal;
        expect(entrance.position).toEqual([0, 0, WARP_GATE_RADIUS]);
        expect(exit.position).toEqual([0, 0, -WARP_GATE_RADIUS]);
        expect(entrance.position[2] - exit.position[2]).toBe(24);
        for (const end of ['entrance', 'exit'] as const) {
          const sign = end === 'entrance' ? 1 : -1;
          const anchor = room.portalAnchor(end);
          expect(anchor.position).toEqual([0, 0, sign * WARP_GATE_RADIUS]);
          expect(room.spawn(end).position).toEqual([0, 0, sign * (WARP_GATE_RADIUS - 0.5)]);
          const source = routeGates(end === 'entrance' ? entrance.targetWorldId : exit.targetWorldId, catalog)
            .find(p => p.targetWorldId === id)!;
          const heading = end === 'entrance' ? 0 : Math.PI;
          const delta = crossingYawDelta(source.yaw!, 1, anchor.yaw);
          expect(Math.sin(delta)).toBeCloseTo(0);
          expect(Math.cos(delta)).toBeCloseTo(1);
          const step = new THREE.Vector3(0, 0, -0.3).applyAxisAngle(new THREE.Vector3(0, 1, 0), heading);
          const landed = carryThroughPortal(new THREE.Vector3(...source.position).add(step),
            new THREE.Vector3(...source.position), delta, new THREE.Vector3(...anchor.position));
          expect(landed.z).toBeCloseTo(sign * (WARP_GATE_RADIUS - 0.3));
        }
      } finally { room.dispose(); }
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
  for (let z = -12.5; z <= 12.5; z += 0.5) {
    expect(a.height(0, z)).toBe(0);
    expect(a.collider.move([0, 0, z + 0.5], [0, 0, z], 0.35, 1.8)).toEqual([0, z]);
  }
  const [x, z] = a.collider.move([0, 0, 0], [100, 0, 100], 0.35, 1.8);
  expect(Math.hypot(x, z)).toBeCloseTo(WARP_WALK_RADIUS - 0.35);
  a.scene.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(new THREE.Vector3(0, 1.7, WARP_GATE_RADIUS), new THREE.Vector3(0, 0, -1), 0, WARP_GATE_RADIUS * 2);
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


it('warms and retains the actual four junction neighbors and queues only connected outer rooms', async () => {
  let target: THREE.RenderTarget | null = null;
  const renderer = { coordinateSystem: THREE.WebGPUCoordinateSystem,
    getDrawingBufferSize: (out: THREE.Vector2) => out.set(800, 600),
    getRenderTarget: () => target, setRenderTarget: (next: THREE.RenderTarget | null) => { target = next; },
    render: () => {}, compileAsync: async () => {},
  } as unknown as THREE.WebGPURenderer;
  const loads: string[] = [];
  const previews = new PortalPreviews(renderer, async id => {
    loads.push(id);
    return { manifest: catalog.find(room => room.id === id)!, mount() {} };
  }, { idle: async () => {} });
  const hub = await RoomInstance.mount({ manifest: catalog.find(room => room.id === 'jp-warp-jade')!, mount() {} }, renderer);
  try {
    await previews.syncPinnedForRoom(hub, 1, true);
    for (let i = 0; i < 20; i++) await new Promise(resolve => setTimeout(resolve, 0));
    expect([...loads].sort()).toEqual(['jp-visage', 'jp-abyss', 'jp-jungle-path', 'jp-apartment',
      'eric-palace-lagoon', 'jp-relay', 'jp-reef'].sort());
    for (const id of loads) expect(previews.keeps('jp-warp-jade', id)).toBe(true);
    expect(previews.keeps('jp-warp-jade', 'laser-lab')).toBe(false);
    await previews.prepare('jp-warp-jade');
    const snapshots = (previews as unknown as { snapshots: Map<string, { target: THREE.RenderTarget }> }).snapshots;
    const views = ['entrance', 'exit', 'west', 'east'].map(id => snapshots.get(`jp-warp-jade:${id}`));
    expect(views.every(Boolean)).toBe(true);
    expect(new Set(views.map(view => view!.target)).size).toBe(4);
  } finally { previews.clear(); hub.dispose(); }
});


it('keeps the interactive diagram identical to the actual room network', () => {
  const html = readFileSync(new URL('../../../../docs/diagrams/warp-circuit.html', import.meta.url), 'utf8');
  const data = JSON.parse(html.match(/<script id="wc-data" type="application\/json">(.*?)<\/script>/s)![1]) as Array<{
    id: string; doors: Array<{ id: string; to: string; spawn: string }>;
  }>;
  expect(data.map(room => room.id)).toEqual(catalog.map(room => room.id));
  for (const room of data) {
    expect(room.doors).toEqual(roomDoors(room.id, catalog).map(portal => ({
      id: portal.id, to: portal.targetWorldId, spawn: portal.targetSpawnId,
    })));
  }
});
