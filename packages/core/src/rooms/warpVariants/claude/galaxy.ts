import * as THREE from 'three/webgpu';
import {
  Fn, If, abs, atan, cameraViewMatrix, cos, dot, exp, float, floor, fract, hash, instanceIndex,
  length, log, max, mix, modelWorldMatrix, mx_noise_float, positionGeometry, positionLocal, pow,
  sin, smoothstep, sqrt, uint, varying, vec2, vec3, vec4,
} from 'three/tsl';
import { galaxyBasis, type GalaxyView } from '../../warpSky';
import { farPlaneClip, ghost, linear, spriteQuad, spriteVertex, v3, type N } from './shared';

/**
 * A real, three-dimensional spiral galaxy hanging over the junction.
 *
 * It sits 250 m away and is 190 m in radius, so walking across the 28 m floor shifts
 * its near rim ~7° and its far rim ~2° against the stars at infinity: true parallax.
 * Every part is drawn at the far plane (see `farPlaneClip`) so all camera profiles and
 * portal previews show it complete, behind everything in the room.
 *
 * Motion follows the physics of a real spiral: stars and gas orbit on a flat rotation
 * curve (the core turns several times faster than the rim), while the arm pattern turns
 * rigidly at its own slower speed. Material therefore streams *through* the arms: young
 * blue stars and pink HII regions brighten as they cross an arm and fade downstream, so
 * the arms never wind up however long the clock runs. Layers have different thickness
 * and speeds: diffuse light and dust, old disk stars, arm clusters, HII knots, gas
 * fleece, a 3D bulge, and halo globular clusters.
 */

export const GALAXY_DISTANCE = 250;
export const GALAXY_RADIUS = 190;

/** Flat rotation curve with a solid-body core, in radians per galaxy-clock unit. */
const CORE = 0.06;
const SPEED = 0.0007;
export const orbitRate = (r: number) => SPEED / Math.sqrt(r * r + CORE * CORE);
/** The arm pattern co-rotates with the material at 55% of the disk radius. */
export const PATTERN_RATE = orbitRate(0.55);
const orbitRateNode = (r: N) => float(SPEED).div(sqrt(r.mul(r).add(CORE * CORE)));
/** Two trailing arms with a ~16° pitch. */
const WIND = 2.7;

/**
 * NGC 4536 palette (Hubble composite; NASA 2025 and ESA/Hubble potw1715a), re-sampled
 * from the reference pixels: cream-white nucleus, peach bulge, mauve-cream old disk,
 * blue-white young arms, sparse pink-magenta HII, brown dust.
 */
export const CLAUDE_GALAXY_PALETTE = {
  nucleus: '#fff5e8',
  bulge: '#f8c597',
  bulgeOuter: '#d9ad92',
  oldDisk: '#cbb6a6',
  youngArm: '#7495ec',
  cluster: '#cddcff',
  hii: '#f26fb3',
  hiiLilac: '#d790f0',
  dust: '#6b3a22',
  globular: '#ffe1b5',
} as const;
const P = CLAUDE_GALAXY_PALETTE;
const tint = (hex: string): N => vec3(...linear(hex).toArray() as [number, number, number]);

const rotate = (p: N, angle: N): N => {
  const c = cos(angle), s = sin(angle);
  return vec2(p.x.mul(c).sub(p.y.mul(s)), p.x.mul(s).add(p.y.mul(c)));
};

/** Phase of the rigid two-armed pattern at pattern-frame position `pp` (disk units). */
const armPhase = (pp: N, r: N): N => atan(pp.y, pp.x).mul(2)
  .add(log(r.add(0.012)).mul(2 * WIND))
  .add(mx_noise_float(vec3(pp.mul(2.3), 0.61)).mul(1.15));
/** 1 on an arm crest; `offset` shifts it downstream (+) or upstream (-) of the shock. */
const crest = (phase: N, offset: number, sharpness: number): N =>
  pow(cos(phase.sub(offset)).mul(0.5).add(0.5), sharpness);

