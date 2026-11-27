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
  steel: THREE.MeshStandardMaterial;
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
 * instance-isolated MeshStandardMaterials for rain-soaked Neo-Tokyo concrete, riveted steel,
 * dark cedar planks, living skyscraper window facades, and the Asteroid B-612 street mural.
 */
export function createCityPbrMaterials(
  res: ResourceBag,
  perf: IPhonePerformanceProfile = DESKTOP_ROOM_PROFILE,
): CityPbrMaterialPack {
  const loader = new THREE.TextureLoader();
  const aniso = perf.isIPhone ? 2 : 4;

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
    color: '#cbd5e1',
    map: concreteMap,
    normalMap: concreteNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: concreteRough,
    roughness: 0.92,
    metalness: 0.12,
    envMapIntensity: 1.35,
  }));

  const steel = res.mat(new THREE.MeshStandardMaterial({
    color: '#cbd5e1',
    map: steelMap,
    normalMap: steelNormal,
    normalScale: new THREE.Vector2(0.8, 0.8),
    roughnessMap: steelRough,
    roughness: 0.85,
    metalness: 0.82,
    envMapIntensity: 1.55,
  }));

  const wood = res.mat(new THREE.MeshStandardMaterial({
    color: '#e2c8b0',
    map: woodMap,
    normalMap: woodNormal,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: woodRough,
    roughness: 0.88,
    metalness: 0.06,
    envMapIntensity: 1.15,
  }));

  const facade = res.mat(new THREE.MeshStandardMaterial({
    color: '#dce8f8',
    map: facadeMap,
    emissive: '#ffffff',
    emissiveMap: facadeEmissive,
    emissiveIntensity: 1.25,
    roughness: 0.42,
    metalness: 0.28,
    envMapIntensity: 1.3,
  }));

  const mural = res.mat(new THREE.MeshStandardMaterial({
    map: muralTex,
    emissive: '#fde68a',
    emissiveMap: muralTex,
    emissiveIntensity: 0.42,
    roughness: 0.62,
    metalness: 0.08,
    envMapIntensity: 1.0,
  }));

  return { concrete, steel, wood, facade, mural };
}
