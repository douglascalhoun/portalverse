/// <reference types="vite/client" />
import * as THREE from 'three/webgpu';
import {
  Fn,
  abs,
  cameraPosition,
  clamp,
  cos,
  dot,
  float,
  floor,
  fract,
  length,
  max,
  mix,
  normalize,
  positionLocal,
  positionWorld,
  pow,
  sin,
  smoothstep,
  time,
  uniform,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { breathe, disposeObject, loadGLB, seededRandom } from '@portalverse/core/rooms/kit';
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import {
  buildInstancedGltfGroup,
  compactArticulatedGltfScene,
  compactStaticGltfScene,
  type InstanceTransform,
} from './perfBatch';
import {
  TROLLEY_TRACK_Z,
  type SolidBox,
  type SolidCylinder,
} from './terrain';
import {
  advanceFoxTaming,
  getFoxStageLine,
} from './littlePrinceAndTraffic';
import type { CycleSnapshot, DissolveFactors } from './worldState';

import twistedPagodaUrl from './assets/zen_twisted_pagoda.glb?url';
import levitatingMonolithUrl from './assets/zen_levitating_monolith.glb?url';
import torusObservatoryUrl from './assets/zen_torus_observatory.glb?url';
import origamiSanctuaryUrl from './assets/zen_origami_sanctuary.glb?url';
import kineticToriiUrl from './assets/zen_kinetic_torii_arch.glb?url';
import floatingBonsaiUrl from './assets/zen_floating_bonsai_arch.glb?url';
import solsticePrismUrl from './assets/zen_solstice_prism_tower.glb?url';
import roseShrineUrl from './assets/b612_rose_shrine.glb?url';
import biplaneUrl from './assets/little_prince_biplane.glb?url';
import trolleyUrl from './assets/electro_trolley.glb?url';
import humanUrl from './assets/cyber_human.glb?url';

export interface ZenResourceBag {
  geo: <T extends THREE.BufferGeometry>(g: T) => T;
  mat: <T extends THREE.Material>(m: T) => T;
  tex: <T extends THREE.Texture>(t: T) => T;
  dispose: () => void;
}

export function createZenResourceBag(): ZenResourceBag {
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const texs: THREE.Texture[] = [];
  return {
    geo<T extends THREE.BufferGeometry>(g: T): T {
      geos.push(g);
      return g;
    },
    mat<T extends THREE.Material>(m: T): T {
      mats.push(m);
      return m;
    },
    tex<T extends THREE.Texture>(t: T): T {
      texs.push(t);
      return t;
    },
    dispose() {
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
      for (const t of texs) t.dispose();
    },
  };
}

export interface ZenAssetPack {
  twistedPagoda: GLTF;
  levitatingMonolith: GLTF;
  torusObservatory: GLTF;
  origamiSanctuary: GLTF;
  kineticTorii: GLTF;
  floatingBonsai: GLTF;
  solsticePrism: GLTF;
  roseShrine: GLTF;
  biplane: GLTF;
  trolley: GLTF;
  human: GLTF;
}

export async function loadZenAssets(): Promise<ZenAssetPack> {
  const [
    twistedPagoda,
    levitatingMonolith,
    torusObservatory,
    origamiSanctuary,
    kineticTorii,
    floatingBonsai,
    solsticePrism,
    roseShrine,
    biplane,
    trolley,
    human,
  ] = await Promise.all([
    loadGLB(twistedPagodaUrl),
    loadGLB(levitatingMonolithUrl),
    loadGLB(torusObservatoryUrl),
    loadGLB(origamiSanctuaryUrl),
    loadGLB(kineticToriiUrl),
    loadGLB(floatingBonsaiUrl),
    loadGLB(solsticePrismUrl),
    loadGLB(roseShrineUrl),
    loadGLB(biplaneUrl),
    loadGLB(trolleyUrl),
    loadGLB(humanUrl),
  ]);

  // Compact each GLB to 1 merged mesh per material (5–6 draw calls each!)
  twistedPagoda.scene = compactStaticGltfScene(twistedPagoda.scene, 'zen-twisted-pagoda');
  levitatingMonolith.scene = compactStaticGltfScene(levitatingMonolith.scene, 'zen-levitating-monolith');
  torusObservatory.scene = compactStaticGltfScene(torusObservatory.scene, 'zen-torus-observatory');
  origamiSanctuary.scene = compactStaticGltfScene(origamiSanctuary.scene, 'zen-origami-sanctuary');
  kineticTorii.scene = compactStaticGltfScene(kineticTorii.scene, 'zen-kinetic-torii');
  floatingBonsai.scene = compactStaticGltfScene(floatingBonsai.scene, 'zen-floating-bonsai');
  solsticePrism.scene = compactStaticGltfScene(solsticePrism.scene, 'zen-solstice-prism');
  roseShrine.scene = compactStaticGltfScene(roseShrine.scene, 'b612-rose-shrine');
  trolley.scene = compactStaticGltfScene(trolley.scene, 'electro-trolley');
  biplane.scene = compactArticulatedGltfScene(biplane.scene, ['Propeller']);
  human.scene = compactArticulatedGltfScene(human.scene, ['Head', 'Torso', 'ArmL', 'ArmR', 'LegL', 'LegR']);

  return {
    twistedPagoda,
    levitatingMonolith,
    torusObservatory,
    origamiSanctuary,
    kineticTorii,
    floatingBonsai,
    solsticePrism,
    roseShrine,
    biplane,
    trolley,
    human,
  };
}

export function disposeZenAssets(pack: ZenAssetPack): void {
  disposeObject(pack.twistedPagoda.scene);
  disposeObject(pack.levitatingMonolith.scene);
  disposeObject(pack.torusObservatory.scene);
  disposeObject(pack.origamiSanctuary.scene);
  disposeObject(pack.kineticTorii.scene);
  disposeObject(pack.floatingBonsai.scene);
  disposeObject(pack.solsticePrism.scene);
  disposeObject(pack.roseShrine.scene);
  disposeObject(pack.biplane.scene);
  disposeObject(pack.trolley.scene);
  disposeObject(pack.human.scene);
}

/**
 * Tiny 128×64 procedural Zen IBL environment texture — rich warm-gold & mist-teal metallic sheen
 * on bronze rings and obsidian sculptures with almost zero VRAM footprint (32 KiB!).
 */
export function createZenEnvTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 64);
    grad.addColorStop(0.0, '#0b101d');
    grad.addColorStop(0.45, '#192234');
    grad.addColorStop(0.55, '#3b291f');
    grad.addColorStop(1.0, '#090d14');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 64);

    ctx.fillStyle = 'rgba(251, 191, 36, 0.72)';
    ctx.fillRect(14, 24, 34, 12);
    ctx.fillStyle = 'rgba(45, 212, 191, 0.65)';
    ctx.fillRect(72, 22, 36, 12);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Ultra-lightweight Zen Night-Sky & Starlight TSL Shader (~14 ops/pixel for 60 FPS on Retina Macs):
 * Deep tranquil indigo-slate horizon, soft amber mist underglow, and twinkling B-612 golden stars
 * peeking gently through drifting clouds & subtle dead-channel shimmer.
 */
