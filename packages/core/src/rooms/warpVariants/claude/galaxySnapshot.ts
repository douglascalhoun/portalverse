import * as THREE from 'three/webgpu';
import { abs, dot, float, length, max, smoothstep, texture, uniform, vec4 } from 'three/tsl';
import { type GalaxyFrame } from './galaxy';
import { v3, type N } from './shared';

/** Galaxy-only HDR photograph, shared by all floor views in this room instance. */
export function createGalaxySnapshot(galaxy: THREE.Group, frame: GalaxyFrame) {
  const scene = new THREE.Scene();
  scene.name = 'Galaxy reflection snapshot';
  scene.background = new THREE.Color(0);
  // Share immutable geometry/materials and their live clock uniforms, never reparent
  // the visible galaxy. Mesh.copy does not preserve WebGPU's instance count.
  const clone = (source: THREE.Object3D): THREE.Object3D => {
    const copy = source.clone(false);
    if (source instanceof THREE.Mesh && copy instanceof THREE.Mesh) copy.count = source.count;
    for (const child of source.children) copy.add(clone(child));
    return copy;
  };
  scene.add(clone(galaxy));
  const camera = new THREE.PerspectiveCamera(125, 1, .1, 1000);
  camera.lookAt(frame.position);
  camera.updateMatrixWorld(true);
  const projection = uniform(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  const target = new THREE.RenderTarget(1024, 1024, {
    type: THREE.HalfFloatType, generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter,
  });
  target.texture.name = 'Galaxy HDR photograph';
  target.texture.colorSpace = THREE.LinearSRGBColorSpace;
  let captured = false;
  let disposed = false;
  return {
    sample(origin: N, ray: N): N {
      // Project the reflected hit on the galaxy plane into the photographed view.
      // This retains view-dependent motion without rendering a separate mirror camera.
      const facing = dot(ray, v3(frame.normal));
      const safeFacing = facing.sign().mul(max(abs(facing), .0001)).add(facing.equal(0).select(.0001, 0));
      const distance = dot(v3(frame.position).sub(origin), v3(frame.normal)).div(safeFacing);
      const hit = origin.add(ray.mul(distance));
      const clip = projection.mul(vec4(hit, 1));
      const uv = clip.xy.div(max(clip.w, .001)).mul(.5).add(.5);
      const photograph = texture(target.texture, uv).level(float(.65));
      photograph.updateBeforeType = 'frame';
      photograph.updateBefore = ({ renderer }) => {
        if (!renderer || disposed || captured) return undefined;
        const state = THREE.RendererUtils.resetRendererState(renderer, THREE.RendererUtils.saveRendererState(renderer));
        try {
          camera.coordinateSystem = renderer.coordinateSystem;
          camera.updateProjectionMatrix();
          projection.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
          renderer.toneMapping = THREE.NoToneMapping;
          renderer.setRenderTarget(target);
          renderer.render(scene, camera);
          captured = true;
        } finally { THREE.RendererUtils.restoreRendererState(renderer, state); }
        return undefined;
      };
      // A wide, circular feather ends well before the photograph's rectangular edge.
      const border = float(1).sub(smoothstep(.62, .96, length(uv.sub(.5).mul(2))));
      const visible = distance.greaterThan(0).and(clip.w.greaterThan(0));
      return photograph.rgb.mul(border).mul(visible.select(1, 0));
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      target.dispose();
      scene.clear(); // Shared galaxy geometry and materials belong to the visible galaxy.
    },
  };
}
