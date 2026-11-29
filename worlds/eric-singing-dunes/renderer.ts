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
import { Camera, Ref, type Kit, type RenderPass, type RunEntry, type StorageBuffer, type Texture, type UniformBuffer } from '@ericrius1/weft';
import { WeftLayer } from '@portalverse/core/rooms/weft';
import { activePerformanceProfile } from '@portalverse/core/engine/performanceProfile';
import type { GpuContext, GpuLayerView } from '@portalverse/core/types';
import terrainShader from './shaders/terrain.wgsl';
import backdropShader from './shaders/backdrop.wgsl';
import resolveShader from './shaders/resolve.wgsl';
import plumesShader from './shaders/plumes.wgsl';
import ruinsShader from './shaders/ruins.wgsl';
import { breathe } from '@portalverse/core/rooms/kit';
import { RUIN } from './ruins';
import { type BendField, CELL, TILE } from '@ericrius1/loom/sand/bend';
import { SandMarks } from '@ericrius1/loom/sand/marks';
import { BlownSand } from '@ericrius1/loom/sand/blown';
import { duneHeight } from './dunes';
import { gustAt, saltation, windAt, windClock, type Wind } from './wind';

import { SKY_FILL, SUN_COLOR, SUN_DIR, type V3 } from './light';

export type { V3 };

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

/** how far the terrain mesh reaches (m) */
const REACH = 16000;
const MAX_RINGS = 14;
/** the bend field's window on the GPU: cells across (a desktop's 128 m, a phone's 64) */
const BEND_N = { desktop: 512, phone: 256 } as const;