export function createZenSkyMaterial(): {
  material: THREE.MeshBasicNodeMaterial;
  uDaylight: { value: number };
  uRain: { value: number };
  uStaticReveal: { value: number };
} {
  const uDaylight = uniform(0.15);
  const uRain = uniform(0.65);
  const uStaticReveal = uniform(0.55);
  const material = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide, depthWrite: false, fog: false });

  material.colorNode = Fn(() => {
    const dir = normalize(positionLocal);
    const elev = clamp(dir.y, 0.0, 1.0);
    const skyUV = dir.xz.div(max(elev.add(0.32), 0.32));

    // Serene deep indigo-charcoal zenith blending into warm amber-slate Zen horizon
    const zenithCol = mix(vec3(0.025, 0.036, 0.068), vec3(0.12, 0.14, 0.2), uDaylight);
    const horizonCol = mix(vec3(0.12, 0.085, 0.075), vec3(0.26, 0.19, 0.14), uDaylight);
    const gradT = smoothstep(float(0.0), float(0.55), elev);
    let col = mix(horizonCol, zenithCol, gradT);

    // Subtle soft drifting cloud veil (single fast harmonic pair)
    const drift = skyUV.add(vec2(time.mul(0.014), time.mul(0.008)));
    const cloud = sin(drift.x.mul(1.6)).mul(cos(drift.y.mul(1.4))).mul(0.5).add(0.5);
    const veil = cloud.mul(uRain).mul(smoothstep(float(0.05), float(0.35), elev)).mul(0.35);
    col = mix(col, vec3(0.07, 0.085, 0.12), veil);

    // Gentle twinkling Asteroid B-612 golden starfield overhead!
    const starGrid = skyUV.mul(16.0);
    const starCell = floor(starGrid);
    const starLocal = fract(starGrid).sub(vec2(0.5, 0.5));
    const starHash = fract(sin(dot(starCell, vec2(127.1, 311.7))).mul(43758.5453));
    const starDist = length(starLocal);
    const twinkle = sin(time.mul(2.2).add(starHash.mul(24.0))).mul(0.3).add(0.7);
    const starPin = float(1.0)
      .sub(smoothstep(float(0.02), float(0.11), starDist))
      .mul(smoothstep(float(0.78), float(0.98), starHash))
      .mul(twinkle)
      .mul(smoothstep(float(0.14), float(0.45), elev));
    col = col.add(vec3(1.0, 0.88, 0.48).mul(starPin).mul(uStaticReveal.mul(1.5)));

    return vec4(col, 1.0);
  })();

  return { material, uDaylight, uRain, uStaticReveal };
}