export interface GalaxyFrame {
  centre: THREE.Vector3; normal: THREE.Vector3; u: THREE.Vector3; v: THREE.Vector3;
  major: THREE.Vector3; minor: THREE.Vector3; position: THREE.Vector3; nearUV: THREE.Vector2;
}
export function galaxyFrame(view: GalaxyView): GalaxyFrame {
  const b = galaxyBasis(view);
  const major = new THREE.Vector3().crossVectors(b.minor, b.normal).normalize();
  const near = b.minor.clone().multiplyScalar(b.nearSide);
  return {
    centre: b.centre, normal: b.normal, u: b.u, v: b.v, major, minor: b.minor,
    position: b.centre.clone().multiplyScalar(GALAXY_DISTANCE),
    nearUV: new THREE.Vector2(near.dot(b.u), near.dot(b.v)),
  };
}

/** Disk coordinates (units of the disk radius, z up the axis) to room space. */
const toRoom = (frame: GalaxyFrame, x: N, y: N, z: N): N => v3(frame.position)
  .add(v3(frame.u).mul(x).add(v3(frame.v).mul(y)).add(v3(frame.normal).mul(z)).mul(GALAXY_RADIUS));

const gaussian = (a: N, b: N): N => sqrt(log(a.max(1e-6)).mul(-2)).mul(cos(b.mul(Math.PI * 2)));

/**
 * Variance-preserving two-phase flow noise: texture that is carried round by the
 * differential rotation, re-seeded half a period apart so it shears but never smears.
 */
function flowNoise(p: N, r: N, clock: N, frequency: number, period: number): N {
  const rate = orbitRateNode(r);
  const x = clock.div(period);
  const sample = (shift: number) => {
    const phase = fract(x.add(shift));
    const epoch = fract(floor(x.add(shift)).mul(0.6180339)).mul(97);
    const q = rotate(p, rate.mul(phase).mul(-period));
    return { n: mx_noise_float(vec3(q.mul(frequency), epoch)), w: float(1).sub(abs(phase.mul(2).sub(1))) };
  };
  const a = sample(0), b = sample(0.5);
  return a.n.mul(a.w).add(b.n.mul(b.w)).div(sqrt(a.w.mul(a.w).add(b.w.mul(b.w))).max(0.5));
}

interface SpriteOut { position: N; sigma: N; radiance: N; visible?: N }
interface SpriteSpec {
  name: string;
  /** Distinct small integer per population. */
  seed: number;
  count: number;
  renderOrder: number;
  extent?: number;
  minPixels?: number;
  body: (h: (k: number) => N) => SpriteOut;
}

/** One population of instanced, additive Gaussian sprites computed entirely on the GPU. */
function spriteLayer(spec: SpriteSpec): THREE.Mesh {
  const extent = spec.extent ?? 3;
  const material = new THREE.MeshBasicNodeMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
  });
  material.name = `Claude galaxy · ${spec.name}`;
  const vRadiance = varying(vec3(0), `v${spec.name.replace(/\W/g, '')}Radiance`);
  const vCorner = varying(vec2(0), `v${spec.name.replace(/\W/g, '')}Corner`);
  material.vertexNode = Fn(() => {
    // Integer hashing keeps every population's random streams exact and independent.
    const salt = spec.seed * 16_777_216;
    const h = (k: number) => hash(instanceIndex.mul(uint(16)).add(uint(salt + k)));
    const out = spec.body(h);
    const sprite = spriteVertex(out.position, out.sigma, extent, spec.minPixels ?? 0.75, out.visible ?? float(1));
    vRadiance.assign(out.radiance.mul(sprite.flux));
    vCorner.assign(sprite.corner);
    return sprite.clip;
  })();
  const rim = Math.exp(-0.5 * extent * extent);
  const q = dot(vCorner, vCorner).mul(extent * extent);
  material.colorNode = vRadiance.mul(exp(q.mul(-0.5)).sub(rim).max(0).div(1 - rim));
  const mesh = ghost(new THREE.Mesh(spriteQuad(), material));
  mesh.name = material.name;
  mesh.count = spec.count;
  mesh.renderOrder = spec.renderOrder;
  return mesh;
}

