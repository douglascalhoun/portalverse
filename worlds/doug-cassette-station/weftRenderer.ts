/**
 * Lonely Midnight Tokyo rendered 100% natively on `@ericrius1/weft` (Portalverse's shared WebGPU layer):
 * - ZERO Three.js meshes, ZERO GLB fetches, ZERO per-frame CPU particle loops!
 * - 1 single WebGPU render pass (`midnight.scene`) with ONLY 6 total GPU draw calls:
 *     1. `street`  — 6-vertex wet neon crosswalk & perpendicular boulevard with physical subway stairwell cutouts
 *     2. `city`    — entire 4-level walk-through alley maze, 10 stairs, Tokyo Underground Subway, bars, shops,
 *                    2F/3F sky-catwalks, 4F Lo-Fi Rooftop Bar, 3 arcade bodies & sculpted outer Neo-Tokyo skyline
 *     3. `posters` — all 28 UV-mapped Tokyo lo-fi posters & spray-paint graffiti murals from 1 512×512 sRGB atlas
 *     4. `dynamic` — moving 3-car Subway Train, moving Electro-Streetcar (with Block 32 wireframe dissolve),
 *                    spinning rooftop vinyl, 8 hidden cats with swishing tails, 3 live CRT screens & Block 32 glitch cage
 *     5. `sky`     — fullscreen Neon Dead-Channel Static Sky (shaded only on uncovered sky pixels via depth==0)
 *     6. `rain`    — 100% GPU-instanced midnight rain streaks (auto-hidden underground & in portal previews!)
 */
import type { Kit, RunEntry, UniformBuffer } from '@ericrius1/weft';
import { WeftLayer } from '@portalverse/core/rooms/weft';
import { activePerformanceProfile } from '@portalverse/core/engine/performanceProfile';
import type { GpuContext, GpuLayerView } from '@portalverse/core/types';
import streetShader from './shaders/street.wgsl';
import cityShader from './shaders/city.wgsl';
import postersShader from './shaders/posters.wgsl';
import skyShader from './shaders/sky.wgsl';
import rainShader from './shaders/rain.wgsl';
import {
  createPosterGraffitiCanvas,
  getMidnightWeftSceneData,
  type FlatMesh,
} from './weftMesh';
import type { SolidBox, SolidCylinder } from './terrain';

export interface MidnightWeftState {
  elapsed: number;
  playerPos: [number, number, number];
  inSubway: boolean;
  trolleyX: number;
  trolleyVisible: boolean;
  trolleySolidOp: number;
  trolleyWireOp: number;
  subwayX: number;
  subwayVisible: boolean;
  subwayDoorOpen: number;
  rippleOrigin: [number, number];
  rippleAge: number;
  demat01: number;
  dematFlash: number;
  fogDensity: number;
}

const ALPHA_BLEND = {
  color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha', operation: 'add' },
  alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' },
} as const;

class MidnightWeftRenderer {
  readonly layer: WeftLayer;
  readonly kit: Kit;
  readonly ready: Promise<unknown>;
  readonly solids: { boxes: SolidBox[]; cylinders: SolidCylinder[] };
  scene: MidnightWeftState | null = null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private readonly G: UniformBuffer<any>;
  private readonly scenePass: RunEntry;
  private readonly maxRain: number;

