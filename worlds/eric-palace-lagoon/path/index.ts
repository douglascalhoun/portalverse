import { Ref, type StorageBuffer } from '@ericrius1/weft';
import type { RoomEnv, RoomFeature, FrameState } from '../env';
import { pathMesh } from '../preload';
import pathShader from './path.wgsl';

const ADD = {
  color: { srcFactor: 'one', dstFactor: 'one', operation: 'add' },
  alpha: { srcFactor: 'zero', dstFactor: 'one', operation: 'add' },
} as const;

/**
 * The Palace Lagoon's boardwalk over the reflecting cove and trippy ascending celestial sky-path
 * into the dome-roof portal, registered as a weft RoomFeature so it casts shadows, mirrors in the
 * lagoon, and receives sunset-to-night + projection-mapping lighting.
 *
 * Its mesh is built in a worker (preload.ts, path/mesh.worker.ts) and arrives after the draws are declared: until
 * then they're bound to placeholders and draw nothing.
 */
export function createPathway(env: RoomEnv): RoomFeature {
  const { kit, scene, refl, shadow, world, projection } = env;
  let vb: StorageBuffer | null = null;
  let ib: StorageBuffer | null = null;
  let halos: StorageBuffer | null = null;
  let count = 0;
  let lanternCount = 0;
  const none = kit.storage({ label: 'lagoon.path.none', size: 32 * 3 });
  const noIdx = kit.storage({ label: 'lagoon.path.noidx', size: 12, usage: ['index', 'copy-dst'] });
  const verts = new Ref(() => vb ?? none);
  const halosRef = new Ref(() => halos ?? none);
  const on = () => count > 0;
  const halosOn = () => lanternCount > 0;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const params = kit.uniforms(pathShader.structs.PathUniforms, 'lagoon.path.params');
  params.set({ player: [0, -1000, 0, 0], meta: [0, 0, 0, 0] });

  const indices = { buffer: new Ref(() => ib ?? noIdx), format: 'uint32' as const };
  const bind = { ...world, ...projection.bindings, verts, P: params, halos: halosRef };
  const haloBind = { ...world, P: params, halos: halosRef };

  const draws: Array<{ ready(): Promise<unknown> }> = [];
  draws.push(shadow.draw(pathShader, {
    label: 'lagoon.path.shadow',
    vertex: 'vsShadow',
    fragment: null,
    indices,
    bind: { verts },
    count: () => count,
    cull: 'none',
    enabled: on,
  }));

  for (const [pass, tag] of [[refl, 'refl'], [scene, 'main']] as const) {
    draws.push(pass.draw(pathShader, {
      label: `lagoon.path.${tag}`,
      vertex: 'vs',
      fragment: 'fs',
      indices,
      bind,
      count: () => count,
      cull: 'none',
      phase: 'opaque',
      depthLayer: 'detail',
      enabled: on,
    }));
    draws.push(pass.draw(pathShader, {
      label: `lagoon.path.halos.${tag}`,
      vertex: 'vsHalo',
      fragment: 'fsHalo',
      bind: haloBind,
      count: 6,
      instances: () => lanternCount,
      cull: 'none',
      depthWrite: false,
      blend: ADD,
      phase: 'glow',
      enabled: halosOn,
    }));
  }

  // (should the worker fail, it's built here instead: slower, but the walk to the dome is the room)
  const arrived = pathMesh.take().then(mesh => mesh ?? import('./mesh').then(m => m.buildPathMesh())).then(mesh => {
    vb = kit.storage({ label: 'lagoon.path.verts', size: mesh.verts.byteLength, usage: ['storage', 'copy-dst'], data: new Uint8Array(mesh.verts) });
    ib = kit.storage({ label: 'lagoon.path.idx', size: mesh.indices.byteLength, usage: ['index', 'copy-dst'], data: mesh.indices });
    const haloData = new Float32Array(Math.max(1, mesh.lanterns.length) * 8);
    mesh.lanterns.forEach((l, i) => {
      haloData.set([l.pos[0], l.pos[1], l.pos[2], l.phase, l.tint[0], l.tint[1], l.tint[2], l.scale], i * 8);
    });
    halos = kit.storage({ label: 'lagoon.path.halos', size: haloData.byteLength, usage: ['storage', 'copy-dst'], data: haloData });
    lanternCount = mesh.lanterns.length;
    count = mesh.count;
  });

  return {
    ready: Promise.all([arrived, ...draws.map(d => d.ready())]).then(() => undefined),
    frame(state: FrameState): void {
      const pl = state.player;
      params.set({
        player: pl ? [pl[0], pl[1], pl[2], 1] : [0, -1000, 0, 0],
        meta: [lanternCount, 0, 0, 0],
      });
    },
  };
}