/** Shared orbit for disk populations: Gamma(2) radii, Gaussian thickness, flat rotation. */
function diskOrbit(frame: GalaxyFrame, clock: N, h: (k: number) => N, scale: number, thickness: number) {
  const r = log(h(0).max(1e-4).mul(h(1).max(1e-4))).mul(-scale).toVar();
  const angle = h(2).mul(Math.PI * 2).add(orbitRateNode(r).mul(clock)).toVar();
  const z = gaussian(h(3), h(4)).mul(thickness);
  const x = r.mul(cos(angle)), y = r.mul(sin(angle));
  const patternAngle = angle.sub(clock.mul(PATTERN_RATE));
  const pp = vec2(r.mul(cos(patternAngle)), r.mul(sin(patternAngle)));
  return { r, position: toRoom(frame, x, y, z), phase: armPhase(pp, r) };
}

/**
 * Orbit shared by a small complex of `group` sprites (a star-forming region): the
 * complex follows one orbit and each member sits a few metres from its centre.
 */
function clumpedOrbit(frame: GalaxyFrame, clock: N, h: (k: number) => N, scale: number, thickness: number,
  group: number, spread: number) {
  const salt = 900_000_000 + Math.round(scale * 1000) * 64;
  const shared = (k: number) => hash(instanceIndex.div(uint(group)).mul(uint(16)).add(uint(salt + k)));
  const o = diskOrbit(frame, clock, shared, scale, thickness);
  const jitter = vec3(gaussian(h(0), h(1)), gaussian(h(2), h(3)), gaussian(h(4), h(6)).mul(0.4)).mul(spread * GALAXY_RADIUS);
  return { r: o.r, phase: o.phase, position: o.position.add(jitter), shared };
}

