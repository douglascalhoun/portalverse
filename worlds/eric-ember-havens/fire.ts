import * as THREE from 'three/webgpu';
import {
  Fn,
  float,
  instancedDynamicBufferAttribute,
  mix,
  smoothstep,
  uniform,
  uv,
  vec3,
  vec4,
  sin,
  cos,
  exp,
  max,
  min,
  step,
  pow,
} from 'three/tsl';

/**
 * The troupe's fire: one pool of camera-facing sprites (a ring buffer, so the oldest flame gives way to the newest),
 * every particle's whole life worked out on the GPU from what it was born with — where, when, its velocity, how long it
 * lives, its size, its kind and a seed — so the CPU only writes the few hundred born each frame (a partial upload of
 * the rows that changed). Kinds: flame (rises, swells and reddens), spark (falls, tiny and white-hot), ember smoke (a
 * dim, slow, wide puff that lingers), blue flame (the master's), and gold (the dragon's scales).
 *
 * Colour is HDR and additive, so where many flames overlap the fire saturates to white-gold under the engine's tone
 * mapping, like the real thing.
 */

export const FLAME = 0;
export const SPARK = 1;
export const SMOKE = 2;
export const BLUE = 3;
export const GOLD = 4;

const CAPACITY = 40000;

export interface Emit {
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  life: number;
  size: number;
  kind: number;
}

export class FirePool {
  readonly mesh: THREE.Sprite;
  private readonly material: THREE.SpriteNodeMaterial;
  private readonly a0: THREE.InstancedBufferAttribute;
  private readonly a1: THREE.InstancedBufferAttribute;
  private readonly a2: THREE.InstancedBufferAttribute;
  private readonly d0: Float32Array;
  private readonly d1: Float32Array;
  private readonly d2: Float32Array;
  private readonly uTime = uniform(0);
  private head = 0;
  private dirtyFrom = -1;
  private dirtyTo = -1;
  private wrapped = false;
  private time = 0;
  /** a budget per frame, so a burst on a slow frame never floods the pool */
  private bornThisFrame = 0;
  private rand = 1;
  /** where the fire burns brightest this frame (for the room's lights): a running sum of flame positions */
  readonly heat = { x: 0, y: 0, z: 0, w: 0 };

