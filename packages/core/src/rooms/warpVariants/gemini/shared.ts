import * as THREE from 'three/webgpu';
import {
  abs, color, dot, float, fwidth, max, mix, mod, select, smoothstep, vec2, vec3,
} from 'three/tsl';

/* eslint-disable @typescript-eslint/no-explicit-any -- TSL node graphs are untyped here. */
export type N = any;

/** Maximum visible and geometric floor radius enforced by the warp junction boundary. */
export const GEMINI_FLOOR_MAX_RADIUS = 14;

/**
 * Observational Hubble composite palette for NGC 4536 (NASA/ESA 2025 & potw1715a),
 * tuned for ACES Filmic HDR tone mapping (exposure 1.05).
 */
export const GEMINI_GALAXY_PALETTE = {
  nucleus: '#fff6ea',
  coreWarm: '#ffcf9e',
  bulge: '#efb480',
  oldDisk: '#bfa7a8',
  armDeep: '#6c8de8',
  armBright: '#9bb8ff',
  obCluster: '#d0e2ff',
  hiiCore: '#ff7ac4',
  hiiHalo: '#df4b96',
  dustRim: '#d98952',
  space: '#020308',
} as const;

/** State for zero-lag continuous player tracking on the forcefield floor. */
export interface GeminiPlayerFieldState {
  x: number;
  z: number;
  presence: number;
  elapsed: number;
}

/**
 * Tracks the active player's feet with zero positional lag and no trailing history.
 * Only `presence` eases smoothly when ascending into flight or leaving for preview mode.
 */
export function followPlayerStrict(
  state: GeminiPlayerFieldState,
  feet: THREE.Vector3 | null | undefined,
  dt: number,
): void {
  const safeDt = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.1) : 0;
  state.elapsed += safeDt;
  if (!feet) {
    state.presence = Math.max(0, state.presence - safeDt * 3.2);
    return;
  }
  // Exact current position: never smooth X/Z so no wake trails behind a runner.
  state.x = feet.x;
  state.z = feet.z;
  const grounded = 1 - THREE.MathUtils.smoothstep(feet.y, 0.45, 4.8);
  state.presence += (grounded - state.presence) * Math.min(1, safeDt * 5.0);
}

/** Helper to wrap a Three.js Vector3 as a TSL vec3 constant node. */
export const v3 = (vec: THREE.Vector3): N => vec3(vec.x, vec.y, vec.z);

/** Helper to wrap an sRGB hex string as a linear TSL color node. */
export const hexColor = (hex: string): N => color(new THREE.Color(hex));

/** Antialiased hairline/band around the zero crossing of `d`. */
export const aaLine = (d: N, halfWidth: number): N => {
  const fw = max(fwidth(d), 1e-4);
  return float(1).sub(smoothstep(float(halfWidth), fw.add(halfWidth), abs(d)));
};

/**
 * Creates a fresh per-instance quad geometry matching Three.js's Sprite layout
 * so disposing a Sprite never disposes Three's internal global shared geometry.
 */
export function createOwnedSpriteQuadGeometry(): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array([
    -0.5, -0.5, 0,
     0.5, -0.5, 0,
     0.5,  0.5, 0,
    -0.5,  0.5, 0,
  ]);
  const uvs = new Float32Array([
    0, 0,
    1, 0,
    1, 1,
    0, 1,
  ]);
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return geometry;
}

/**
 * Analytical hexagonal lattice metric in XZ space.
 * Returns edge distance (0 on wall, 0.5 at cell center), normalized local coords,
 * continuous cell center ID, and a smoothly chamfered 2D outward wall normal for
 * pseudo-3D bevel lighting without binary cell stepping.
 */
export function sampleHexLattice(xz: N, cellWidth: number, flatTop = false) {
  const input = flatTop ? vec2(xz.y, xz.x) : xz;
  const p = input.div(cellWidth);
  const s = vec2(1.0, 1.7320508);
  const halfS = s.mul(0.5);
  const a = mod(p, s).sub(halfS);
  const b = mod(p.sub(halfS), s).sub(halfS);
  const useA = dot(a, a).lessThan(dot(b, b));
  const local = select(useA, a, b);
  const cellCenter = p.sub(local);
  const q = abs(local);
  const diag = dot(q, vec2(0.5, 0.8660254));
  const hexRadius = max(diag, q.x);
  const edgeDist = float(0.5).sub(hexRadius).max(0.0);

  // C-infinity smooth outward wall normal: smooth sign factors avoid any crease along x=0 or y=0,
  // and blending with the continuous radial cell vector gives a seamless optical-lens bevel.
  const sx = local.x.div(q.x.add(0.035));
  const sy = local.y.div(q.y.add(0.035));
  const nVert = vec2(sx, 0.0);
  const nDiag = vec2(sx.mul(0.5), sy.mul(0.8660254));
  const cornerBlend = smoothstep(-0.06, 0.06, q.x.sub(diag));
  const edgeNormal = mix(nDiag, nVert, cornerBlend);
  const radialDome = local.mul(2.0);
  const wallWeight = smoothstep(0.20, 0.02, edgeDist);
  const rawNormal = mix(radialDome, edgeNormal, wallWeight);
  const wallNormal = flatTop ? vec2(rawNormal.y, rawNormal.x) : rawNormal;

  return { edgeDist, hexRadius, local, cellCenter, wallNormal };
}

/** Disposes an array of GPU resources safely and clears the list. */
export function disposeAll(resources: Array<{ dispose(): void }>): void {
  for (const item of resources) item.dispose();
  resources.length = 0;
}