function populations(frame: GalaxyFrame, clock: N): THREE.Mesh[] {
  return [
    // Unresolved gas and young light: big faint sprites that give the arms body and depth.
    spriteLayer({ name: 'fleece', seed: 1, count: 3600, renderOrder: -24, extent: 2.4, body: h => {
      const o = diskOrbit(frame, clock, h, 0.3, 0.014);
      const env = smoothstep(0.06, 0.18, o.r).mul(smoothstep(1.2, 0.75, o.r));
      const lum = crest(o.phase, 0.3, 3).mul(env).mul(h(5).mul(0.6).add(0.4));
      return { position: o.position, sigma: h(6).mul(4).add(2.5), visible: lum.greaterThan(0.03).toFloat(),
        radiance: mix(tint(P.youngArm), tint(P.cluster), h(7).mul(0.5)).mul(lum.mul(0.055)) };
    } }),
    // Old disk stars: a fine cream grain everywhere, thick and slow to reveal shear.
    spriteLayer({ name: 'disk', seed: 2, count: 15000, renderOrder: -23, body: h => {
      const o = diskOrbit(frame, clock, h, 0.22, 0.03);
      const lum = exp(o.r.div(-0.4)).mul(pow(h(5), 5).mul(2.5).add(0.3))
        .mul(crest(o.phase, 0.3, 1.5).mul(0.6).add(0.55)).mul(smoothstep(1.25, 0.8, o.r));
      return { position: o.position, sigma: float(0.07), radiance: mix(tint(P.oldDisk), tint(P.bulge), h(6).mul(0.6)).mul(lum.mul(1.3)) };
    } }),
    // Young clusters: blue-white clumps, born where gas meets the arm shock, fading downstream.
    spriteLayer({ name: 'clusters', seed: 3, count: 30000, renderOrder: -22, body: h => {
      const o = clumpedOrbit(frame, clock, h, 0.28, 0.009, 6, 0.012);
      const env = smoothstep(0.07, 0.17, o.r).mul(smoothstep(1.22, 0.9, o.r));
      const lum = crest(o.phase, 0.5, 3.5).mul(env).mul(pow(h(9), 6).mul(7).add(0.3));
      return { position: o.position, sigma: pow(h(10), 4).mul(0.2).add(0.06), visible: lum.greaterThan(0.025).toFloat(),
        radiance: mix(tint(P.youngArm), tint(P.cluster), h(11)).mul(lum.mul(1.5)) };
    } }),
    // Pink HII regions: rare compact complexes on the arm crest just past the dust lane.
    spriteLayer({ name: 'hii', seed: 4, count: 4800, renderOrder: -21, extent: 2.8, minPixels: 0.9, body: h => {
      const o = clumpedOrbit(frame, clock, h, 0.3, 0.006, 5, 0.006);
      const env = smoothstep(0.1, 0.2, o.r).mul(smoothstep(1.15, 0.85, o.r));
      const lum = crest(o.phase, 0.25, 10).mul(env).mul(o.shared(5).lessThan(0.45).toFloat()).mul(h(9).mul(1.2).add(0.4));
      return { position: o.position, sigma: pow(h(10), 2).mul(0.6).add(0.2), visible: lum.greaterThan(0.08).toFloat(),
        radiance: mix(tint(P.hii), tint(P.hiiLilac), h(11).mul(0.5)).mul(lum.mul(2.6)) };
    } }),
    // Bulge stars: a flattened 3D swarm that whirls fastest of all.
    spriteLayer({ name: 'bulge', seed: 5, count: 5000, renderOrder: -20, body: h => {
      const radius = vec2(gaussian(h(0), h(1)), gaussian(h(2), h(3))).mul(0.055);
      const r = length(radius).toVar();
      const angle = atan(radius.y, radius.x).add(orbitRateNode(r).mul(clock));
      const z = gaussian(h(4), h(5)).mul(0.03);
      const lum = pow(h(6), 6).mul(2).add(0.25).mul(exp(r.div(-0.05)));
      return { position: toRoom(frame, r.mul(cos(angle)), r.mul(sin(angle)), z), sigma: float(0.08),
        radiance: mix(tint(P.bulge), tint(P.nucleus), h(7)).mul(lum.mul(1.6)) };
    } }),
    // Globular clusters in the halo: faint fuzzy points scattered in depth around the disk.
    spriteLayer({ name: 'globulars', seed: 6, count: 110, renderOrder: -4, extent: 2.6, minPixels: 0.9, body: h => {
      const cosT = h(0).mul(2).sub(1), phi = h(1).mul(Math.PI * 2);
      const sinT = sqrt(float(1).sub(cosT.mul(cosT)));
      const radius = sqrt(h(2)).mul(0.95).add(0.2);
      const spin = clock.mul(orbitRate(0.8) * 0.4);
      return { position: toRoom(frame, sinT.mul(cos(phi.add(spin))).mul(radius), sinT.mul(sin(phi.add(spin))).mul(radius), cosT.mul(radius).mul(0.7)),
        sigma: h(3).mul(0.12).add(0.1), radiance: tint(P.globular).mul(h(4).mul(0.6).add(0.25)) };
    } }),
  ];
}

/**
 * Spheroidal bulge as an exact impostor: the projected shape of a flattened ellipsoid
 * is recomputed for every camera, so it stays round-ish and solid from any viewpoint
 * instead of looking like a painted oval on the disk.
 */