  constructor() {
    this.d0 = new Float32Array(CAPACITY * 4);
    this.d1 = new Float32Array(CAPACITY * 4);
    this.d2 = new Float32Array(CAPACITY * 4);
    // (every particle born long ago and long dead)
    for (let i = 0; i < CAPACITY; i++) { this.d0[i * 4 + 3] = -1e6; this.d1[i * 4 + 3] = 1; }
    this.a0 = new THREE.InstancedBufferAttribute(this.d0, 4);
    this.a1 = new THREE.InstancedBufferAttribute(this.d1, 4);
    this.a2 = new THREE.InstancedBufferAttribute(this.d2, 4);
    for (const a of [this.a0, this.a1, this.a2]) a.setUsage(THREE.DynamicDrawUsage);

    const p0 = instancedDynamicBufferAttribute(this.a0, 'vec4') as unknown as ReturnType<typeof vec4>;
    const p1 = instancedDynamicBufferAttribute(this.a1, 'vec4') as unknown as ReturnType<typeof vec4>;
    const p2 = instancedDynamicBufferAttribute(this.a2, 'vec4') as unknown as ReturnType<typeof vec4>;
    const uTime = this.uTime;

    const material = new THREE.SpriteNodeMaterial();
    material.transparent = true;
    material.depthWrite = false;
    material.blending = THREE.AdditiveBlending;
    material.fog = false;

    const age = uTime.sub(p0.w);
    const life = p1.w;
    const t = age.div(life);
    const alive = step(float(0), t).mul(step(t, float(1)));
    const kind = p2.y;
    const seed = p2.z;
    const isFlame = step(kind, float(0.5)).add(step(float(2.5), kind).mul(step(kind, float(3.5))));
    const isSpark = step(float(0.5), kind).mul(step(kind, float(1.5)));
    const isSmoke = step(float(1.5), kind).mul(step(kind, float(2.5)));
    const isBlue = step(float(2.5), kind).mul(step(kind, float(3.5)));
    const isGold = step(float(3.5), kind);

    // motion: the launch velocity dragged down to nothing, flames and smoke lifted, sparks pulled down, and a lick of
    // turbulence that grows with age
    const drag = mix(float(2.4), float(0.9), isSpark).add(isSmoke.mul(0.6)).add(isGold.mul(1.6));
    const travel = float(1).sub(exp(drag.negate().mul(age))).div(drag);
    const lift = isFlame.mul(2.6).add(isSmoke.mul(1.1)).sub(isSpark.mul(7.5)).add(isGold.mul(0.6));
    const wob = age.mul(age.mul(0.6).add(0.35));
    const turb = vec3(
      sin(seed.mul(91.7).add(age.mul(9.3))).add(sin(seed.mul(13.1).add(age.mul(17.0))).mul(0.5)),
      float(0),
      cos(seed.mul(57.3).add(age.mul(8.1))).add(cos(seed.mul(29.9).add(age.mul(15.0))).mul(0.5)),
    ).mul(wob).mul(float(0.35).sub(isSpark.mul(0.25)));
    material.positionNode = p0.xyz
      .add(p1.xyz.mul(travel))
      .add(vec3(0, lift.mul(0.5).mul(age).mul(age), 0))
      .add(turb);

    // size: flames swell then gutter, sparks stay small, smoke spreads
    const swell = pow(t, float(0.45)).mul(float(1).sub(t).mul(1.4).add(0.25));
    const flameSize = p2.x.mul(swell.mul(1.6).add(0.15));
    const sparkSize = p2.x.mul(float(1).sub(t.mul(0.7)));
    const smokeSize = p2.x.mul(t.mul(2.2).add(0.6));
    const size = flameSize.mul(isFlame.add(isGold)).add(sparkSize.mul(isSpark)).add(smokeSize.mul(isSmoke));
    material.scaleNode = size.mul(alive);
    material.rotationNode = seed.mul(6.283).add(age.mul(seed.sub(0.5).mul(5)));

    // colour over a life: white-hot to gold to orange to deep red, then nothing
    material.colorNode = Fn(() => {
      const d = uv().sub(0.5).length().mul(2);
      const soft = pow(smoothstep(float(1), float(0), d), float(1.6));
      const core = smoothstep(float(0.55), float(0), d);
      const hot = vec3(2.6, 1.9, 0.9);
      const gold = vec3(2.4, 1.0, 0.18);
      const orange = vec3(1.9, 0.42, 0.05);
      const red = vec3(0.7, 0.07, 0.02);
      const fire = mix(mix(mix(hot, gold, smoothstep(float(0), float(0.1), t)), orange, smoothstep(float(0.1), float(0.38), t)), red, smoothstep(float(0.38), float(0.8), t));
      const blueFire = mix(mix(vec3(1.6, 2.2, 3.2), vec3(0.3, 0.75, 2.8), smoothstep(float(0), float(0.3), t)), vec3(0.25, 0.1, 1.4), smoothstep(float(0.35), float(0.9), t));
      const goldFire = mix(vec3(3.0, 2.0, 0.55), vec3(1.8, 0.5, 0.06), smoothstep(float(0.2), float(0.9), t));
      const spark = mix(vec3(4.0, 2.6, 1.0), vec3(1.6, 0.35, 0.05), t);
      const smoke = vec3(0.32, 0.12, 0.05).mul(float(1).sub(t));
      const flameCol = mix(fire, blueFire, isBlue);
      const col = flameCol.mul(isFlame).add(spark.mul(isSpark)).add(smoke.mul(isSmoke)).add(goldFire.mul(isGold));
      const fade = smoothstep(float(1), float(0.6), t).mul(smoothstep(float(0), float(0.04), t));
      const shape = mix(soft, core.add(soft.mul(0.4)), isSpark);
      const glow = max(shape.mul(fade).mul(alive), float(0));
      return vec4(col.mul(glow).mul(min(float(1), p2.w.add(0.35))), 1);
    })();
    material.opacityNode = float(1);
    this.material = material;

    this.mesh = new THREE.Sprite(material);
    this.mesh.count = CAPACITY;
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 10;
    this.mesh.name = 'ember-fire';
  }

  /** a random number in [0, 1) */
  r(): number {
    this.rand = (this.rand * 16807) % 2147483647;
    return (this.rand - 1) / 2147483646;
  }