  constructor(gpu: GpuContext) {
    const lite = activePerformanceProfile().id !== 'desktop';
    this.maxRain = lite ? 192 : 512;

    this.layer = new WeftLayer(gpu, { near: 0.08, frame: view => this.frame(view) });
    const kit = (this.kit = this.layer.kit);
    this.G = kit.uniforms(streetShader.structs.Globals, 'midnight.globals');

    const data = getMidnightWeftSceneData();
    this.solids = data.solids;

    const uploadMesh = (mesh: FlatMesh, label: string) => {
      const vb = kit.storage({ label: `${label}.verts`, size: Math.max(16, mesh.vertices.byteLength), usage: ['storage', 'copy-dst'] });
      const ib = kit.storage({ label: `${label}.idx`, size: Math.max(16, mesh.indices.byteLength), usage: ['index', 'copy-dst'] });
      vb.write(mesh.vertices);
      ib.write(mesh.indices);
      return { vb, ib, count: mesh.count };
    };

    const cityBuf = uploadMesh(data.city, 'midnight.city');
    const posterBuf = uploadMesh(data.posters, 'midnight.posters');
    const dynBuf = uploadMesh(data.dynamic, 'midnight.dynamic');

    // Single 512x512 sRGB Artistic Tokyo Poster & Street Graffiti Atlas uploaded straight to GPU!
    const posterCanvas = createPosterGraffitiCanvas();
    const posterAtlas = kit.texture({
      label: 'midnight.posters.atlas',
      format: 'rgba8unorm-srgb',
      size: [512, 512],
      usage: ['sample', 'copy-dst', 'render'],
    });
    posterAtlas.writeImage(posterCanvas);

    // ONE single WebGPU render pass drawing the entire 4-elevation Midnight Tokyo world!
    const pass = kit.pass({
      label: 'midnight.scene',
      color: [{ target: this.layer.color, clear: [0.014, 0.02, 0.042, 1] }],
      depth: { target: this.layer.depth, clear: 0 },
      viewport: this.layer.viewport,
      phases: ['opaque', 'sky', 'alpha'],
    });

    // 1. Rain-slicked wet neon street, zebra crosswalk & 4 physical subway stairwell cutouts
    pass.draw(streetShader, {
      label: 'midnight.street',
      vertex: 'vsStreet',
      fragment: 'fsStreet',
      bind: { G: this.G } as never,
      count: 6,
      cull: 'none',
      phase: 'opaque',
      depthLayer: 'terrain',
    });

    // 2. Static 4-level city maze, Tokyo Underground Subway, bars, shops, 10 stairs, rooftop bar & skyline
    pass.draw(cityShader, {
      label: 'midnight.city',
      vertex: 'vsCity',
      fragment: 'fsCity',
      indices: { buffer: cityBuf.ib, format: 'uint32' },
      bind: { G: this.G, cityVerts: cityBuf.vb } as never,
      count: cityBuf.count,
      cull: 'back',
      phase: 'opaque',
      depthLayer: 'base',
    });

    // 3. All 28 UV-mapped Tokyo lo-fi posters & spray-paint street graffiti murals
    pass.draw(postersShader, {
      label: 'midnight.posters',
      vertex: 'vsPoster',
      fragment: 'fsPoster',
      indices: { buffer: posterBuf.ib, format: 'uint32' },
      bind: { G: this.G, posterVerts: posterBuf.vb, posterAtlas } as never,
      count: posterBuf.count,
      cull: 'none',
      phase: 'opaque',
      depthLayer: 'decal',
    });

    // 4. GPU-animated subway train, streetcar (+ Block 32 dissolve), vinyl, 8 hidden cats, 3 CRTs & glitch cage
    pass.draw(cityShader, {
      label: 'midnight.dynamic',
      vertex: 'vsDynamic',
      fragment: 'fsDynamic',
      indices: { buffer: dynBuf.ib, format: 'uint32' },
      bind: { G: this.G, dynVerts: dynBuf.vb } as never,
      count: dynBuf.count,
      cull: 'none',
      phase: 'opaque',
      depthLayer: 'detail',
    });

    // 5. Fullscreen Neon Dead-Channel Static Sky (shaded only on uncovered sky pixels where depth == 0)
    pass.fullscreen(skyShader, {
      label: 'midnight.sky',
      fragment: 'fsSky',
      bind: { G: this.G } as never,
      depthCompare: 'equal',
      depthWrite: false,
      phase: 'sky',
    });

    // 6. 100% GPU-instanced midnight rain streaks (0 CPU loops, auto-hidden underground & in previews!)
    pass.draw(rainShader, {
      label: 'midnight.rain',
      vertex: 'vsRain',
      fragment: 'fsRain',
      bind: { G: this.G } as never,
      count: 6,
      instances: this.maxRain,
      cull: 'none',
      depthWrite: false,
      blend: ALPHA_BLEND,
      phase: 'alpha',
    });

    this.scenePass = pass;
    this.ready = kit.ready([pass]);
  }

  private frame(view: GpuLayerView): readonly RunEntry[] {
    const s = this.scene;
    const active = view.mode === 'active';
    const elapsed = s ? s.elapsed : view.time;

    this.G.set({
      timeRain: [elapsed, 0.9, 0.64, active ? 1 : 0],
      player: s
        ? [s.playerPos[0], s.playerPos[1], s.playerPos[2], s.inSubway ? 1 : 0]
        : [view.cameraPosition[0], view.cameraPosition[1], view.cameraPosition[2], view.cameraPosition[1] < -1.2 ? 1 : 0],
      trolley: s
        ? [s.trolleyX, s.trolleyVisible ? 1 : 0, s.trolleySolidOp, s.trolleyWireOp]
        : [12, 1, 1, 0],
      subway: s
        ? [s.subwayX, s.subwayVisible ? 1 : 0, s.subwayDoorOpen, 0]
        : [0, 1, 1, 0],
      ripple: s
        ? [s.rippleOrigin[0], s.rippleOrigin[1], s.rippleAge, active && !s.inSubway ? this.maxRain : 0]
        : [999, 999, 10, 0],
      glitch: s
        ? [s.demat01, s.dematFlash, s.fogDensity, 0]
        : [0, 0, 0.0155, 0],
    });

    return [this.scenePass];
  }
}

const renderers = new WeakMap<GPUDevice, MidnightWeftRenderer>();

/** Singleton Weft renderer per shared GPUDevice (reused cleanly across room mounts & portal previews). */
export function midnightWeftRenderer(gpu: GpuContext): MidnightWeftRenderer {
  let r = renderers.get(gpu.device);
  if (!r) {
    r = new MidnightWeftRenderer(gpu);
    renderers.set(gpu.device, r);
  }
  return r;
}

export type { MidnightWeftRenderer };