function bulgeImpostor(frame: GalaxyFrame): THREE.Mesh {
  const material = new THREE.MeshBasicNodeMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
  });
  material.name = 'Claude galaxy · bulge';
  const half = GALAXY_RADIUS * 0.6;
  const vOffset = varying(vec2(0), 'vClaudeBulgeOffset');
  material.vertexNode = Fn(() => {
    const centre = cameraViewMatrix.mul(modelWorldMatrix.mul(vec4(v3(frame.position), 1))).xyz;
    const offset = positionGeometry.xy.mul(half);
    vOffset.assign(offset);
    return farPlaneClip(centre.add(vec3(offset, 0)));
  })();
  material.colorNode = Fn(() => {
    const axis = (d: THREE.Vector3) => cameraViewMatrix.mul(modelWorldMatrix.mul(vec4(v3(d), 0))).xy;
    const a = axis(frame.major).toVar(), b = axis(frame.minor).toVar(), c = axis(frame.normal).toVar();
    const x = vOffset;
    // Elliptical radius (in metres) of a projected ellipsoid with axis ratio `q`.
    const radius = (q: number) => {
      const A = a.x.mul(a.x).add(b.x.mul(b.x)).add(c.x.mul(c.x).mul(q * q));
      const B = a.x.mul(a.y).add(b.x.mul(b.y)).add(c.x.mul(c.y).mul(q * q));
      const C = a.y.mul(a.y).add(b.y.mul(b.y)).add(c.y.mul(c.y).mul(q * q));
      const det = A.mul(C).sub(B.mul(B)).max(1e-6);
      return sqrt(C.mul(x.x).mul(x.x).sub(B.mul(x.x).mul(x.y).mul(2)).add(A.mul(x.y).mul(x.y)).div(det));
    };
    const R = GALAXY_RADIUS;
    const core = radius(0.85).div(R * 0.0075);
    const bulge = radius(0.62).div(R * 0.032);
    const outer = radius(0.48).div(R * 0.1);
    const light = tint(P.nucleus).mul(exp(core.mul(core).mul(-0.5)).mul(7))
      .add(tint(P.bulge).mul(exp(bulge.negate()).mul(1.9)))
      .add(tint(P.bulgeOuter).mul(exp(outer.negate()).mul(0.32)));
    const square = max(abs(positionGeometry.x), abs(positionGeometry.y));
    return light.mul(smoothstep(1, 0.85, square));
  })();
  const mesh = ghost(new THREE.Mesh(spriteQuad(), material));
  mesh.name = material.name;
  mesh.renderOrder = -26;
  return mesh;
}

/**
 * Continuous light and dust in the disk plane. Drawn after the stars with
 * (One, OneMinusSrcAlpha) blending: it adds its own light and its dust dims everything
 * behind it, including the bulge, so lanes silhouette the core on the near side.
 */
