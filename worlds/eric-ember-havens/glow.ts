import * as THREE from 'three/webgpu';
import { Fn, Loop, float, positionWorld, uniformArray, vec2, vec3, vec4, smoothstep, max, int, sin, uniform } from 'three/tsl';

/**
 * The fire's light on Seven Havens' paving. The canyon is drawn by Seven Havens' own renderer, which doesn't know the
 * troupe's flames are there, so their light is laid over it: a disc of additive warm glow just above the plaza's
 * stones (depth-tested against the canyon's own depth, so the fountain's rim and the planters stay in front), a pool
 * of light under each dancer and one under the brightest blaze over the fountain, flickering.
 */

export const GLOWS = 12;

export class FloorGlow {
  readonly mesh: THREE.Mesh;
  readonly spots: THREE.Vector4[] = Array.from({ length: GLOWS }, () => new THREE.Vector4(0, 0, 1, 0));
  private readonly material: THREE.MeshBasicNodeMaterial;
  private readonly uSpots = uniformArray(this.spots, 'vec4');
  private readonly uTime = uniform(0);

  constructor(radius = 48) {
    const material = new THREE.MeshBasicNodeMaterial();
    material.transparent = true;
    material.depthWrite = false;
    material.blending = THREE.AdditiveBlending;
    material.fog = false;
    const spots = this.uSpots, time = this.uTime;
    material.colorNode = Fn(() => {
      const p = vec2(positionWorld.x, positionWorld.z);
      const sum = vec3(0).toVar();
      Loop(GLOWS, ({ i }) => {
        const s = spots.element(int(i)) as unknown as ReturnType<typeof vec4>;
        const d = p.sub(s.xy).length();
        const fall = smoothstep(s.z, float(0), d);
        const k = fall.mul(fall).mul(s.w);
        sum.addAssign(vec3(1.0, 0.42, 0.12).mul(k));
      });
      const flicker = sin(time.mul(23.0)).mul(0.04).add(sin(time.mul(37.0).add(p.x)).mul(0.03)).add(1);
      return vec4(max(sum, vec3(0)).mul(flicker).mul(0.55), 1);
    })();
    this.material = material;
    const geo = new THREE.CircleGeometry(radius, 64).rotateX(-Math.PI / 2);
    this.mesh = new THREE.Mesh(geo, material);
    this.mesh.position.y = 0.05;
    this.mesh.renderOrder = 5;
    this.mesh.frustumCulled = false;
    this.mesh.name = 'ember-floor-glow';
  }

  update(time: number, count: number): void {
    this.uTime.value = time;
    for (let i = count; i < GLOWS; i++) this.spots[i].w = 0;
    this.uSpots.array = this.spots;
  }

  dispose(): void {
    this.mesh.removeFromParent();
    this.mesh.geometry.dispose();
    this.material.dispose();
  }
}
