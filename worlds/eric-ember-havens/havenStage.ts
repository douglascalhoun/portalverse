import { SerialCompiler, type Kit, type Texture } from '@ericrius1/weft';
import { projectionToLens, weftKit } from '@portalverse/core/rooms/weft';
import { setWeftProjection } from '@portalverse/core/rooms/weftProjection';
import type { GpuContext, GpuLayer, GpuLayerResult, GpuLayerView, RoomCollider, Vec3Tuple } from '@portalverse/core/types';
import type { Haven, Pusher } from './havens/embed';
import havensAssets from './havensAssets.json';
import { CANYON_ORIGIN, canyonHour } from './layout';

/**
 * Seven Havens drawn by its own code (./havens: the Seven Havens project's embed.ts and what it reaches, copied by
 * scripts/havens-sync.mjs) on the weft kit every weft room shares, and laid into Portalverse's frame as a GPU layer.
 *
 * One Haven per GPU device, made once and shared by every mount of the room (the room you're in and its portal
 * previews): its city, Haven, rocks, flora and water are built in workers once a session.
 *
 * Each view the engine asks for: weft's camera set to the view's own lens (portal clipping and all) and its view moved
 * from the room's metres into the canyon's (the room's origin is the south plaza: CANYON_ORIGIN), the canyon's sky,
 * light and culling updated for it, its passes run into its own HDR and depth (sized to the largest view, the kit's
 * render size), its post chain's picture laid out with its exposure (Haven.layer 'whole'), and that picture and the
 * scene's depth (the same projection: reversed-Z, exact) copied into the view's viewport of the layer's own targets for
 * the engine's compositor.
 */

/** the canyon's picture is drawn at most this many pixels (the rest upsampled into the view) */
const MAX_PIXELS = 3.7e6;
/** the plaza's paving's reach from its middle (m: Seven Havens' world/layout.ts PLAZA.paved) */
const PLAZA_PAVED = 92;

/** pipelines compiled a few at a time while the Haven is built (asked for all at once, a GPU process compiles them back
 *  to back and the frames stop: Universe's gardens.ts), one at a time on WebKit, which compiles them one by one anyway */
