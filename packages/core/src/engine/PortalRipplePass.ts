import * as THREE from 'three/webgpu';
import {
  Fn,
  atan,
  clamp,
  cos,
  exp,
  float,
  length,
  renderOutput,
  screenUV,
  sin,
  smoothstep,
  texture,
  uniform,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { createSceneTarget } from './sceneTarget';
import { PortalReveal } from './PortalReveal';

/**
 * Always-ready organic liquid-wave post-processing pass.
 *
 * Every frame renders into one persistent HalfFloat RenderTarget (matching
 * PortalPreviews' exact rgba16float / sampleCount=1 pipeline format so WebGPU
 * never recompiles scene pipelines or hitches when the wave fades in or out).
 * Wave phase flows continuously; intensity follows a smooth symmetric bell
 * curve driven by portal FOV and distance from the threshold, amplified by
 * movement speed.
 */
export class PortalRipplePass {
  private target: THREE.RenderTarget | null = null;
  private material: THREE.MeshBasicNodeMaterial | null = null;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly quadGeo = new THREE.PlaneGeometry(2, 2);
  private quad: THREE.Mesh | null = null;
  private readonly size = new THREE.Vector2();

  private readonly uPhase = uniform(0.0);
  private readonly uStrength = uniform(0.0);
  private readonly uAspect = uniform(1.0);
  private readonly uTime = uniform(0.0);

  private readonly reveal = new PortalReveal();
  private readonly outgoing = createSceneTarget(1, 1);
  private captureTarget: THREE.RenderTarget | null = null;
  private captureMaterial: THREE.MeshBasicNodeMaterial | null = null;
  private hasFrame = false;

  private currentStrength = 0;
  private phase = 0;

  constructor(private readonly renderer: THREE.WebGPURenderer) {
    this.outgoing.depthBuffer = false;
    this.outgoing.texture.minFilter = this.outgoing.texture.magFilter = THREE.LinearFilter;
  }

  /** Freeze the previous composed view only when some old room is still visible. */
  beginPortalReveal(aperture: THREE.Mesh, viewer: THREE.PerspectiveCamera, fillsView: boolean): void {
    if (fillsView || !this.hasFrame || !this.target) { this.reveal.cancel(); return; }
    const renderer = this.renderer;
    const previous = renderer.getRenderTarget();
    const { width, height } = this.target;
    try {
      // Reversing through a portal during the reveal starts from the image on screen,
      // not from an unblended room frame that would cause another pop.
      if (this.reveal.active) {
        this.captureTarget ??= createSceneTarget(width, height);
        this.captureTarget.setSize(width, height);
        const material = this.quad!.material;
        this.quad!.material = this.captureMaterial!;
        try {
          renderer.setRenderTarget(this.captureTarget);
          renderer.render(this.scene, this.camera);
        } finally { this.quad!.material = material; }
      } else {
        renderer.setRenderTarget(this.target);
      }
      renderer.copyTextureToTexture(renderer.getRenderTarget()!.texture, this.outgoing.texture);
      this.reveal.build(renderer, aperture, viewer, width / height);
    } finally { renderer.setRenderTarget(previous); }
  }

  cancelPortalReveal(): void { this.reveal.cancel(); }

  /** Pre-allocate the persistent RenderTarget and compile the WebGPU composite pipeline during startup. */
  warmUp(): void {
    const rt = this.ensureResources();
    const prevTarget = this.renderer.getRenderTarget();
    try {
      this.uStrength.value = 0;
      this.reveal.warmUp(this.renderer);
      this.renderer.setRenderTarget(this.outgoing);
      this.renderer.clear();
      this.renderer.setRenderTarget(rt);
      this.renderer.clear();
      this.captureTarget ??= createSceneTarget(1, 1);
      this.renderer.setRenderTarget(this.captureTarget);
      // Compile the interrupted-crossing capture pipeline before it is needed.
      const material = this.quad!.material;
      this.quad!.material = this.captureMaterial!;
      try { this.renderer.render(this.scene, this.camera); }
      finally { this.quad!.material = material; }
      this.renderer.setRenderTarget(null);
      this.composite();
    } finally {
      this.renderer.setRenderTarget(prevTarget);
    }
  }

  /**
   * Advance the continuously flowing liquid wave phase and smoothly track the
   * target bell-curve intensity [0..1] with movement speed amplification [0..1].
   */
  update(dt: number, elapsed: number, targetStrength: number, moveNorm: number): void {
    this.reveal.update(dt);
    // Constantly flowing wave phase; surges faster while moving through the portal
    this.phase += dt * (2.4 + 2.8 * moveNorm);
    const alpha = Math.min(1, dt * 14);
    this.currentStrength += (targetStrength - this.currentStrength) * alpha;
    if (this.currentStrength < 0.0005 && targetStrength === 0) {
      this.currentStrength = 0;
    }

    this.uPhase.value = this.phase;
    this.uStrength.value = this.currentStrength;
    this.uTime.value = elapsed;
  }

  private ensureResources(): THREE.RenderTarget {
    this.renderer.getDrawingBufferSize(this.size);
    const w = Math.max(1, Math.floor(this.size.x));
    const h = Math.max(1, Math.floor(this.size.y));
    this.uAspect.value = w / h;
    this.outgoing.setSize(w, h);

    if (!this.target) {
      this.target = createSceneTarget(w, h);

      const mat = new THREE.MeshBasicNodeMaterial();
      mat.depthTest = false;
      mat.depthWrite = false;

      const uPhase = this.uPhase;
      const uStr = this.uStrength;
      const uAsp = this.uAspect;
      const uT = this.uTime;
      const tex = this.target.texture;
      const sampleView = (uv: any) => this.reveal.sample(texture(tex, uv).rgb, texture(this.outgoing.texture, uv).rgb, uv);
      this.captureMaterial = new THREE.MeshBasicNodeMaterial({ depthTest: false, depthWrite: false });
      this.captureMaterial.fragmentNode = Fn(() => vec4(sampleView(screenUV), 1))();

      const rippleFn = Fn(() => {
        const uv = screenUV;
        const centered = uv.sub(0.5);
        const aspectPos = vec2(centered.x.mul(uAsp), centered.y);
        const dist = length(aspectPos);
        const angle = atan(aspectPos.y, aspectPos.x);

        // Organic fluid boundary modulation (asymmetric surface-tension lobes)
        const organic = sin(angle.mul(3.0).add(uT.mul(2.8)))
          .mul(0.065)
          .add(cos(angle.mul(5.0).sub(uT.mul(2.1))).mul(0.04))
          .add(sin(angle.mul(2.0).sub(uT.mul(1.7))).mul(0.045));

        // Continuously traveling outward organic liquid waves
        const wave1 = sin(dist.mul(13.0).sub(uPhase).add(organic.mul(10.0)));
        const wave2 = cos(dist.mul(8.5).sub(uPhase.mul(0.72)).sub(organic.mul(7.0))).mul(0.55);
        const radialWeight = smoothstep(float(0.0), float(0.18), dist).mul(exp(dist.negate().mul(0.65)));

        // Smooth taper to 0 at screen borders (no edge clamping artifacts)
        const edgeX = smoothstep(float(0.0), float(0.08), uv.x).mul(
          float(1.0).sub(smoothstep(float(0.92), float(1.0), uv.x)),
        );
        const edgeY = smoothstep(float(0.0), float(0.08), uv.y).mul(
          float(1.0).sub(smoothstep(float(0.92), float(1.0), uv.y)),
        );
        const edgeMask = edgeX.mul(edgeY);

        const dir = aspectPos.div(dist.add(0.0001));
        const amp = wave1.add(wave2).mul(radialWeight).mul(uStr).mul(0.022).mul(edgeMask);
        const offset = vec2(dir.x.div(uAsp), dir.y).mul(amp);

        // Whisper-subtle prismatic liquid lens dispersion scaled by intensity
        const chroma = offset.mul(0.22);
        const uvR = clamp(uv.add(offset).add(chroma), 0.001, 0.999);
        const uvG = clamp(uv.add(offset), 0.001, 0.999);
        const uvB = clamp(uv.add(offset).sub(chroma), 0.001, 0.999);

        const r = sampleView(uvR).x;
        const g = sampleView(uvG).y;
        const b = sampleView(uvB).z;
        return vec3(r, g, b);
      });

      // Tone map and convert to the screen's colour space here, in the one pass that draws
      // to the screen (see composite()).
      mat.colorNode = renderOutput(
        vec4(rippleFn(), 1),
        this.renderer.toneMapping,
        this.renderer.outputColorSpace,
      );
      this.material = mat;
      this.quad = new THREE.Mesh(this.quadGeo, mat);
      this.scene.add(this.quad);
    } else if (this.target.width !== w || this.target.height !== h) {
      this.reveal.cancel();
      this.hasFrame = false;
      this.target.setSize(w, h);
    }

    return this.target;
  }

  /** Render the active frame into the persistent buffer and composite to screen. */
  render(renderScene: () => void): void {
    const rt = this.ensureResources();
    this.renderer.setRenderTarget(rt);
    try {
      renderScene();
      this.hasFrame = true;
    } finally {
      // Name the screen outright: a background precompile can leave another target set.
      this.renderer.setRenderTarget(null);
    }
    this.composite();
  }

  /**
   * Draw the quad to the screen with the renderer's own output transform off. Left on,
   * Three would draw it into an extra buffer first and transform that in a second
   * full-screen pass; the quad's shader has already done the transform.
   */
  private composite(): void {
    const renderer = this.renderer;
    const { toneMapping, outputColorSpace } = renderer;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    try {
      renderer.render(this.scene, this.camera);
    } finally {
      renderer.toneMapping = toneMapping;
      renderer.outputColorSpace = outputColorSpace;
    }
  }

  dispose(): void {
    this.currentStrength = 0;
    this.reveal.dispose();
    this.outgoing.dispose();
    this.captureTarget?.dispose();
    this.captureMaterial?.dispose();
    this.target?.dispose();
    this.target = null;
    this.material?.dispose();
    this.material = null;
    if (this.quad) {
      this.scene.remove(this.quad);
      this.quad = null;
    }
    this.quadGeo.dispose();
  }
}
