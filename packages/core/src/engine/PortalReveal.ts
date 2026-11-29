import * as THREE from 'three/webgpu';
import {
  Fn, If, clamp, float, length, max, mix, mx_noise_float, screenUV, smoothstep,
  texture, uniform, vec2, vec3, vec4,
} from 'three/tsl';
import { createSceneTarget } from './sceneTarget';

export const PORTAL_REVEAL_SECONDS = .32;
const SIZE = 256;
type N = any;

/** A low-resolution distance field of the actual aperture, built only at a handoff.
 * Jump flooding grows every visible part of the opening, including detached blobs;
 * it never substitutes a generic circular wipe for the portal silhouette. */
export class PortalReveal {
  readonly progress = uniform(1);
  private readonly aspect = uniform(1);
  private readonly fallback = uniform(new THREE.Vector2(.5, .5));
  private readonly step = uniform(1);
  private readonly coverage = new THREE.RenderTarget(1, 1, {
    format: THREE.RedFormat, type: THREE.UnsignedByteType, depthBuffer: false,
  });
  private readonly fieldA = createSceneTarget(SIZE, SIZE);
  private readonly fieldB = createSceneTarget(SIZE, SIZE);
  private readonly input = texture(this.fieldA.texture);
  private readonly field = texture(this.fieldA.texture);
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly geometry = new THREE.PlaneGeometry(2, 2);
  private readonly seedMaterial = new THREE.MeshBasicNodeMaterial({ depthTest: false, depthWrite: false });
  private readonly floodMaterial = new THREE.MeshBasicNodeMaterial({ depthTest: false, depthWrite: false });
  private readonly maskMaterial = new THREE.MeshBasicNodeMaterial({ color: 0xffffff, side: THREE.DoubleSide, depthTest: false, depthWrite: false });
  private readonly quad = new THREE.Mesh(this.geometry, this.seedMaterial);
  private justStarted = false;