interface Quality { msaa: number; ringQuads: number; previewQuads: number; shadowSteps: number; previewShadowSteps: number; glitter: boolean; bendN: number; grains: number; ruinShadow: number; shafts: number }
const FULL: Quality = { msaa: 4, ringQuads: 256, previewQuads: 128, shadowSteps: 18, previewShadowSteps: 8, glitter: true, bendN: BEND_N.desktop, grains: 40960, ruinShadow: 3072, shafts: 1 };
const LITE: Quality = { msaa: 1, ringQuads: 128, previewQuads: 64, shadowSteps: 9, previewShadowSteps: 4, glitter: true, bendN: BEND_N.phone, grains: 10240, ruinShadow: 1536, shafts: 0.8 };
/** the ruins' sun-shadow's reach either side of them (m): the tower's shadow runs ~100 m at this sun */
const RUIN_SHADOW_HALF = 100;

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
  readonly sand: SandMarks;
  private work: RunEntry[] = [];
  private readonly blown: BlownSand;
  // the ruins: their mesh (built once a session), the sun's shadow of them baked once
  private ruinV: StorageBuffer | null = null;
  private ruinI: StorageBuffer | null = null;
  private ruinCount = 0;
  private readonly ruinShadowTex: Texture;
  private readonly ruinShadowPass: RenderPass;
  private ruinBaked = false;
  private ruinBakeQueued = false;
  private readonly ruinCam = new Camera();

  constructor(gpu: GpuContext) {
    const lite = activePerformanceProfile().id !== 'desktop';
    this.q = lite ? LITE : FULL;
    this.layer = new WeftLayer(gpu, { near: 0.05, frame: (view) => this.frame(view) });
    const kit = (this.kit = this.layer.kit);
    this.G = kit.uniforms(terrainShader.structs.Globals, 'dunes.globals');
    this.sand = new SandMarks(kit, lite);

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
    // ---- the ruins' sun shadow: an orthographic view from the sun over them, baked once their mesh is up
    this.ruinShadowTex = kit.texture({ label: 'dunes.ruins.shadow', format: 'depth32float', size: [this.q.ruinShadow, this.q.ruinShadow], usage: ['render', 'sample'] });
    const rc = this.ruinCam;
    rc.ortho = { halfWidth: RUIN_SHADOW_HALF, halfHeight: RUIN_SHADOW_HALF };
    rc.near = 1;
    rc.far = 700;
    const mid: V3 = [RUIN.x, RUIN.floor + 8, RUIN.z];
    rc.lookAt([mid[0] + SUN_DIR[0] * 300, mid[1] + SUN_DIR[1] * 300, mid[2] + SUN_DIR[2] * 300], mid);
    const ruinView = kit.view(rc, [this.q.ruinShadow, this.q.ruinShadow], 'dunes.ruins.sun');
    ruinView.update(true);
    this.ruinShadowPass = kit.pass({ label: 'dunes.ruins.shadow', view: ruinView, depth: { target: this.ruinShadowTex, clear: 0 } });
    const noVerts = kit.storage({ label: 'dunes.ruins.none', size: 48 * 3 });
    const noIdx = kit.storage({ label: 'dunes.ruins.noidx', size: 12, usage: ['index', 'copy-dst'] });
    const ruinVerts = new Ref(() => this.ruinV ?? noVerts);
    const ruinIdx = { buffer: new Ref(() => this.ruinI ?? noIdx), format: 'uint32' as const };
    this.ruinShadowPass.draw(ruinsShader, { label: 'dunes.ruins.shadow', vertex: 'vsRuinShadow', fragment: null, indices: ruinIdx, bind: { ruinVerts } as never, count: () => this.ruinCount, enabled: () => this.ruinCount > 0, cull: 'none' });

    const bind = { G: this.G, bendTex: this.bendTex, ruinShadow: this.ruinShadowTex };
    scene.draw(terrainShader, {
      label: 'dunes.terrain', vertex: 'vsTerrain', fragment: 'fsTerrain', bind: { ...bind, ...this.sand.bind() } as never,
      count: () => this.ringQuads * this.ringQuads * 6, instances: () => this.rings - this.firstRing, firstInstance: () => this.firstRing,
      cull: 'back', phase: 'opaque', depthLayer: 'terrain',
    });
    scene.draw(ruinsShader, {
      label: 'dunes.ruins', vertex: 'vsRuin', fragment: 'fsRuin', indices: ruinIdx, bind: { ...bind, ruinVerts } as never,
      count: () => this.ruinCount, enabled: () => this.ruinCount > 0, cull: 'back', phase: 'opaque', depthLayer: 'base',
    });
    scene.fullscreen(backdropShader, { label: 'dunes.sky', fragment: 'fsSky', bind: bind as never, depthCompare: 'equal', depthWrite: false, phase: 'sky' });
    // ---- sand in the air: stepped once a frame, drawn after the sky (it's seen against it)
    // (the hopping grains a shimmer near your feet, not streaks: real ones are a fraction of a millimetre)
    this.blown = new BlownSand(kit, plumesShader, bind, { count: this.q.grains, label: 'dunes.grains', look: [0.3, 1, 1, 0.55] });
    this.blown.draw(scene, { phase: 'air', label: 'dunes.grains' });
    this.scenePass = scene;
    const passes: RunEntry[] = [scene];
    if (ms) {
      const resolve = kit.pass({ label: 'dunes.depth', depth: { target: this.layer.depth, clear: false }, viewport: this.layer.viewport });
      resolve.fullscreen(resolveShader, { label: 'dunes.depth.resolve', fragment: 'fsDepth', bind: { msDepth: new Ref(() => this.msDepth) } as never, depthWrite: true, depthCompare: 'always' });
      this.resolvePass = resolve;
      passes.push(resolve);
    }
    this.ready = kit.ready([...passes, ...this.sand.field.computes, this.blown.step]);
    void this.loadRuins();
  }

  /** the ruins' mesh built (in stages), uploaded in 1 MiB slices with a breath between, then their shadow baked */
  private async loadRuins() {
    const { buildRuins } = await import('./ruinsMesh');
    const m = await buildRuins(breathe);
    const kit = this.kit;
    const v = kit.storage({ label: 'dunes.ruins.verts', size: m.vertices.byteLength, usage: ['storage', 'copy-dst'] });
    const i = kit.storage({ label: 'dunes.ruins.idx', size: m.indices.byteLength, usage: ['index', 'copy-dst'] });
    for (const [buf, arr] of [[v, m.vertices], [i, m.indices]] as const) {
      const bytes = new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength);
      for (let at = 0; at < bytes.byteLength; at += 1 << 20) {
        buf.write(bytes.subarray(at, Math.min(bytes.byteLength, at + (1 << 20))), at);
        await breathe();
      }
    }
    this.ruinV = v;
    this.ruinI = i;
    this.ruinCount = m.count;
    await kit.ready([this.ruinShadowPass]);
    this.ruinBakeQueued = true;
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
        // (an empty tile onto a slot already empty: nothing to send)
        if (ver === 0 && this.slotVer[s] === 0) { this.slotKey[s] = k; continue; }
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
    this.blown.update(view.dt, S?.feet ?? [view.cameraPosition[0], view.cameraPosition[1], view.cameraPosition[2]], view.time);
    this.work = [...this.sand.passes(), this.blown.step];
    if (this.ruinBakeQueued) {
      // (the ruins' shadow, once: nothing there moves, the sun included)
      this.ruinBakeQueued = false;
      this.work.push(this.ruinShadowPass);
      this.ruinBaked = true;
    }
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
    const groundY = duneHeight(ex, ez, 4) + (S?.bend.heightAt(ex, ez) ?? 0);
    const alt = Math.max(0, ey - groundY);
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
    this.G.set({
      sunDir: [SUN_DIR[0], SUN_DIR[1], SUN_DIR[2], 0.0065],
      ruinVP: Array.from(this.ruinCam.viewProj),
      ruinInfo: [this.ruinBaked ? 1 : 0, this.q.shafts, 0, 0],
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
      eye: [ex, ey, ez, groundY],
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