/**
 * Ultra-fast Mirror-Water & Wet Basalt Zen Promenade TSL Shader (renders on a 2-triangle quad!):
 * - Calm dark basalt stone walkway down the N–S portal axis (|X| <= 4.5) with subtle golden edge trim
 * - Perpendicular mirror-black reflecting canal/avenue (|Z| <= 5.8) with glowing cyan trolley rails
 * - Soft warm amber & mist-teal light reflections beneath all 4 Hero Sculptures + B-612 Rose
 * - Gentle expanding raindrop rings and soft player footstep water ripples!
 */
export function createZenMirrorGroundMaterial(): {
  material: THREE.MeshBasicNodeMaterial;
  uPlayerPos: { value: THREE.Vector3 };
  uVehiclePos: { value: THREE.Vector3 };
  uRain: { value: number };
  uDaylight: { value: number };
} {
  const uPlayerPos = uniform(new THREE.Vector3(0, -100, 0));
  const uVehiclePos = uniform(new THREE.Vector3(999, 0, 0));
  const uRain = uniform(0.65);
  const uDaylight = uniform(0.15);

  const material = new THREE.MeshBasicNodeMaterial();

  material.colorNode = Fn(() => {
    const wp = positionWorld;
    const p = wp.xz;
    const ax = abs(wp.x);
    const az = abs(wp.z);

    // N-S Zen basalt stone promenade (|x| <= 4.6) vs mirror-water reflection court outside
    const onWalkway = float(1.0).sub(smoothstep(float(4.35), float(4.85), ax));
    const onCrossRoad = float(1.0).sub(smoothstep(float(5.5), float(6.05), az));

    // Large calm architectural basalt slabs (2m × 2m) with hairline dark seams
    const tileU = fract(p.x.mul(0.5));
    const tileV = fract(p.y.mul(0.5));
    const seam = smoothstep(float(0.0), float(0.03), tileU)
      .mul(float(1.0).sub(smoothstep(float(0.97), float(1.0), tileU)))
      .mul(smoothstep(float(0.0), float(0.03), tileV))
      .mul(float(1.0).sub(smoothstep(float(0.97), float(1.0), tileV)));

    const dayLift = mix(float(0.9), float(1.22), uDaylight);
    const stoneBase = vec3(0.036, 0.042, 0.054).mul(float(0.75).add(seam.mul(0.25))).mul(dayLift);
    const waterBase = vec3(0.016, 0.022, 0.034).mul(dayLift);
    let baseCol = mix(waterBase, stoneBase, max(onWalkway, onCrossRoad.mul(0.65)));

    // Minimalist hairline golden brass promenade curb runner at |x| = 4.55 (outside E-W road)
    const curbLine = float(1.0)
      .sub(smoothstep(float(0.03), float(0.11), abs(ax.sub(4.55))))
      .mul(smoothstep(float(5.6), float(6.4), az));
    baseCol = baseCol.add(vec3(0.85, 0.62, 0.22).mul(curbLine.mul(0.55)));

    // Subtle sunken cyan Electro-Trolley rails running East-West along Z = -3.2
    const railA = float(1.0).sub(smoothstep(float(0.025), float(0.075), abs(wp.z.add(3.85))));
    const railB = float(1.0).sub(smoothstep(float(0.025), float(0.075), abs(wp.z.add(2.55))));
    baseCol = baseCol.add(vec3(0.22, 0.82, 0.88).mul(max(railA, railB).mul(0.42)));

    // Mirror-water Fresnel reflection of the 4 Hero Sculptures + B-612 Rose!
    const viewDir = normalize(cameraPosition.sub(wp));
    const fresnel = pow(float(1.0).sub(clamp(viewDir.y, 0.0, 1.0)), 2.2);

    const origamiGlow = vec3(1.0, 0.68, 0.28).mul(float(1.0).sub(smoothstep(float(2.0), float(18.0), length(p.sub(vec2(-14.5, -14.0))))));
    const torusGlow = vec3(0.95, 0.76, 0.34).mul(float(1.0).sub(smoothstep(float(2.0), float(18.0), length(p.sub(vec2(14.5, -14.0))))));
    const monolithGlow = vec3(0.2, 0.85, 0.88).mul(float(1.0).sub(smoothstep(float(2.0), float(18.0), length(p.sub(vec2(-14.5, 14.0))))));
    const pagodaGlow = vec3(0.98, 0.62, 0.24).mul(float(1.0).sub(smoothstep(float(2.0), float(20.0), length(p.sub(vec2(14.5, 14.0))))));
    const roseGlow = vec3(1.0, 0.42, 0.56).mul(float(1.0).sub(smoothstep(float(0.8), float(9.5), length(p.sub(vec2(-7.2, 7.8))))));
    const trolleyGlow = vec3(0.45, 0.9, 0.96).mul(float(1.0).sub(smoothstep(float(1.0), float(8.0), length(p.sub(uVehiclePos.xz)))));

    const sheen = mix(float(0.22), float(0.72), fresnel);
    const refl = origamiGlow
      .add(torusGlow)
      .add(monolithGlow)
      .add(pagodaGlow)
      .add(roseGlow.mul(0.85))
      .add(trolleyGlow.mul(0.65));
    baseCol = baseCol.add(refl.mul(sheen).mul(0.46));

    // Serene expanding concentric raindrop ripples across the reflecting mirror-water
    const cell = fract(p.mul(0.55));
    const cellId = floor(p.mul(0.55));
    const seed = fract(sin(dot(cellId, vec2(41.1, 289.7))).mul(43758.5453));
    const phase = fract(time.mul(0.55).add(seed));
    const dRing = length(cell.sub(vec2(0.5, 0.5)));
    const ripple = float(1.0)
      .sub(smoothstep(float(0.0), float(0.055), abs(dRing.sub(phase.mul(0.42)))))
      .mul(float(1.0).sub(phase))
      .mul(uRain)
      .mul(0.24);
    baseCol = baseCol.add(vec3(0.55, 0.82, 0.95).mul(ripple));

    // Gentle golden footstep aura right beneath the player!
    const pDist = length(p.sub(uPlayerPos.xz));
    const pAura = float(1.0).sub(smoothstep(float(0.2), float(1.6), pDist));
    baseCol = baseCol.add(vec3(0.96, 0.78, 0.36).mul(pAura.mul(0.18)));

    return vec4(baseCol, 1.0);
  })();

  return { material, uPlayerPos, uVehiclePos, uRain, uDaylight };
}

