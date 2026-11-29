import * as THREE from 'three/webgpu';
import {
  abs, cameraProjectionMatrix, cameraViewMatrix, dot, float, length, max, mix, mod, modelWorldMatrix,
  normalize, positionGeometry, screenSize, select, smoothstep, vec2, vec3, vec4,
} from 'three/tsl';

/* eslint-disable @typescript-eslint/no-explicit-any -- TSL node graphs are untyped here. */
export type N = any;

/** The walkable disc ends here; no floor geometry or shading may reach past it. */
export const OUTER_RADIUS = 14;

export const v3 = (vector: THREE.Vector3): N => vec3(vector.x, vector.y, vector.z);
export const linear = (hex: string) => new THREE.Color(hex);

/** Where the reveal field sits and how present it is (0 in previews and high flight). */
export interface FieldState { x: number; z: number; presence: number }

/**
 * Track the player's feet exactly. Nothing is smoothed or remembered, so the field can
 * never trail behind a runner; only its presence eases in and out (flight, previews).
 */
export function followFeet(state: FieldState, feet: THREE.Vector3 | null | undefined, dt: number): void {
  const step = Number.isFinite(dt) && dt > 0 ? dt : 0;
  if (!feet) {
    state.presence = Math.max(0, state.presence - step * 3);
    return;
  }
  state.x = feet.x;
  state.z = feet.z;
  const grounded = 1 - THREE.MathUtils.smoothstep(feet.y, 0.5, 5);
  state.presence += (grounded - state.presence) * Math.min(1, step * 4);
}

/**
 * Pointy-top hexagon cell of a honeycomb whose cells are `size` metres across the flats.
 * `edge` is the exact distance to the wall (0 on a wall, 1 at the centre). `soft` and
 * `side` are a rounded version (no creases from corner to centre) for smooth pillow
 * shading: `side` is the outward normal, blended across corners. `id` is the cell centre.
 */
export function honeycomb(xz: N, size: number): { local: N; edge: N; soft: N; side: N; id: N } {
  const p = xz.div(size);
  const s = vec2(1, 1.7320508);
  const a = mod(p, s).sub(s.mul(0.5));
  const b = mod(p.sub(s.mul(0.5)), s).sub(s.mul(0.5));
  const local = select(dot(a, a).lessThan(dot(b, b)), a, b).toVar();
  const q = abs(local);
  const n60 = vec2(0.5, 0.8660254);
  const diagonal = dot(q, n60);
  const signs = vec2(select(local.x.lessThan(0), float(-1), float(1)), select(local.y.lessThan(0), float(-1), float(1)));
  const edge = float(0.5).sub(max(diagonal, q.x)).mul(2).toVar();
  // Wall normal with its two creases (vertical/slanted walls, and the two slanted walls
  // meeting at the top vertex) smoothed over a narrow band.
  const toVertical = smoothstep(-0.06, 0.06, q.x.sub(diagonal));
  const slanted = vec2(local.x.div(0.08).clamp(-1, 1).mul(0.5), signs.y.mul(0.8660254));
  const wall = mix(slanted, vec2(signs.x, 0), toVertical);
  // Follow the hexagon near its walls but become circular toward the centre, so a
  // pillow shaded from `soft` and `side` is a smooth dome with no corner creases.
  const round = smoothstep(0.02, 0.55, edge);
  const radial = float(1).sub(length(local).mul(2));
  const soft = mix(edge, radial, round).max(0).toVar();
  const side = normalize(mix(wall, local.div(length(local).max(1e-4)), round)).toVar();
  return { local, edge, soft, side, id: p.sub(local) };
}

/**
 * Clip position for something that should look infinitely far away while keeping its
 * real perspective: x/y come from the true position (so it parallaxes as you walk),
 * depth is pinned just inside the far plane. Every camera profile (far 200–450 m) and
 * portal preview therefore draws it, behind everything in the room.
 */
export function farPlaneClip(viewPosition: N): N {
  const clip = cameraProjectionMatrix.mul(vec4(viewPosition, 1)).toVar();
  return vec4(clip.x, clip.y, clip.w.mul(0.99996), clip.w);
}

/** Metres covered by one pixel at a given view-space depth. */
export function metresPerPixel(depth: N): N {
  const focal = (cameraProjectionMatrix as N).element(1).y;
  return depth.mul(2).div(focal.mul(screenSize.y).max(1));
}

/**
 * Instanced camera-facing Gaussian sprite. `centre` is in the owning object's space,
 * `sigma` its world size. Sprites smaller than `minPixels` are drawn at that size with
 * their flux conserved, so distant stars stay crisp, single points that never shimmer.
 */
export function spriteVertex(centre: N, sigma: N, extent: number, minPixels = 0.75, visible: N = float(1)) {
  const view = cameraViewMatrix.mul(modelWorldMatrix.mul(vec4(centre, 1))).xyz.toVar();
  const depth = view.z.negate().max(0.01);
  const pixel = metresPerPixel(depth);
  // Hidden sprites collapse to zero area so they cost no fragments at all.
  const drawn = max(sigma, pixel.mul(minPixels)).mul(visible).toVar();
  const flux = sigma.div(drawn.max(1e-6)).pow(2).mul(visible);
  const corner: N = positionGeometry.xy;
  const clip = farPlaneClip(view.add(vec3(corner.mul(drawn).mul(extent), 0)));
  return { clip, corner, flux, drawn, depth, pixel };
}

/** Unit quad for instanced sprites. */
export function spriteQuad() {
  return new THREE.PlaneGeometry(2, 2);
}

/** A mesh that is drawn but can never be hit, picked or culled away by accident. */
export function ghost<T extends THREE.Object3D>(object: T): T {
  object.frustumCulled = false;
  object.raycast = () => {};
  return object;
}
