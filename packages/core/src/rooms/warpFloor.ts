import * as THREE from 'three/webgpu';
import {
  Fn, abs, color, dot, exp, float, fwidth, length, max, min, mix, mod, mx_noise_float, normalize,
  positionLocal, select, smoothstep, time, uniform, vec2, vec3, vec4,
} from 'three/tsl';
import { warpDefaults, type WarpSettings } from './warpTuning';

/* eslint-disable @typescript-eslint/no-explicit-any -- TSL node graphs are untyped here. */
type N = any;

/** How far from the player's feet the floor lights up, in metres. */
export const FLOOR_GLOW_RADIUS = 5.5;

/** Where the glow is centred and how strongly it shows (0 in previews, 1 underfoot). */
export interface FloorGlowState { x: number; z: number; presence: number }

/**
 * Keep the reveal centred on the player with no stored footsteps or trailing history.
 * Only presence fades; moving and teleporting update the centre immediately.
 */
export function followPlayer(state: FloorGlowState, feet: THREE.Vector3 | null | undefined, dt: number): void {
  if (!feet) {
    state.presence = Math.max(0, state.presence - Math.max(0, dt) * 3);
    return;
  }
  // Follow the current position exactly: smoothing the centre creates a wake behind a runner.
  state.x = feet.x;
  state.z = feet.z;
  const height = 1 - THREE.MathUtils.smoothstep(feet.y, 0.5, 5);
  state.presence += (height - state.presence) * Math.min(1, dt * 4);
}

export const HEX_SCALE = 0.45;

/** Antialiased line of half-width `w` around the zero of `d`. */
const line = (d: N, w: number) => {
  const fw = max(fwidth(d), 1e-4);
  return float(1).sub(smoothstep(float(w), fw.add(w), abs(d)));
};

/**
 * Translucent hexagonal force-field floor in the spirit of Bruno Simon's Three.js
 * Journey shield lesson (independently re-implemented here): a faint resting surface and
 * continuous per-fragment fields reveal graduated cell rims around the current player.
 */
export function createWarpFloor(radius: number, walkRadius: number, gateRadius: number, accent: string) {
  // Match the visible surface to the outer guide circle exactly: no hexes beyond it.
  const surfaceRadius = Math.min(radius, walkRadius);
  const geometry = new THREE.CircleGeometry(surfaceRadius, 192);
  geometry.rotateX(-Math.PI / 2);
  const state: FloorGlowState = { x: 0, z: 0, presence: 0 };
  const centre = uniform(new THREE.Vector2());
  const presence = uniform(0);
  const effect = uniform(warpDefaults.floorEffect);
  const restingOpacity = uniform(warpDefaults.opacityDefault);
  const activeOpacity = uniform(warpDefaults.opacityActive);
  const material = new THREE.MeshBasicNodeMaterial({
    transparent: true, depthWrite: false, blending: THREE.NormalBlending, side: THREE.DoubleSide, fog: false,
  });
  material.name = 'Warp floor glow';
  const glowTint = new THREE.Color('#bcd2ff').lerp(new THREE.Color(accent), 0.35);
  const cueTint = new THREE.Color('#d9e4ff').lerp(new THREE.Color(accent), 0.6);
  const surface = Fn(() => {
    const xz = positionLocal.xz;
    const relative = xz.sub(centre);
    const distance = length(relative);
    const soft = float(1).sub(smoothstep(0.6, FLOOR_GLOW_RADIUS, distance));
    // A continuous spatial field, never evaluated at a cell centre or stepped in time.
    const drift = vec3(xz.mul(0.38), time.mul(0.045));
    const silk = mx_noise_float(drift).mul(0.65).add(mx_noise_float(drift.mul(2.1)).mul(0.18));
    const organic = float(1).sub(smoothstep(0.6, FLOOR_GLOW_RADIUS, distance.add(silk)));
    const reveal = select(effect.equal(1), organic, soft).mul(presence).toVar();
    const glow = reveal;
    // Pointy hex grid, 0.45 m across.
    const p = xz.div(HEX_SCALE);
    const s = vec2(1, 1.7320508);
    const a = mod(p, s).sub(s.mul(0.5));
    const b = mod(p.sub(s.mul(0.5)), s).sub(s.mul(0.5));
    const local = select(dot(a, a).lessThan(dot(b, b)), a, b);
    const q = abs(local);
    const edgeDistance = float(0.5).sub(max(dot(q, normalize(s)), q.x));
    const edges = line(edgeDistance, 0.012);
    // Broad opacity gradient within each cell, not a binary outline.
    const bevel = exp(max(edgeDistance, 0).div(-0.10));
    const innerRim = exp(max(edgeDistance, 0).div(-0.035));
    const edgeOnly = effect.equal(2);
    const edgeProfile = bevel.mul(0.7).add(edges.mul(0.15));
    const cellProfile = select(edgeOnly, edgeProfile.add(0.035), edgeProfile.add(0.15));
    const opacityLevel = mix(restingOpacity, activeOpacity, reveal);
    const luminous = select(edgeOnly, innerRim.mul(1.8).add(edges.mul(1.2)),
      bevel.mul(0.8).add(edges.mul(0.9)).add(0.08));
    const radiance = color(glowTint).mul(luminous.mul(reveal.mul(1.4).add(0.4)))
      .add(color('#e4edff').mul(innerRim).mul(reveal).mul(0.35));
    // Orienting cues, faint everywhere and brighter underfoot: the promenade's twin
    // lines, the side axis's dashes, the centre ring and the edge of the walkable disc.
    const r = length(xz);
    const inLane = smoothstep(gateRadius + 0.2, gateRadius - 0.6, abs(xz.y));
    const promenade = line(abs(xz.x).sub(1.4), 0.012).mul(inLane);
    const dashPhase = mod(abs(xz.x).sub(4), 1.8);
    const dashes = line(xz.y, 0.03).mul(smoothstep(1.28, 1.22, dashPhase))
      .mul(smoothstep(3.9, 4.0, abs(xz.x))).mul(smoothstep(gateRadius - 0.4, gateRadius - 0.6, abs(xz.x)));
    const rings = line(r.sub(3.8), 0.012).add(line(r.sub(surfaceRadius - 0.025), 0.025).mul(0.8));
    const cues = promenade.add(dashes.mul(0.7)).add(rings).mul(glow.mul(0.18).add(0.03));
    const fade = float(1).sub(smoothstep(surfaceRadius - 0.015, surfaceRadius, r));
    const opacity = opacityLevel.mul(min(cellProfile, 1)).mul(fade);
    // No alpha cancellation: both opacity controls genuinely control transmission,
    // including turning the surface fully off when both are zero.
    return vec4(radiance.add(color(cueTint).mul(min(cues, 1))), opacity);
  })();
  material.colorNode = surface.rgb;
  material.opacityNode = surface.a;
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'Warp floor glow';
  mesh.position.y = 0.004;
  mesh.renderOrder = 1;
  mesh.userData.glow = state;
  return {
    mesh,
    setSettings(settings: WarpSettings) {
      effect.value = settings.floorEffect;
      restingOpacity.value = settings.opacityDefault;
      activeOpacity.value = settings.opacityActive;
    },
    update(feet: THREE.Vector3 | null | undefined, dt: number) {
      followPlayer(state, feet, dt);
      centre.value.set(state.x, state.z);
      presence.value = state.presence;
    },
  };
}