  constructor() {
    for (const target of [this.coverage, this.fieldA, this.fieldB]) {
      target.depthBuffer = false;
      target.texture.minFilter = THREE.NearestFilter;
      target.texture.magFilter = THREE.NearestFilter;
    }
    this.coverage.texture.minFilter = this.coverage.texture.magFilter = THREE.LinearFilter;
    this.scene.add(this.quad);
    this.seedMaterial.fragmentNode = Fn(() => {
      const inside = texture(this.coverage.texture, screenUV).r.greaterThan(.5);
      return vec4(inside.select(screenUV, vec2(-10)), 0, 1);
    })();
    this.floodMaterial.fragmentNode = Fn(() => {
      const best = this.input.sample(screenUV).xy.toVar();
      const bestDistance = float(1e6).toVar();
      const metric = vec2(this.aspect, 1);
      If(best.x.greaterThanEqual(0), () => {
        bestDistance.assign(length(best.sub(screenUV).mul(metric)));
      });
      for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) {
        if (!x && !y) continue;
        const uv = screenUV.add(vec2(x, y).mul(this.step.div(SIZE)));
        const candidate = this.input.sample(clamp(uv, 0, 1)).xy;
        const distance = length(candidate.sub(screenUV).mul(metric));
        If(candidate.x.greaterThanEqual(0).and(distance.lessThan(bestDistance)), () => {
          best.assign(candidate); bestDistance.assign(distance);
        });
      }
      return vec4(best, 0, 1);
    })();
  }

  get active(): boolean { return this.progress.value < 1; }
  cancel(): void { this.progress.value = 1; this.justStarted = false; }
  update(dt: number): void {
    if (this.justStarted) { this.justStarted = false; return; }
    if (Number.isFinite(dt) && dt > 0) this.progress.value = Math.min(1, this.progress.value + dt / PORTAL_REVEAL_SECONDS);
  }

  /** Combine before the ripple/chromatic sampling, so its fringe follows the same boundary. */
  sample(current: N, previous: N, uv: N): N {
    const result = current.toVar();
    If(this.progress.lessThan(1), () => {
      const original = texture(this.coverage.texture, uv).r;
      const nearest = this.field.sample(uv).xy;
      const seed = nearest.x.greaterThanEqual(0).select(nearest, this.fallback);
      const distance = length(uv.sub(seed).mul(vec2(this.aspect, 1)));
      // A fixed, continuous field makes growth monotonic: revealed pixels never close again.
      const p = vec3(uv.x.mul(this.aspect).mul(7), uv.y.mul(7), .37);
      const noise = mx_noise_float(p).mul(.23).add(mx_noise_float(p.mul(2.1)).mul(.09));
      const irregularDistance = distance.mul(float(1).add(noise));
      const radius = this.progress.mul(length(vec2(this.aspect, 1))).mul(1.5);
      const feather = float(.012);
      const grown = smoothstep(feather.negate(), feather, radius.sub(irregularDistance));
      const reveal = max(original, grown.mul(smoothstep(0, .025, this.progress)));
      result.assign(mix(previous, current, reveal));
    });
    return result;
  }

  /** Precompile the three small mask pipelines, with no room rendering. */
  warmUp(renderer: THREE.WebGPURenderer): void {
    const dummy = new THREE.Mesh(this.geometry, this.maskMaterial);
    const camera = new THREE.PerspectiveCamera(60, 1, .001, 10);
    dummy.position.z = -2;
    dummy.updateMatrixWorld();
    this.build(renderer, dummy, camera, 1);
    this.cancel();
  }

  build(renderer: THREE.WebGPURenderer, aperture: THREE.Mesh, viewer: THREE.PerspectiveCamera, aspect: number): void {
    const target = renderer.getRenderTarget();
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    this.coverage.setSize(size.x, size.y);
    const maskScene = new THREE.Scene();
    maskScene.background = new THREE.Color(0);
    const proxy = new THREE.Mesh(aperture.geometry, this.maskMaterial);
    proxy.matrixAutoUpdate = false;
    aperture.updateWorldMatrix(true, false);
    proxy.matrix.copy(aperture.matrixWorld);
    proxy.frustumCulled = false;
    maskScene.add(proxy);
    const camera = viewer.clone();
    // The opening can be closer than the normal near clip during the last outgoing frame.
    camera.near = .00001;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    this.aspect.value = aspect;
    const worldCentre = new THREE.Vector3().setFromMatrixPosition(aperture.matrixWorld);
    const behind = worldCentre.clone().applyMatrix4(camera.matrixWorldInverse).z >= 0;
    const centre = worldCentre.project(camera);
    if (behind) centre.multiplyScalar(-1); // Projection reverses directions behind the eye.
    let x = Number.isFinite(centre.x) ? centre.x : 0;
    let y = Number.isFinite(centre.y) ? -centre.y : 0;
    if (behind) {
      if (Math.max(Math.abs(x), Math.abs(y)) < .001) x = 1;
      const extent = Math.max(Math.abs(x), Math.abs(y));
      x /= extent; y /= extent; // No visible seed: enter from the nearest screen edge.
    }
    this.fallback.value.set(THREE.MathUtils.clamp(x * .5 + .5, 0, 1), THREE.MathUtils.clamp(y * .5 + .5, 0, 1));
    try {
      renderer.setRenderTarget(this.coverage);
      renderer.render(maskScene, camera);
      this.quad.material = this.seedMaterial;
      renderer.setRenderTarget(this.fieldA);
      renderer.render(this.scene, this.camera);
      let source = this.fieldA;
      let destination = this.fieldB;
      this.quad.material = this.floodMaterial;
      for (let stride = SIZE / 2; stride >= 1; stride /= 2) {
        this.step.value = stride;
        this.input.value = source.texture;
        renderer.setRenderTarget(destination);
        renderer.render(this.scene, this.camera);
        [source, destination] = [destination, source];
      }
      this.field.value = source.texture;
      this.progress.value = 0;
      this.justStarted = true;
    } finally {
      renderer.setRenderTarget(target);
      maskScene.clear(); // The aperture owns its geometry.
    }
  }

  dispose(): void {
    this.coverage.dispose(); this.fieldA.dispose(); this.fieldB.dispose();
    this.geometry.dispose();
    this.maskMaterial.dispose(); this.seedMaterial.dispose(); this.floodMaterial.dispose();
  }
}