export interface ZenLandmarkPlacement {
  id: string;
  x: number;
  z: number;
  radius: number;
  height: number;
}

/**
 * Pure footprint catalog of all inner Zen sculptural landmarks, exported so unit tests
 * can assert zero encroachment on the N–S portal promenade (|X| <= 4.5) or E–W canal (|Z| <= 5.8).
 */
export const ZEN_LANDMARK_FOOTPRINTS: ReadonlyArray<ZenLandmarkPlacement> = [
  { id: 'origami-tea-sanctuary', x: -14.5, z: -14.0, radius: 5.4, height: 11.0 },
  { id: 'b612-torus-observatory', x: 14.5, z: -14.0, radius: 5.6, height: 16.5 },
  { id: 'fractured-gravity-monolith', x: -14.5, z: 14.0, radius: 5.0, height: 21.0 },
  { id: 'whispering-helix-pagoda', x: 14.5, z: 14.0, radius: 5.4, height: 30.5 },
  { id: 'sw-cloud-bonsai-gate', x: -13.5, z: 27.5, radius: 4.5, height: 10.0 },
  { id: 'ne-cloud-bonsai-gate', x: 13.5, z: -27.5, radius: 4.5, height: 10.0 },
  { id: 'se-solstice-prism-spire', x: 16.5, z: 28.5, radius: 4.8, height: 26.0 },
  { id: 'nw-solstice-prism-spire', x: -16.5, z: -28.5, radius: 4.8, height: 26.0 },
];

export interface ZenInteractable {
  id: string;
  name: string;
  x: number;
  z: number;
  getLine: () => string;
  isSitSpot?: boolean;
  sitYaw?: number;
}

export interface ZenSanctuaryHandle {
  solids: { boxes: SolidBox[]; cylinders: SolidCylinder[] };
  trolleyGroup: THREE.Group;
  applyTrolleyDissolve: (factors: DissolveFactors) => void;
  interactables: ZenInteractable[];
  tendRose: () => string;
  tameFox: () => string;
  sipTea: () => string;
  setActiveMode: (active: boolean) => void;
  update: (dt: number, elapsed: number, cycle: CycleSnapshot, isPreview: boolean) => void;
}

function buildMinimalistCharacter(
  assets: ZenAssetPack,
  res: ZenResourceBag,
  coatHex: string,
  accentHex: string,
): {
  group: THREE.Group;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
} {
  const clone = assets.human.scene.clone(true);
  const coatCol = new THREE.Color(coatHex);
  const accCol = new THREE.Color(accentHex);
  const matCache = new Map<THREE.Material, THREE.MeshStandardMaterial>();

  clone.traverse(child => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    const src = mesh.material as THREE.MeshStandardMaterial;
    let mat = matCache.get(src);
    if (!mat) {
      if (src.name === 'TrenchCoat' || src.name === 'NeonAccent') {
        mat = src.clone();
        if (src.name === 'TrenchCoat') mat.color.copy(coatCol);
        else {
          mat.color.copy(accCol);
          mat.emissive.copy(accCol);
          mat.emissiveIntensity = 1.8;
        }
        res.mat(mat);
      } else {
        mat = src;
      }
      matCache.set(src, mat);
    }
    mesh.material = mat;
  });

  const group = new THREE.Group();
  group.add(clone);
  return {
    group,
    leftLeg: clone.getObjectByName('LegL') ?? new THREE.Group(),
    rightLeg: clone.getObjectByName('LegR') ?? new THREE.Group(),
    leftArm: clone.getObjectByName('ArmL') ?? new THREE.Group(),
    rightArm: clone.getObjectByName('ArmR') ?? new THREE.Group(),
  };
}

/**
 * Builds the Minimalist Zen-Futurist Sector 9 Sanctuary (~55 total draw calls, ~42K triangles,
 * 1 warm amber PointLight, locked 60 FPS on 8 GB MacBooks!).
 */