class LaneCompiler extends SerialCompiler {
  private active = 0;
  private waiting: (() => void)[] = [];
  constructor(kit: Kit, private readonly lanes: number) { super(kit); }
  compile(rec: Parameters<SerialCompiler['compile']>[0], start: () => Promise<unknown>, asked?: () => boolean): Promise<unknown> {
    if (this.lanes <= 1) return super.compile(rec, start, asked);
    if (asked?.()) return start();
    return new Promise((res) => {
      const go = () => { this.active++; res(start().finally(() => { this.active--; this.waiting.shift()?.(); })); };
      if (this.active < this.lanes) go(); else this.waiting.push(go);
    });
  }
}
const WEBKIT = typeof navigator !== 'undefined' && (/iPhone|iPad/.test(navigator.userAgent) || (/AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Edg\//.test(navigator.userAgent)));

const BLIT_WGSL = (multisampled: boolean) => /* wgsl */ `
struct P { rect: vec4f, src: vec4f }
@group(0) @binding(0) var col: texture_2d<f32>;
@group(0) @binding(1) var dep: ${multisampled ? 'texture_depth_multisampled_2d' : 'texture_depth_2d'};
@group(0) @binding(2) var samp: sampler;
@group(0) @binding(3) var<uniform> p: P;
struct Out { @location(0) c: vec4f, @builtin(frag_depth) d: f32 }
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
  let uv = vec2f(f32((i << 1u) & 2u), f32(i & 2u));
  return vec4f(uv * 2.0 - 1.0, 0.0, 1.0);
}
@fragment fn fs(@builtin(position) pos: vec4f) -> Out {
  let uv = clamp((pos.xy - p.rect.xy) / p.rect.zw, vec2f(0.0), vec2f(1.0));
  var o: Out;
  o.c = vec4f(textureSampleLevel(col, samp, uv, 0.0).rgb, 1.0);
  let px = min(vec2i(uv * p.src.xy), vec2i(p.src.xy) - 1);
  o.d = textureLoad(dep, px, 0);
  return o;
}`;

export interface CanyonView {
  /** the canyon's ground (and every structure's floor) under a room point, in room metres */
  heightAt(x: number, z: number, fromY?: number): number;
  collider: RoomCollider;
}

export class HavenStage {
  readonly ready: Promise<boolean>;
  haven: Haven | null = null;
  private readonly kit: Kit;
  private out: Texture | null = null;
  private whole: ReturnType<Haven['layer']>['whole'] | null = null;
  private pipelines = new Map<boolean, GPURenderPipeline>();
  private readonly params: GPUBuffer;
  private readonly paramData = new Float32Array(8);
  private readonly sampler: GPUSampler;
  private group: GPUBindGroup | null = null;
  private groupTex: [GPUTexture | null, GPUTexture | null] = [null, null];
  private color: GPUTexture | null = null;
  private depth: GPUTexture | null = null;
  private wanted: [number, number] = [1, 1];
  private seenThisFrame: [number, number] = [0, 0];
  private readonly sizeWindow: [number, number][] = [];
  private frameKey: unknown = null;
  private frameTime = Number.NaN;
  private firstOfFrame = true;
  private readonly viewRel = new Float32Array(16);
  /** what the flora parts round this frame (canyon metres): the player and the dancers, set by the room */
  pushers: Pusher[] = [];
  /** the canyon's hour, set by the room each frame (layout.ts canyonHour) */
  hour = canyonHour(0);

  constructor(private readonly gpu: GpuContext) {
    this.kit = weftKit(gpu);
    const device = gpu.device;
    this.params = device.createBuffer({ label: 'ember.blit.params', size: 32, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
    this.sampler = device.createSampler({ magFilter: 'linear', minFilter: 'linear' });
    this.ready = this.build().catch((error) => {
      console.warn('[ember-havens] Seven Havens failed to build', error);
      return false;
    });
  }

  private async build(): Promise<boolean> {
    const kit = this.kit;
    const t0 = performance.now();
    const m = await import('./havens/embed');
    m.setAssetRoot(havensAssets.root);
    const was = kit.compiler;
    kit.compiler = new LaneCompiler(kit, WEBKIT ? 1 : 3);
    try {
      // (the kit at the screen's size before the Haven makes its targets: a chain of mips made at 1x1 keeps one level)
      const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
      const sw = Math.round((globalThis.innerWidth || 1280) * dpr), sh = Math.round((globalThis.innerHeight || 720) * dpr);
      const k = Math.min(1, Math.sqrt(MAX_PIXELS / Math.max(1, sw * sh)));
      this.wanted = [Math.max(1, Math.round(sw * k)), Math.max(1, Math.round(sh * k))];
      this.sizeWindow.push([sw, sh]);
      kit.size.css = [this.wanted[0], this.wanted[1]];
      kit.beginFrame(0);
      kit.endFrame();
      const h = new m.Haven(kit);
      await h.built;
      // (no lens fringes: they're for a picture that's the whole screen, and here the players and portals are drawn over
      // it without them)
      h.post.fx.settings.aberration = 0;
      // its picture, exposed, in place of what's in the target: our own copy, then into each view (blit)
      this.out = kit.texture({ label: 'ember.haven.out', format: 'rgba16float', size: 'render', usage: ['render', 'sample'] });
      this.whole = h.layer(this.out).whole;
      await kit.ready();
      this.haven = h;
      console.log(`[ember-havens] Seven Havens in ${Math.round(performance.now() - t0)} ms`);
      return true;
    } finally {
      kit.compiler = was;
    }
  }

  /** the canyon's ground and structures, walked in room metres */
  view(): CanyonView {
    const [ox, oy, oz] = CANYON_ORIGIN;
    const stage = this;
    const heightAt = (x: number, z: number, fromY = 0): number => {
      const h = stage.haven;
      if (!h) return 0;
      const cx = x + ox, cz = z + oz, feet = fromY + oy;
      let top = h.heightAt(cx, cz);
      for (const c of h.arch.collision.near(cx, cz, 1)) {
        const f = c.floorAt(cx, cz, feet);
        if (f !== null && f > top) top = f;
      }
      // (the paving is drawn over the ground, not walked as a floor: the plaza's at the origin's height, the town's
      // streets and lanes a few centimetres over theirs: city/ground.ts FLOOR)
      return x * x + z * z < PLAZA_PAVED * PLAZA_PAVED ? Math.max(top - oy, 0) : top - oy + 0.045;
    };
    const collider: RoomCollider = {
      move(from, to, radius) {
        const h = stage.haven;
        if (!h) return [to[0], to[2]];
        const eye = 1.6;
        let a: Vec3Tuple = [from[0] + ox, from[1] + oy + eye, from[2] + oz];
        let b: Vec3Tuple = [to[0] + ox, from[1] + oy + eye, to[2] + oz];
        const reach = Math.hypot(b[0] - a[0], b[2] - a[2]) + radius + 1;
        for (const c of h.arch.collision.near(a[0], a[2], reach)) {
          b = c.move(a, b, eye, radius) as Vec3Tuple;
        }
        a = b;
        return [a[0] - ox, a[2] - oz];
      },
    };
    return { heightAt, collider };
  }

  /** a GPU layer for one mount of the room (its clock), drawing the shared Haven */
  layer(): GpuLayer {
    const key = {};
    return { render: (view) => this.render(view, key) };
  }

  private render(view: GpuLayerView, key: object): GpuLayerResult | null {
    const h = this.haven, out = this.out, whole = this.whole;
    if (!h || !out || !whole) return null;
    const kit = this.kit, device = this.gpu.device;
    const [vx, vy, vw, vh] = view.viewport;
    if (vw <= 0 || vh <= 0) return null;

    // a new engine frame (a new time from this mount's clock, or another mount's): close weft's last, size and open this
    if (key !== this.frameKey || view.time !== this.frameTime) {
      if (!Number.isNaN(this.frameTime)) kit.endFrame();
      this.frameKey = key;
      this.frameTime = view.time;
      // (the canyon drawn the size of the largest view of the last couple of seconds, held under MAX_PIXELS: it grows at
      // once, and shrinks only when nothing as big has been drawn for a while, so the small views — portal windows,
      // snapshots, the engine's warm-up passes — never make it reallocate)
      this.sizeWindow.push(this.seenThisFrame);
      if (this.sizeWindow.length > 120) this.sizeWindow.shift();
      let sw = 256, sh = 256;
      for (const [w, h] of this.sizeWindow) { sw = Math.max(sw, w); sh = Math.max(sh, h); }
      const k = Math.min(1, Math.sqrt(MAX_PIXELS / Math.max(1, sw * sh)));
      const want: [number, number] = [Math.max(256, Math.round(sw * k)), Math.max(256, Math.round(sh * k))];
      const grow = want[0] > this.wanted[0] || want[1] > this.wanted[1];
      const shrink = want[0] < this.wanted[0] * 0.8 || want[1] < this.wanted[1] * 0.8;
      if (grow || (shrink && this.sizeWindow.length >= 120)) this.wanted = want;
      kit.size.css = [this.wanted[0], this.wanted[1]];
      this.seenThisFrame = [0, 0];
      kit.beginFrame(view.dt);
      this.firstOfFrame = true;
    }
    this.seenThisFrame = [Math.max(this.seenThisFrame[0], vw), Math.max(this.seenThisFrame[1], vh)];
    kit.time = view.time;
    kit.dt = view.dt;

    // the camera: the view's lens, its view moved from the room's metres into the canyon's
    const [ox, oy, oz] = CANYON_ORIGIN;
    const v = view.view, rel = this.viewRel;
    rel.set(v);
    rel[12] = v[12] - (v[0] * ox + v[4] * oy + v[8] * oz);
    rel[13] = v[13] - (v[1] * ox + v[5] * oy + v[9] * oz);
    rel[14] = v[14] - (v[2] * ox + v[6] * oy + v[10] * oz);
    const cam = kit.camera;
    const lens = projectionToLens(view.projection);
    cam.viewOverride = rel as never;
    cam.position = [view.cameraPosition[0] + ox, view.cameraPosition[1] + oy, view.cameraPosition[2] + oz];
    cam.fovY = lens.fovY;
    cam.shift = lens.shift;
    cam.near = lens.near ?? 0.1;
    cam.far = Infinity;
    setWeftProjection(cam, view.projection);
    kit.mainView.size = [out.width, out.height];

    h.use();
    try {
      const d = new Date();
      h.time(this.hour, 172, d.getFullYear());
      h.update(this.firstOfFrame ? view.dt : 0, this.pushers);
      kit.run([...h.passes(), whole]);
      if (this.firstOfFrame) h.after();
    } finally {
      h.unuse();
    }
    this.firstOfFrame = false;

    // into the view's viewport of our own targets, with the scene's depth
    this.fit(view.width, view.height);
    const depthTex = h.depth.gpu, colorTex = out.gpu;
    const multisampled = depthTex.sampleCount > 1;
    const pipeline = this.pipeline(multisampled);
    if (!this.group || this.groupTex[0] !== colorTex || this.groupTex[1] !== depthTex) {
      this.group = device.createBindGroup({
        label: 'ember.blit',
        layout: pipeline.getBindGroupLayout(0),
        entries: [
          { binding: 0, resource: colorTex.createView() },
          { binding: 1, resource: depthTex.createView({ aspect: 'depth-only' }) },
          { binding: 2, resource: this.sampler },
          { binding: 3, resource: { buffer: this.params } },
        ],
      });
      this.groupTex = [colorTex, depthTex];
    }
    const p = this.paramData;
    p[0] = vx; p[1] = vy; p[2] = vw; p[3] = vh;
    p[4] = depthTex.width; p[5] = depthTex.height;
    device.queue.writeBuffer(this.params, 0, p);
    const encoder = device.createCommandEncoder({ label: 'ember.blit' });
    const pass = encoder.beginRenderPass({
      label: 'ember.blit',
      colorAttachments: [{ view: this.color!.createView(), loadOp: 'clear', clearValue: [0, 0, 0, 1], storeOp: 'store' }],
      depthStencilAttachment: { view: this.depth!.createView(), depthLoadOp: 'clear', depthClearValue: 0, depthStoreOp: 'store' },
    });
    pass.setPipeline(pipeline);
    pass.setBindGroup(0, this.group);
    pass.setViewport(vx, vy, vw, vh, 0, 1);
    pass.setScissorRect(Math.max(0, vx), Math.max(0, vy), Math.min(vw, this.color!.width - Math.max(0, vx)), Math.min(vh, this.color!.height - Math.max(0, vy)));
    pass.draw(3);
    pass.end();
    device.queue.submit([encoder.finish()]);
    return {
      color: this.color!,
      depth: this.depth!,
      depthMode: { reversed: true, near: cam.near, matchesProjection: true },
    };
  }
  private pipeline(multisampled: boolean): GPURenderPipeline {
    let p = this.pipelines.get(multisampled);
    if (p) return p;
    const device = this.gpu.device;
    const module = device.createShaderModule({ label: 'ember.blit', code: BLIT_WGSL(multisampled) });
    p = device.createRenderPipeline({
      label: 'ember.blit',
      layout: 'auto',
      vertex: { module, entryPoint: 'vs' },
      fragment: { module, entryPoint: 'fs', targets: [{ format: 'rgba16float' }] },
      depthStencil: { format: 'depth32float', depthWriteEnabled: true, depthCompare: 'always' },
      primitive: { topology: 'triangle-list' },
    });
    this.pipelines.set(multisampled, p);
    return p;
  }

  /** our targets, grown to hold a view of this size */
  private fit(width: number, height: number): void {
    const c = this.color;
    if (c && c.width >= width && c.height >= height) return;
    const w = Math.max(width, c?.width ?? 0), h = Math.max(height, c?.height ?? 0);
    const old = [this.color, this.depth];
    const device = this.gpu.device;
    const usage = GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING;
    this.color = device.createTexture({ label: 'ember.layer.color', size: [w, h], format: 'rgba16float', usage });
    this.depth = device.createTexture({ label: 'ember.layer.depth', size: [w, h], format: 'depth32float', usage });
    // (a pass encoded earlier this frame may still read the old ones)
    setTimeout(() => old.forEach((t) => t?.destroy()), 500);
  }
}

const stages = new WeakMap<GPUDevice, HavenStage>();

/** the one Haven on this device */
export function havenStage(gpu: GpuContext): HavenStage {
  let s = stages.get(gpu.device);
  if (!s) {
    s = new HavenStage(gpu);
    stages.set(gpu.device, s);
  }
  return s;
}
