/**
 * The Singing Dunes drawn with weft, on the device Portalverse shares: one renderer per device, made once and shared
 * by every mount of the room (the room you're in and its portal previews). Each view the engine asks for runs:
 *
 *   once a frame   the wind (wind.ts) read off the clock, the bend field's changed tiles copied into its window round
 *                  the player, the sand field's footprints pressed and settled, the blowing grains stepped
 *   scene          the terrain mesh's rings round this view's eye (terrain.wgsl: the dunes, what was bent into them,
 *                  the sand's look), the blowing grains, then the sky where nothing else is — multisampled (4x) on a
 *                  desktop, the colour resolved into the layer's and the depth (the nearest sample) by a small pass
 *
 * Nothing is loaded: the land, the sky and the sand are all made from functions (dunes.ts / dunes.wgsl), so the room
 * is ready as soon as its pipelines are.
 */
import { Ref, type Kit, type RunEntry, type Texture, type UniformBuffer } from '@ericrius1/weft';
import { WeftLayer } from '@portalverse/core/rooms/weft';
import { activePerformanceProfile } from '@portalverse/core/engine/performanceProfile';
import type { GpuContext, GpuLayerView } from '@portalverse/core/types';
import terrainShader from './shaders/terrain.wgsl';
import backdropShader from './shaders/backdrop.wgsl';
import resolveShader from './shaders/resolve.wgsl';
import plumesShader from './shaders/plumes.wgsl';
import { type BendField, CELL, TILE } from './bend';
import { duneHeight } from './dunes';
import { gustAt, saltation, windAt, windClock, type Wind } from './wind';
import { Sand } from './sand/sand';

export type V3 = [number, number, number];

/** what the room you're in tells the picture each frame (index.ts fills it) */
export interface DuneScene {
  /** the player's feet, or null in a preview */
  feet: V3 | null;
  /** where the sandbending's aimed: the point, the brush's radius, the form (0..), held 0..1 */
  aim: { p: V3; r: number; form: number; held: number; heldFor: number } | null;
  bend: BendField;
  /** sand waves rolling out from a blast */
  waves: { x: number; z: number; r: number; h: number }[];
}

/** the sun: low in the west of the afternoon, ahead and to the left as you arrive (toward it) */
export const SUN_DIR: V3 = (() => { const v: V3 = [-0.45, 0.25, -0.86]; const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; })();
const SUN_COLOR: V3 = [1.0 * 3.5, 0.81 * 3.5, 0.6 * 3.5];
const SKY_FILL: V3 = [0.17, 0.25, 0.44];
/** how far the terrain mesh reaches (m) */
const REACH = 16000;
const MAX_RINGS = 14;
/** the bend field's window on the GPU: cells across (a desktop's 128 m, a phone's 64) */
const BEND_N = { desktop: 512, phone: 256 } as const;

interface Quality { msaa: number; ringQuads: number; previewQuads: number; shadowSteps: number; previewShadowSteps: number; glitter: boolean; bendN: number; grains: number }
const FULL: Quality = { msaa: 4, ringQuads: 256, previewQuads: 128, shadowSteps: 18, previewShadowSteps: 8, glitter: true, bendN: BEND_N.desktop, grains: 40960 };
const LITE: Quality = { msaa: 1, ringQuads: 128, previewQuads: 64, shadowSteps: 9, previewShadowSteps: 4, glitter: true, bendN: BEND_N.phone, grains: 10240 };

