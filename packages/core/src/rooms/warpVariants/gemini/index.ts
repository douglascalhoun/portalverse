import * as THREE from 'three/webgpu';
import type { WarpVariantDefinition, WarpVariantInstance, WarpVariantOptions } from '../types';
import { createGalaxyAtlasTextures } from './galaxyAtlas';
import { createPrismForcefieldFloor } from './floorPrism';
import { createForegroundClusterVeil, createPrismStrataSkyNode } from './galaxyStrataSky';
import { createAetherForcefieldFloor } from './floorAether';
import { createVolumetric3DGalaxy } from './galaxyVolumetric3D';
import { disposeAll } from './shared';

async function createPrismStrataVariant(options: WarpVariantOptions): Promise<WarpVariantInstance> {
  const atlas = await createGalaxyAtlasTextures(options.breathe);
  const root = new THREE.Group();
  root.name = 'Gemini Prism Strata warp variant';

  const floor = createPrismForcefieldFloor(options.radius, options.gateRadius, options.accent, options.view);
  root.add(floor.mesh);
  await options.breathe();

  const backgroundNode = createPrismStrataSkyNode(options.view, options.clock, atlas);
  const foregroundVeil = createForegroundClusterVeil(options.view, options.clock);
  root.add(foregroundVeil.sprite);

  const ownedResources: Array<{ dispose(): void }> = [floor, foregroundVeil, atlas];

  return {
    root,
    backgroundNode,
    update(player, dt) {
      floor.update(player, dt);
    },
    setSettings(settings) {
      floor.setSettings(settings);
    },
    dispose() {
      disposeAll(ownedResources);
    },
  };
}

async function createAetherVortexVariant(options: WarpVariantOptions): Promise<WarpVariantInstance> {
  const atlas = await createGalaxyAtlasTextures(options.breathe);
  const root = new THREE.Group();
  root.name = 'Gemini Aether Vortex warp variant';

  const floor = createAetherForcefieldFloor(options.radius, options.gateRadius, options.accent, options.view);
  root.add(floor.mesh);
  await options.breathe();

  const galaxyRig = createVolumetric3DGalaxy(options.view, options.clock, atlas);
  root.add(galaxyRig.group);

  const ownedResources: Array<{ dispose(): void }> = [floor, galaxyRig, atlas];

  return {
    root,
    backgroundNode: galaxyRig.backgroundNode,
    update(player, dt) {
      floor.update(player, dt);
    },
    setSettings(settings) {
      floor.setSettings(settings);
    },
    dispose() {
      disposeAll(ownedResources);
    },
  };
}

export const variants: WarpVariantDefinition[] = [
  {
    id: 'gemini-prism-strata',
    label: 'Gemini · Prism Strata',
    description:
      'Sculpted crystal cells catch warm galaxy reflections above a recessed honeycomb. Four layers of stars and dark dust shift against one another overhead.',
    create: createPrismStrataVariant,
  },
  {
    id: 'gemini-aether-vortex',
    label: 'Gemini · Aether Vortex',
    description:
      'A fuller, flowing plasma membrane with iridescent cells and fine woven detail. Overhead, a deep spiral of glowing clouds moves behind foreground dust.',
    create: createAetherVortexVariant,
  },
];