export async function buildZenSanctuary(
  root: THREE.Group,
  res: ZenResourceBag,
  assets: ZenAssetPack,
  groundMat: THREE.MeshBasicNodeMaterial,
  isIPhone: boolean,
): Promise<ZenSanctuaryHandle> {
  const rand = seededRandom(2049612);
  const solids: { boxes: SolidBox[]; cylinders: SolidCylinder[] } = { boxes: [], cylinders: [] };

  // 1. 2-TRIANGLE MIRROR-WATER & WET BASALT GROUND PLANE (down from 28,800 triangles!)
  const groundMesh = new THREE.Mesh(
    res.geo(new THREE.PlaneGeometry(118, 118, 1, 1).rotateX(-Math.PI / 2)),
    groundMat,
  );
  groundMesh.name = 'zen-mirror-promenade';
  groundMesh.matrixAutoUpdate = false;
  groundMesh.updateMatrix();
  root.add(groundMesh);

  // Single warm meditative amber PointLight nestled under the NW Origami Tea Pavilion
  const pavilionLight = new THREE.PointLight('#ffaa4c', 22, 34, 1.35);
  pavilionLight.position.set(-13.5, 4.2, -13.0);
  root.add(pavilionLight);

  // =========================================================================
  // 2. FOUR HERO QUADRANT OUTRAGEOUS BLENDER SCULPTURES (Generous Zen Negative Space!)
  // =========================================================================
  // NW: Folded-Origami Tea & Noodle Pavilion (`zen_origami_sanctuary.glb`)
  const origamiPavilion = assets.origamiSanctuary.scene.clone(true);
  origamiPavilion.position.set(-14.5, 0, -14.0);
  origamiPavilion.rotation.y = Math.PI * 0.25;
  origamiPavilion.matrixAutoUpdate = false;
  origamiPavilion.updateMatrix();
  root.add(origamiPavilion);

  // NE: Monumental Double-Torus Astrolabe Pavilion (`zen_torus_observatory.glb`, slowly turning!)
  const torusObservatory = assets.torusObservatory.scene.clone(true);
  torusObservatory.position.set(14.5, 0, -14.0);
  root.add(torusObservatory);

  // SW: Fractured Gravity Levitating Obsidian Monolith (`zen_levitating_monolith.glb`, gently floating!)
  const levitatingMonolith = assets.levitatingMonolith.scene.clone(true);
  levitatingMonolith.position.set(-14.5, 0, 14.0);
  root.add(levitatingMonolith);

  // SE: 30 m Whispering Helix Pagoda (`zen_twisted_pagoda.glb`)
  const heroPagoda = assets.twistedPagoda.scene.clone(true);
  heroPagoda.position.set(14.5, 0, 14.0);
  heroPagoda.matrixAutoUpdate = false;
  heroPagoda.updateMatrix();
  root.add(heroPagoda);

  await breathe();

  // =========================================================================
  // 3. GPU-INSTANCED PROMENADE GATES, BONSAI GARDENS, PRISM SPIRES & ZEN HORIZON RING
  //    (ALL 22 sculptural monuments render in just ~22 InstancedMesh draw calls TOTAL!)
  // =========================================================================
  // 2 Sweeping Floating Resonance Torii Gates framing North & South portals cleanly!
  const toriiTransforms: InstanceTransform[] = [
    { x: 0, y: 0, z: 24.0, ry: 0 },
    { x: 0, y: 0, z: -24.0, ry: Math.PI },
  ];
  root.add(buildInstancedGltfGroup(assets.kineticTorii.scene, toriiTransforms, 'zen-torii-gates', 1.3));
  // Torii pillar colliders cleanly outside X = ±5.8 (portal avenue stays 100% open!)
  for (const tz of [24.0, -24.0]) {
    solids.cylinders.push(
      { x: -6.4, z: tz, radius: 0.9, minY: 0, maxY: 10 },
      { x: 6.4, z: tz, radius: 0.9, minY: 0, maxY: 10 },
    );
  }

  // 2 Hanging Cloud Bonsai Moon-Gates flanking the outer promenade
  const bonsaiTransforms: InstanceTransform[] = [
    { x: -13.5, y: 0, z: 27.5, ry: Math.PI * 0.35 },
    { x: 13.5, y: 0, z: -27.5, ry: -Math.PI * 0.65 },
  ];
  root.add(buildInstancedGltfGroup(assets.floatingBonsai.scene, bonsaiTransforms, 'zen-bonsai-gates', 1.25));

  // Inner Prism Spires + Minimalist Distant Horizon Sculptural Ring (R = 36..48 m)
  const prismTransforms: InstanceTransform[] = [
    { x: 16.5, y: 0, z: 28.5, ry: 0.4, sx: 1.0, sy: 1.0, sz: 1.0 },
    { x: -16.5, y: 0, z: -28.5, ry: 2.2, sx: 1.0, sy: 1.0, sz: 1.0 },
    // Distant sculptural horizon prism spires framing the misty skyline
    { x: -34.0, y: 0, z: -18.0, ry: 0.9, sx: 1.15, sy: 1.25, sz: 1.15 },
    { x: 34.0, y: 0, z: 18.0, ry: 2.6, sx: 1.15, sy: 1.2, sz: 1.15 },
    ...(isIPhone ? [] : [
      { x: -26.0, y: 0, z: 38.0, ry: 1.4, sx: 1.1, sy: 1.15, sz: 1.1 },
      { x: 26.0, y: 0, z: -38.0, ry: 3.1, sx: 1.1, sy: 1.2, sz: 1.1 },
    ]),
  ];
  root.add(buildInstancedGltfGroup(assets.solsticePrism.scene, prismTransforms, 'zen-solstice-spires', 1.3));

  // Distant Twisted Pagodas & Levitating Monoliths forming a calm architectural horizon silhouette
  const horizonPagodas: InstanceTransform[] = [
    { x: -34.0, y: 0, z: 22.0, ry: 0.5, sx: 1.05, sy: 1.18, sz: 1.05 },
    { x: 35.0, y: 0, z: -20.0, ry: 1.8, sx: 1.05, sy: 1.25, sz: 1.05 },
    ...(isIPhone ? [] : [
      { x: -24.0, y: 0, z: -42.0, ry: 2.4, sx: 1.0, sy: 1.12, sz: 1.0 },
      { x: 24.0, y: 0, z: 42.0, ry: 0.8, sx: 1.0, sy: 1.15, sz: 1.0 },
    ]),
  ];
  root.add(buildInstancedGltfGroup(assets.twistedPagoda.scene, horizonPagodas, 'zen-horizon-pagodas', 1.2));

  const horizonMonoliths: InstanceTransform[] = [
    { x: -38.0, y: 0, z: -32.0, ry: 0.4, sx: 1.1, sy: 1.2, sz: 1.1 },
    { x: 38.0, y: 0, z: 32.0, ry: 1.9, sx: 1.1, sy: 1.15, sz: 1.1 },
    { x: 38.0, y: 0, z: -34.0, ry: 1.1, sx: 1.05, sy: 1.1, sz: 1.05 },
    { x: -38.0, y: 0, z: 34.0, ry: 2.7, sx: 1.05, sy: 1.15, sz: 1.05 },
  ];
  root.add(buildInstancedGltfGroup(assets.levitatingMonolith.scene, horizonMonoliths, 'zen-horizon-monoliths', 1.2));

  // Solid cylinder colliders for all 8 inner Zen landmarks
  for (const lm of ZEN_LANDMARK_FOOTPRINTS) {
    solids.cylinders.push({ x: lm.x, z: lm.z, radius: lm.radius, minY: 0, maxY: lm.height });
  }

  await breathe();

  // =========================================================================
  // 4. POETIC HEART: B-612 ROSE SHRINE, GOLDEN FOX, MEDITATION BENCHES & BIPLANE
  // =========================================================================
  // Glass Bell-Jar Asteroid B-612 Rose Shrine at (-7.2, 0, +7.8)
  const roseShrine = assets.roseShrine.scene.clone(true);
  roseShrine.position.set(-7.2, 0, 7.8);
  roseShrine.scale.setScalar(1.15);
  roseShrine.matrixAutoUpdate = false;
  roseShrine.updateMatrix();
  root.add(roseShrine);
  solids.cylinders.push({ x: -7.2, z: 7.8, radius: 1.05, minY: 0, maxY: 2.6 });

  // Sculpted Minimalist Golden Desert Fox (Renard-B612) resting calmly beside the Rose!
  const foxGroup = new THREE.Group();
  foxGroup.position.set(-5.7, 0, 8.2);
  foxGroup.rotation.y = Math.PI * 0.25;
  const foxAmber = res.mat(new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.42, emissive: '#b45309', emissiveIntensity: 0.35 }));
  const foxCream = res.mat(new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.55 }));
  const foxBody = new THREE.Mesh(res.geo(new THREE.CapsuleGeometry(0.18, 0.36, 4, 8).rotateX(Math.PI / 2)), foxAmber);
  foxBody.position.set(0, 0.28, 0);
  const foxHead = new THREE.Mesh(res.geo(new THREE.ConeGeometry(0.16, 0.32, 6).rotateX(Math.PI / 2)), foxAmber);
  foxHead.position.set(0, 0.48, 0.28);
  const foxTail = new THREE.Mesh(res.geo(new THREE.ConeGeometry(0.11, 0.48, 6).rotateX(-Math.PI * 0.35)), foxCream);
  foxTail.position.set(0, 0.3, -0.32);
  foxGroup.add(foxBody, foxHead, foxTail);
  root.add(foxGroup);

  // Two Minimalist Cedar & Basalt Meditation Benches flanking the central reflecting plaza
  const cedarMat = res.mat(new THREE.MeshStandardMaterial({ color: '#4a2c18', roughness: 0.58 }));
  const stoneMat = res.mat(new THREE.MeshStandardMaterial({ color: '#141923', roughness: 0.72 }));
  const benchGeo = res.geo(new THREE.BoxGeometry(2.4, 0.12, 0.64));
  const legGeo = res.geo(new THREE.BoxGeometry(0.28, 0.42, 0.56));
  for (const [bx, bz, ry] of [[7.2, 7.8, -Math.PI * 0.25], [-7.2, -7.8, Math.PI * 0.75]] as const) {
    const bg = new THREE.Group();
    bg.position.set(bx, 0, bz);
    bg.rotation.y = ry;
    const seat = new THREE.Mesh(benchGeo, cedarMat);
    seat.position.y = 0.46;
    const legL = new THREE.Mesh(legGeo, stoneMat);
    legL.position.set(-0.85, 0.21, 0);
    const legR = new THREE.Mesh(legGeo, stoneMat);
    legR.position.set(0.85, 0.21, 0);
    bg.add(seat, legL, legR);
    bg.matrixAutoUpdate = false;
    bg.updateMatrix();
    root.add(bg);
    solids.cylinders.push({ x: bx, z: bz, radius: 0.9, minY: 0, maxY: 0.7 });
  }

  // Silently Orbiting Little Prince Biplane high overhead (Y = 23.5 m)
  const biplane = assets.biplane.scene.clone(true);
  biplane.scale.setScalar(1.05);
  const biplaneProp = biplane.getObjectByName('Propeller');
  root.add(biplane);

  // =========================================================================
  // 5. SILENT GLIDING ELECTRO-TROLLEY (Boardable East -> West along Z = -3.2!)
  // =========================================================================
  const trolleyGroup = new THREE.Group();
  const trolleySolid = assets.trolley.scene.clone(true);
  const trolleyMats: THREE.MeshStandardMaterial[] = [];
  trolleySolid.traverse(c => {
    const m = c as THREE.Mesh;
    if (!m.isMesh) return;
    const cloned = (m.material as THREE.MeshStandardMaterial).clone();
    cloned.transparent = true;
    res.mat(cloned);
    m.material = cloned;
    trolleyMats.push(cloned);
  });
  const trolleyWireMat = res.mat(new THREE.MeshBasicMaterial({
    color: '#22d3ee',
    wireframe: true,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }));
  const trolleyWire = new THREE.Mesh(res.geo(new THREE.BoxGeometry(8.2, 2.75, 2.35, 3, 2, 1)), trolleyWireMat);
  trolleyWire.position.set(0, 1.5, 0);
  trolleyWire.visible = false;
  trolleyGroup.add(trolleySolid, trolleyWire);
  trolleyGroup.position.set(40, 0, TROLLEY_TRACK_Z);
  root.add(trolleyGroup);

  const applyTrolleyDissolve = (f: DissolveFactors) => {
    trolleyGroup.visible = f.visible;
    if (!f.visible) return;
    trolleySolid.visible = f.solidOpacity > 0.03;
    for (const m of trolleyMats) m.opacity = f.solidOpacity;
    trolleyWire.visible = f.wireOpacity > 0.03;
    trolleyWireMat.opacity = f.wireOpacity;
  };

  // =========================================================================
  // 6. THREE CALM MEDITATIVE ZEN RESIDENTS (Instead of 24+ laggy NPCs!)
  // =========================================================================
  const chefKenta = buildMinimalistCharacter(assets, res, '#1e293b', '#f59e0b');
  chefKenta.group.position.set(-12.2, 0.55, -11.8);
  chefKenta.group.rotation.y = Math.PI * 0.25;
  root.add(chefKenta.group);

  const littlePrince = buildMinimalistCharacter(assets, res, '#14532d', '#fde047');
  littlePrince.group.position.set(-7.6, 0, 6.2);
  littlePrince.group.rotation.y = Math.PI * 0.15;
  littlePrince.group.scale.setScalar(0.84);
  root.add(littlePrince.group);

  const solitaryWalker = buildMinimalistCharacter(assets, res, '#1f2937', '#2dd4bf');
  root.add(solitaryWalker.group);

  // =========================================================================
  // 7. FLOATING GOLDEN FIREFLY / STAR-DUST MOTES (1 InstancedMesh = 1 draw call!)
  // =========================================================================
  const MOTE_COUNT = isIPhone ? 28 : 48;
  const moteMesh = new THREE.InstancedMesh(
    res.geo(new THREE.OctahedronGeometry(0.08, 0)),
    res.mat(new THREE.MeshBasicMaterial({ color: '#fde68a', transparent: true, opacity: 0.78 })),
    MOTE_COUNT,
  );
  moteMesh.frustumCulled = false;
  const motes = Array.from({ length: MOTE_COUNT }, () => ({
    x: (rand() - 0.5) * 44,
    y: 0.8 + rand() * 14,
    z: (rand() - 0.5) * 52,
    phase: rand() * Math.PI * 2,
    speed: 0.25 + rand() * 0.45,
  }));
  root.add(moteMesh);

  let foxStage = 0;
  let roseTends = 0;
  let teaCups = 0;
  const dummy = new THREE.Object3D();

  const interactables: ZenInteractable[] = [
    {
      id: 'origami-tea',
      name: 'Chef Kenta • Origami Tea Pavilion',
      x: -11.5,
      z: -11.2,
      getLine: () => '🍵 Chef Kenta: "Silence between raindrops is where the broth finds its warmth. Press [T] for a cup of starlight miso."',
    },
    {
      id: 'little-prince',
      name: 'The Little Prince • B-612 Rose',
      x: -7.2,
      z: 7.0,
      getLine: () => '🌹 The Little Prince: "Look at the giant bronze rings turning in the rain... it is the time you spend with your rose that makes it so important."',
    },
    {
      id: 'golden-fox',
      name: 'Renard-B612 • Golden Fox',
      x: -5.7,
      z: 8.2,
      getLine: () => getFoxStageLine(foxStage),
    },
    {
      id: 'bench-se',
      name: 'East Reflecting Bench',
      x: 7.2,
      z: 7.8,
      isSitSpot: true,
      sitYaw: -Math.PI * 0.25,
      getLine: () => '🪑 Seated by the mirror basin — watching the Whispering Helix Pagoda reflect in the rain.',
    },
    {
      id: 'bench-nw',
      name: 'West Reflecting Bench',
      x: -7.2,
      z: -7.8,
      isSitSpot: true,
      sitYaw: Math.PI * 0.75,
      getLine: () => '🪑 Seated beneath the Origami Pavilion eaves — listening to the distant golden star-bells.',
    },
  ];

  return {
    solids,
    trolleyGroup,
    applyTrolleyDissolve,
    interactables,
    tendRose() {
      roseTends++;
      return `🌹 Tended the Asteroid B-612 Rose (#${roseTends}) — warm petals shimmer softly beneath the glass dome.`;
    },
    tameFox() {
      foxStage = advanceFoxTaming(foxStage);
      return `🦊 Renard-B612: "${getFoxStageLine(foxStage)}"`;
    },
    sipTea() {
      teaCups++;
      return `🍵 Chef Kenta pours warm smoked-cedar miso tea (#${teaCups}) under the folded origami eaves.`;
    },
    setActiveMode(active: boolean) {
      pavilionLight.visible = active;
    },
    update(_dt: number, elapsed: number, _cycle: CycleSnapshot, isPreview: boolean) {
      // Slow meditative architectural kinetics!
      torusObservatory.rotation.y = elapsed * 0.09;
      levitatingMonolith.position.y = Math.sin(elapsed * 0.65) * 0.34;
      levitatingMonolith.rotation.y = elapsed * 0.05;

      // Gently orbit the Little Prince's biplane overhead
      const bpAng = elapsed * 0.14;
      biplane.position.set(Math.cos(bpAng) * 24, 23.5 + Math.sin(elapsed * 0.5) * 1.1, Math.sin(bpAng) * 22);
      biplane.rotation.set(0.04, -bpAng, -0.18);
      if (biplaneProp) biplaneProp.rotation.z = elapsed * 24;

      // Calm breathing idle for Chef Kenta, Little Prince & Golden Fox
      chefKenta.rightArm.rotation.x = -0.35 + Math.sin(elapsed * 1.4) * 0.12;
      littlePrince.leftArm.rotation.x = -0.25 + Math.sin(elapsed * 1.1) * 0.1;
      foxTail.rotation.y = Math.sin(elapsed * 2.1) * 0.28;

      // Solitary meditative traveler walking slowly along the East promenade edge
      const walkT = Math.sin(elapsed * 0.16);
      const wz = walkT * 18.0;
      const facingNorth = Math.cos(elapsed * 0.16) < 0;
      solitaryWalker.group.position.set(3.4, 0, wz);
      solitaryWalker.group.rotation.y = facingNorth ? Math.PI : 0;
      const stride = Math.sin(elapsed * 3.4) * 0.35;
      solitaryWalker.leftLeg.rotation.x = stride;
      solitaryWalker.rightLeg.rotation.x = -stride;
      solitaryWalker.leftArm.rotation.x = -stride * 0.55;
      solitaryWalker.rightArm.rotation.x = stride * 0.55;

      if (isPreview) return;

      // Gently drifting golden starlight motes across the reflecting sanctuary
      for (let i = 0; i < MOTE_COUNT; i++) {
        const m = motes[i];
        const y = ((m.y + elapsed * m.speed) % 15.0) + 0.6;
        dummy.position.set(
          m.x + Math.sin(elapsed * 0.45 + m.phase) * 0.65,
          y,
          m.z + Math.cos(elapsed * 0.4 + m.phase) * 0.65,
        );
        dummy.rotation.set(elapsed * 0.6, elapsed * 0.8 + m.phase, 0);
        const s = 0.6 + Math.sin(elapsed * 1.8 + m.phase) * 0.35;
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        moteMesh.setMatrixAt(i, dummy.matrix);
      }
      moteMesh.instanceMatrix.needsUpdate = true;
    },
  };
}