function diskLayer(frame: GalaxyFrame, clock: N): THREE.Mesh {
  const R = GALAXY_RADIUS;
  const geometry = new THREE.CircleGeometry(R * 1.3, 144);
  const material = new THREE.MeshBasicNodeMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  });
  material.name = 'Claude galaxy · disk light and dust';
  material.vertexNode = farPlaneClip(cameraViewMatrix.mul(modelWorldMatrix.mul(vec4(positionLocal, 1))).xyz);
  const surface = Fn(() => {
    const p = positionLocal.xy.div(R).toVar();
    const r = length(p).toVar();
    const out = vec4(0).toVar();
    If(r.lessThan(1.3), () => {
      const pp = rotate(p, clock.mul(-PATTERN_RATE));
      const phase = armPhase(pp, r).toVar();
      const arm = crest(phase, 0.4, 3.2).toVar();
      const lane = crest(phase, -0.5, 6);
      const n = flowNoise(p, r, clock, 10, 200).toVar();
      const fleece = n.mul(0.5).add(0.5).clamp(0, 1).toVar();
      const filament = pow(float(1).sub(abs(n)).clamp(0, 1), 9).mul(fleece.mul(0.8).add(0.4)).toVar();
      const armZone = smoothstep(0.09, 0.22, r).mul(smoothstep(1.28, 0.62, r)).toVar();
      const disk = exp(r.div(-0.27)).mul(0.34).mul(fleece.mul(0.4).add(0.8)).mul(smoothstep(1.3, 0.7, r));
      const young = arm.mul(armZone).mul(exp(r.div(-0.85))).mul(pow(fleece, 1.6).mul(1.4).add(0.4));
      const between = float(1).sub(arm).mul(armZone).mul(exp(r.div(-0.5))).mul(0.06).mul(fleece);
      const innerRing = exp(pow(r.sub(0.16).div(0.05), 2).negate()).mul(fleece.mul(0.8).add(0.35)).mul(0.32);
      const nuclearRing = exp(pow(r.sub(0.043).div(0.012), 2).negate()).mul(fleece.add(0.4)).mul(0.75);
      const haze = pow(arm, 6).mul(armZone).mul(pow(fleece, 4)).mul(0.18);
      const light = tint(P.oldDisk).mul(disk.add(between))
        .add(mix(tint(P.oldDisk), tint(P.bulge), 0.5).mul(innerRing))
        .add(mix(tint(P.youngArm), tint(P.cluster), pow(arm, 3).mul(0.45)).mul(young.mul(0.95)))
        .add(mix(tint(P.hii), tint(P.bulge), 0.55).mul(nuclearRing))
        .add(tint(P.hii).mul(haze));
      // Dust: lanes on the concave (upstream) side of each arm, feathery filaments carried
      // by the shear, and a mottled nuclear veil that is heaviest on the near side.
      // Lanes are patchy and feathered, not continuous lines; only a trace of filaments
      // crosses the inter-arm disk.
      const patches = smoothstep(0.3, 0.8, fleece);
      const laneDust = lane.mul(patches.mul(1.3).add(filament.mul(0.9)).add(0.25))
        .mul(smoothstep(0.05, 0.15, r)).mul(smoothstep(1.1, 0.5, r)).mul(2.1);
      const flocDust = filament.mul(patches).mul(0.18).mul(exp(r.div(-0.45))).mul(smoothstep(0.03, 0.1, r));
      const near = smoothstep(-0.02, 0.07, dot(p, vec2(frame.nearUV.x, frame.nearUV.y)));
      const nuclearDust = exp(r.div(-0.075)).mul(filament.mul(1.8).add(0.25)).mul(mix(0.2, 1.4, near))
        .mul(smoothstep(0.008, 0.03, r));
      const tau = laneDust.add(flocDust).add(nuclearDust).toVar();
      const transmit = exp(vec3(tau.mul(-0.5), tau.mul(-0.78), tau.mul(-1.15)));
      const absorbed = float(1).sub(exp(tau.mul(-0.85)));
      // Light scattered and reddened by dust in front of the bright core reads as brown.
      const glow = exp(r.div(-0.07)).mul(1.3).add(exp(r.div(-0.3)).mul(0.25));
      const edge = smoothstep(1.3, 1.0, r);
      const radiance = light.mul(mix(transmit, vec3(1), 0.3)).add(tint(P.dust).mul(absorbed.mul(glow).mul(0.32)));
      out.assign(vec4(radiance.mul(edge), absorbed.mul(edge)));
    });
    return out;
  })();
  material.colorNode = surface.rgb;
  material.opacityNode = surface.a;
  const mesh = ghost(new THREE.Mesh(geometry, material));
  mesh.name = material.name;
  mesh.matrixAutoUpdate = false;
  mesh.matrix.makeBasis(frame.u, frame.v, frame.normal).setPosition(frame.position);
  mesh.renderOrder = -12;
  return mesh;
}

export interface LayeredGalaxy { group: THREE.Group; dispose(): void }

export async function createLayeredGalaxy(view: GalaxyView, clock: N, breathe: () => Promise<void>): Promise<LayeredGalaxy> {
  const frame = galaxyFrame(view);
  const group = new THREE.Group();
  group.name = 'Claude layered galaxy';
  group.add(bulgeImpostor(frame));
  await breathe();
  for (const layer of populations(frame, clock)) {
    group.add(layer);
    await breathe();
  }
  group.add(diskLayer(frame, clock));
  return {
    group,
    dispose() {
      group.traverse(object => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry.dispose();
        (object.material as THREE.Material).dispose();
      });
      group.removeFromParent();
    },
  };
}