class DuneRenderer {
  readonly layer: WeftLayer;
  /** the mount whose state drives the picture (the active one when there is one) */
  scene: DuneScene | null = null;
  readonly kit: Kit;
  readonly q: Quality;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private readonly G: UniformBuffer<any>;
  private readonly scenePass: RunEntry;
  private readonly resolvePass: RunEntry | null = null;
  private msColor: Texture | null = null;
  private msDepth: Texture | null = null;
  private msSize: [number, number] = [0, 0];
  private ringQuads = 256;
  private rings = 10;
  private firstRing = 0;
  private lastTime = Number.NaN;
  wind: Wind = windAt(windClock());
  /** DEV: hold the wind at this speed (m/s) to see and hear it; null: the clock's */
  windOverride: number | null = null;
  /** the sand blowing at the player (0..1.5): the audio and the HUD read it too */
  blowHere = 0;
  // the bend field's window
  private readonly bendTex: Texture;
  private bendOrigin: [number, number] = [Number.NaN, Number.NaN];
  private readonly slotKey: Float64Array;
  private readonly slotVer: Uint32Array;
  private readonly zeros = new Float32Array(TILE * TILE * 2);
  readonly ready: Promise<unknown>;
  /** footprints and what's drawn in the sand (sand/): one per device, kept across mounts */
  readonly sand: Sand;
  private work: RunEntry[] = [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private readonly PU: UniformBuffer<any>;
  private readonly plumeStep: RunEntry;
  private grainFrame = 0;

  constructor(gpu: GpuContext) {
    const lite = activePerformanceProfile().id !== 'desktop';
    this.q = lite ? LITE : FULL;
    this.layer = new WeftLayer(gpu, { near: 0.05, frame: (view) => this.frame(view) });
    const kit = (this.kit = this.layer.kit);
    this.G = kit.uniforms(terrainShader.structs.Globals, 'dunes.globals');
    this.sand = new Sand(kit, lite);

    const n = this.q.bendN;
    this.bendTex = kit.texture({ label: 'dunes.bend', format: 'rg32float', size: [n, n], usage: ['sample', 'copy-dst'] });
    const tiles = n / TILE;
    this.slotKey = new Float64Array(tiles * tiles).fill(Number.NaN);
    this.slotVer = new Uint32Array(tiles * tiles);

    const ms = this.q.msaa > 1;
    if (ms) this.fitMsaa(1, 1);
    const color = ms ? new Ref(() => this.msColor) : this.layer.color;
    const depth = ms ? new Ref(() => this.msDepth) : this.layer.depth;
    const scene = kit.pass({
      label: 'dunes.scene',
      color: [{ target: color, clear: [0, 0, 0, 1], ...(ms ? { resolve: this.layer.color } : {}) }],
      depth: { target: depth, clear: 0 },
      viewport: this.layer.viewport,
      phases: ['opaque', 'sky', 'air'],
    });
    const bind = { G: this.G, bendTex: this.bendTex, sand0Tex: this.sand.tex[0], sand1Tex: this.sand.tex[1] };
    scene.draw(terrainShader, {
      label: 'dunes.terrain', vertex: 'vsTerrain', fragment: 'fsTerrain', bind: bind as never,
      count: () => this.ringQuads * this.ringQuads * 6, instances: () => this.rings - this.firstRing, firstInstance: () => this.firstRing,
      cull: 'back', phase: 'opaque', depthLayer: 'terrain',
    });
    scene.fullscreen(backdropShader, { label: 'dunes.sky', fragment: 'fsSky', bind: bind as never, depthCompare: 'equal', depthWrite: false, phase: 'sky' });
    // ---- sand in the air: stepped once a frame, drawn after the sky (it's seen against it)
    const nG = this.q.grains;
    const pool = kit.storage({ label: 'dunes.grains', size: nG * 32 });
    this.PU = kit.uniforms(plumesShader.structs.PlumeU, 'dunes.grains.u');
    this.plumeStep = kit.compute(plumesShader, { label: 'dunes.grains.step', entry: 'stepPlumes', threads: [nG], bind: { G: this.G, bendTex: this.bendTex, grains: pool, PU: this.PU } as never });
    scene.draw(plumesShader, {
      label: 'dunes.grains', vertex: 'vsPlume', fragment: 'fsPlume', topology: 'triangle-strip', count: 4, instances: nG, cull: 'none',
      blend: 'premultiplied', depthWrite: false, bind: { G: this.G, grainsR: pool, PU: this.PU } as never, phase: 'air',
    });
    this.scenePass = scene;
    const passes: RunEntry[] = [scene];
    if (ms) {
      const resolve = kit.pass({ label: 'dunes.depth', depth: { target: this.layer.depth, clear: false }, viewport: this.layer.viewport });
      resolve.fullscreen(resolveShader, { label: 'dunes.depth.resolve', fragment: 'fsDepth', bind: { msDepth: new Ref(() => this.msDepth) } as never, depthWrite: true, depthCompare: 'always' });
      this.resolvePass = resolve;
      passes.push(resolve);
    }
    this.ready = kit.ready([...passes, ...this.sand.field.computes, this.plumeStep]);
  }

  /** the multisampled targets, the size of the layer's own (resolving writes the whole of it) */
  private fitMsaa(w: number, h: number) {
    if (this.msColor && this.msSize[0] === w && this.msSize[1] === h) return;
    const old = [this.msColor, this.msDepth].filter((t): t is Texture => !!t);
    const s = this.q.msaa;
    this.msColor = this.kit.texture({ label: 'dunes.ms.color', format: 'rgba16float', size: [w, h], samples: s, usage: ['render'] });
    this.msDepth = this.kit.texture({ label: 'dunes.ms.depth', format: 'depth32float', size: [w, h], samples: s, usage: ['render', 'sample'] });
    this.msSize = [w, h];
    if (old.length) setTimeout(() => this.kit.release(...old), 500);
  }

  /** the bend field's changed tiles into its window round (x, z), a few a frame */
  private syncBend(bend: BendField | null, x: number, z: number) {
    const n = this.q.bendN, T = n / TILE;
    const ox = (Math.floor(x / (TILE * CELL)) - T / 2) * TILE, oz = (Math.floor(z / (TILE * CELL)) - T / 2) * TILE;
    this.bendOrigin = [ox, oz];
    let budget = 48;
    const tx0 = ox / TILE, tz0 = oz / TILE;
    for (let j = 0; j < T && budget > 0; j++) {
      for (let i = 0; i < T && budget > 0; i++) {
        const tx = tx0 + i, tz = tz0 + j;
        const sx = ((tx % T) + T) % T, sz = ((tz % T) + T) % T, s = sz * T + sx;
        const k = (tx + 32768) * 65536 + (tz + 32768);
        const t = bend?.tile(tx, tz) ?? null;
        const ver = t ? t.ver : 0;
        if (this.slotKey[s] === k && this.slotVer[s] === ver) continue;
        this.bendTex.write(t ? bend!.texels(t) : this.zeros, { origin: [sx * TILE, sz * TILE], width: TILE, height: TILE, bytesPerRow: TILE * 8 });
        this.slotKey[s] = k;
        this.slotVer[s] = ver;
        budget--;
      }
    }
  }

  /** once an engine frame, before its first view */
  private frameWork(view: GpuLayerView) {
    const S = this.scene;
    this.wind = windAt(windClock());
    if (this.windOverride !== null) this.wind = { ...this.wind, speed: this.windOverride };
    const f = S?.feet ?? [view.cameraPosition[0], 0, view.cameraPosition[2]];
    this.blowHere = saltation(this.wind.speed * gustAt(f[0], f[2], this.wind));
    this.syncBend(S?.bend ?? null, f[0], f[2]);
    this.sand.update(f[0], f[2], Math.min(view.dt, 0.1), this.blowHere);
    const nG = this.q.grains;
    this.PU.set({ counts: [nG, Math.floor(nG * 0.55), Math.floor(nG * 0.88), ++this.grainFrame], step: [Math.min(view.dt, 0.05), 0.06, 0, 0] });
    this.work = [...this.sand.passes(), this.plumeStep];
  }

  private frame(view: GpuLayerView): readonly RunEntry[] {
    const first = view.time !== this.lastTime;
    if (first) {
      this.lastTime = view.time;
      this.frameWork(view);
    }
    const S = this.scene;
    const active = view.mode === 'active';
    if (this.q.msaa > 1) {
      const ct = this.layer.color.get() as Texture | null;
      if (ct) this.fitMsaa(ct.gpu.width, ct.gpu.height);
    }
    // ---- the terrain's rings round this view's eye
    const N = active ? this.q.ringQuads : this.q.previewQuads;
    const S0 = 0.25;
    const rings = Math.min(MAX_RINGS, Math.ceil(Math.log2(REACH / ((N / 2) * S0))) + 1);
    const [ex, ey, ez] = view.cameraPosition;
    const alt = Math.max(0, ey - duneHeight(ex, ez, 4));
    const firstRing = Math.max(0, Math.min(rings - 4, Math.floor(Math.log2(Math.max(1, alt / ((N / 2) * S0 * 0.5))))));
    const centers: number[][] = [];
    let prev: [number, number] = [0, 0];
    for (let k = 0; k < MAX_RINGS; k++) {
      const s = S0 * 2 ** k;
      const cx = Math.round(ex / (2 * s)) * 2 * s, cz = Math.round(ez / (2 * s)) * 2 * s;
      const d = k > 0 ? [(prev[0] - cx) / s, (prev[1] - cz) / s] : [0, 0];
      centers.push([cx, cz, d[0], d[1]]);
      prev = [cx, cz];
    }
    this.ringQuads = N;
    this.rings = rings;
    this.firstRing = firstRing;

    const w = this.wind;
    const aim = active ? S?.aim : null;
    const waves = (S?.waves ?? []).slice(0, 4);
    const [vx, vy, vw, vh] = view.viewport;
    const sv = this.sand.views();
    this.G.set({
      sunDir: [SUN_DIR[0], SUN_DIR[1], SUN_DIR[2], 0.0065],
      sunColor: [SUN_COLOR[0], SUN_COLOR[1], SUN_COLOR[2], 1],
      skyFill: [SKY_FILL[0], SKY_FILL[1], SKY_FILL[2], 1.4e-4],
      wind: [w.dir[0], w.dir[1], w.speed, w.travel],
      windT: [w.time, this.blowHere, view.time, 0],
      clip: [S0, N, rings, firstRing],
      centers,
      quality: [active ? this.q.shadowSteps : this.q.previewShadowSteps, this.q.glitter ? 1 : 0, S?.bend.size ? 1 : 0, active ? 1 : 0],
      aim: aim ? [aim.p[0], aim.p[1], aim.p[2], aim.r] : [0, 0, 0, 0],
      aimInfo: aim ? [aim.form, aim.held, aim.r, aim.heldFor] : [0, 0, 0, 0],
      bendWin: [this.bendOrigin[0], this.bendOrigin[1], CELL, this.q.bendN],
      vp: [vx, vy, vw, vh],
      waves: [0, 1, 2, 3].map((i) => (waves[i] ? [waves[i].x, waves[i].z, waves[i].r, waves[i].h] : [0, 0, 0, 0])),
      eye: [ex, ey, ez, S?.feet ? S.feet[1] : 0],
      sand0: sv[0], sand1: sv[1], sandNow: sv[2],
    });
    const work = first ? this.work : [];
    return this.resolvePass ? [...work, this.scenePass, this.resolvePass] : [...work, this.scenePass];
  }
}

const renderers = new WeakMap<GPUDevice, DuneRenderer>();

/** the dunes' renderer on this device, made on first use */
export function duneRenderer(gpu: GpuContext): DuneRenderer {
  let r = renderers.get(gpu.device);
  if (!r) {
    r = new DuneRenderer(gpu);
    renderers.set(gpu.device, r);
    if (import.meta.env.DEV) (window as unknown as { dunes: DuneRenderer }).dunes = r;
  }
  return r;
}
export type { DuneRenderer };