  /** a particle born now */
  emit(e: Emit, brightness = 1): void {
    if (this.bornThisFrame > 4200) return;
    this.bornThisFrame++;
    const i = this.head;
    this.head = (this.head + 1) % CAPACITY;
    if (this.head === 0) this.wrapped = true;
    const o = i * 4;
    this.d0[o] = e.x; this.d0[o + 1] = e.y; this.d0[o + 2] = e.z; this.d0[o + 3] = this.time;
    this.d1[o] = e.vx; this.d1[o + 1] = e.vy; this.d1[o + 2] = e.vz; this.d1[o + 3] = e.life;
    this.d2[o] = e.size; this.d2[o + 1] = e.kind; this.d2[o + 2] = this.r(); this.d2[o + 3] = brightness;
    if (this.dirtyFrom < 0) this.dirtyFrom = i;
    this.dirtyTo = i;
    if (e.kind !== SMOKE && e.kind !== SPARK) {
      this.heat.x += e.x * e.size; this.heat.y += e.y * e.size; this.heat.z += e.z * e.size; this.heat.w += e.size;
    }
  }

  /** a puff of `n` flames from a point, spread `spread` m/s round `v` */
  burst(x: number, y: number, z: number, vx: number, vy: number, vz: number, n: number, spread: number, life: number, size: number, kind = FLAME, brightness = 1): void {
    for (let k = 0; k < n; k++) {
      const a = this.r() * Math.PI * 2, u = this.r() * 2 - 1, s = Math.sqrt(1 - u * u), m = spread * Math.cbrt(this.r());
      this.emit({
        x: x + (this.r() - 0.5) * 0.06, y: y + (this.r() - 0.5) * 0.06, z: z + (this.r() - 0.5) * 0.06,
        vx: vx + Math.cos(a) * s * m, vy: vy + u * m, vz: vz + Math.sin(a) * s * m,
        life: life * (0.7 + this.r() * 0.6), size: size * (0.7 + this.r() * 0.6), kind,
      }, brightness);
    }
  }

  /** a trail of flame along a moving point, from where it was to where it is (so a fast swing is still a solid line) */
  trail(ax: number, ay: number, az: number, bx: number, by: number, bz: number, perMetre: number, life: number, size: number, kind = FLAME, drift = 0.25, brightness = 1): void {
    const len = Math.hypot(bx - ax, by - ay, bz - az);
    const n = Math.min(60, Math.max(1, Math.round(len * perMetre)));
    for (let k = 0; k < n; k++) {
      const f = (k + this.r()) / n;
      this.emit({
        x: ax + (bx - ax) * f, y: ay + (by - ay) * f, z: az + (bz - az) * f,
        vx: (this.r() - 0.5) * drift, vy: this.r() * drift, vz: (this.r() - 0.5) * drift,
        life: life * (0.7 + this.r() * 0.6), size: size * (0.75 + this.r() * 0.5), kind,
      }, brightness);
    }
  }

  /** begin a frame: the clock, the budget and the heat's sum */
  begin(time: number): void {
    this.time = time;
    this.uTime.value = time;
    this.bornThisFrame = 0;
    this.heat.x = this.heat.y = this.heat.z = this.heat.w = 0;
  }

  /** end a frame: upload the rows born this frame */
  end(): void {
    if (this.dirtyFrom < 0) return;
    const from = this.dirtyFrom, to = this.dirtyTo;
    for (const a of [this.a0, this.a1, this.a2]) {
      a.clearUpdateRanges();
      if (this.wrapped || to < from) {
        // (the ring wrapped this frame: the end of the buffer and its start)
        if (to < from) {
          a.addUpdateRange(from * 4, (CAPACITY - from) * 4);
          a.addUpdateRange(0, (to + 1) * 4);
        } else {
          a.addUpdateRange(from * 4, (to - from + 1) * 4);
        }
      } else {
        a.addUpdateRange(from * 4, (to - from + 1) * 4);
      }
      a.needsUpdate = true;
    }
    this.wrapped = false;
    this.dirtyFrom = this.dirtyTo = -1;
  }

  dispose(): void {
    this.mesh.removeFromParent();
    this.mesh.geometry.dispose();
    this.material.dispose();
  }
}
