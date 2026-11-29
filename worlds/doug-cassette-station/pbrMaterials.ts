/// <reference types="vite/client" />
import * as THREE from 'three/webgpu';
import type { ResourceBag } from './city';
import { DESKTOP_ROOM_PROFILE, type IPhonePerformanceProfile } from './iphoneMode';

import concreteAlbedoUrl from './assets/textures/concrete_albedo.png?url';
import concreteNormalUrl from './assets/textures/concrete_normal.png?url';
import concreteRoughnessUrl from './assets/textures/concrete_roughness.png?url';
import steelAlbedoUrl from './assets/textures/steel_albedo.png?url';
import steelNormalUrl from './assets/textures/steel_normal.png?url';
import steelRoughnessUrl from './assets/textures/steel_roughness.png?url';
import woodAlbedoUrl from './assets/textures/wood_albedo.png?url';
import woodNormalUrl from './assets/textures/wood_normal.png?url';
import woodRoughnessUrl from './assets/textures/wood_roughness.png?url';
import facadeAlbedoUrl from './assets/textures/facade_atlas_albedo.png?url';
import facadeEmissiveUrl from './assets/textures/facade_atlas_emissive.png?url';
import princeMuralUrl from './assets/textures/prince_mural.png?url';

export interface CityPbrMaterialPack {
  concrete: THREE.MeshStandardMaterial;
  grimeConcrete: THREE.MeshStandardMaterial;
  steel: THREE.MeshStandardMaterial;
  rustIron: THREE.MeshStandardMaterial;
  wood: THREE.MeshStandardMaterial;
  facade: THREE.MeshStandardMaterial;
  mural: THREE.MeshStandardMaterial;
}

function loadTiledTexture(
  loader: THREE.TextureLoader,
  res: ResourceBag,
  url: string,
  repeatX: number,
  repeatY: number,
  srgb: boolean,
  anisotropy: number,
): THREE.Texture {
  const tex = loader.load(url);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  return res.tex(tex);
}

/**
 * Loads the offline-baked seamless PBR texture sets (Albedo + Tangent-Space Normal + Roughness)
 * generated via NumPy/SciPy/Pillow (`tools/build_pbr_textures.py`) and returns shared,
 * instance-isolated MeshStandardMaterials tuned for gritty rain-soaked Blade Runner × Necromunda
 * brutalism: damp concrete, oil-stained bunker grime, tarnished steel, corroded rust-iron girders,
 * charred cedar planks, moody tenement facades, and the Asteroid B-612 street mural.
 */
export function createCityPbrMaterials(
  res: ResourceBag,
  perf: IPhonePerformanceProfile = DESKTOP_ROOM_PROFILE,
): CityPbrMaterialPack {
  const loader = new THREE.TextureLoader();
  const aniso = perf.isIPhone ? 1 : 2;

  const concreteMap = loadTiledTexture(loader, res, concreteAlbedoUrl, 2.5, 2.5, true, aniso);
  const concreteNormal = loadTiledTexture(loader, res, concreteNormalUrl, 2.5, 2.5, false, aniso);
  const concreteRough = loadTiledTexture(loader, res, concreteRoughnessUrl, 2.5, 2.5, false, aniso);

  const steelMap = loadTiledTexture(loader, res, steelAlbedoUrl, 2, 2, true, aniso);
  const steelNormal = loadTiledTexture(loader, res, steelNormalUrl, 2, 2, false, aniso);
  const steelRough = loadTiledTexture(loader, res, steelRoughnessUrl, 2, 2, false, aniso);

  const woodMap = loadTiledTexture(loader, res, woodAlbedoUrl, 2.5, 2.5, true, aniso);
  const woodNormal = loadTiledTexture(loader, res, woodNormalUrl, 2.5, 2.5, false, aniso);
  const woodRough = loadTiledTexture(loader, res, woodRoughnessUrl, 2.5, 2.5, false, aniso);

  const facadeMap = loadTiledTexture(loader, res, facadeAlbedoUrl, 1, 3, true, aniso);
  const facadeEmissive = loadTiledTexture(loader, res, facadeEmissiveUrl, 1, 3, true, aniso);

  const muralTex = loader.load(princeMuralUrl);
  muralTex.colorSpace = THREE.SRGBColorSpace;
  muralTex.anisotropy = aniso;
  res.tex(muralTex);

  const concrete = res.mat(new THREE.MeshStandardMaterial({
    color: '#636c7a',
    map: concreteMap,
    normalMap: concreteNormal,
    normalScale: new THREE.Vector2(1.05, 1.05),
    roughnessMap: concreteRough,
    roughness: 0.78,
    metalness: 0.16,
    envMapIntensity: 1.4,
  }));

  const grimeConcrete = res.mat(new THREE.MeshStandardMaterial({
    color: '#39404a',
    map: concreteMap,
    normalMap: concreteNormal,
    normalScale: new THREE.Vector2(1.2, 1.2),
    roughnessMap: concreteRough,
    roughness: 0.72,
    metalness: 0.18,
    envMapIntensity: 1.2,
  }));

  const steel = res.mat(new THREE.MeshStandardMaterial({
    color: '#525c6b',
    map: steelMap,
    normalMap: steelNormal,
    normalScale: new THREE.Vector2(0.95, 0.95),
    roughnessMap: steelRough,
    roughness: 0.68,
    metalness: 0.86,
    envMapIntensity: 1.55,
  }));

  const rustIron = res.mat(new THREE.MeshStandardMaterial({
    color: '#6b4230',
    map: steelMap,
    normalMap: steelNormal,
    normalScale: new THREE.Vector2(1.15, 1.15),
    roughnessMap: steelRough,
    roughness: 0.86,
    metalness: 0.62,
    envMapIntensity: 1.1,
  }));

  const wood = res.mat(new THREE.MeshStandardMaterial({
    color: '#7a5d48',
    map: woodMap,
    normalMap: woodNormal,
    normalScale: new THREE.Vector2(0.88, 0.88),
    roughnessMap: woodRough,
    roughness: 0.82,
    metalness: 0.08,
    envMapIntensity: 1.05,
  }));

  const facade = res.mat(new THREE.MeshStandardMaterial({
    color: '#6e7b8e',
    map: facadeMap,
    emissive: '#e8d8c4',
    emissiveMap: facadeEmissive,
    emissiveIntensity: 0.92,
    roughness: 0.46,
    metalness: 0.34,
    envMapIntensity: 1.35,
  }));

  const mural = res.mat(new THREE.MeshStandardMaterial({
    map: muralTex,
    emissive: '#f5b963',
    emissiveMap: muralTex,
    emissiveIntensity: 0.36,
    roughness: 0.68,
    metalness: 0.08,
    envMapIntensity: 0.95,
  }));

  return { concrete, grimeConcrete, steel, rustIron, wood, facade, mural };
}
