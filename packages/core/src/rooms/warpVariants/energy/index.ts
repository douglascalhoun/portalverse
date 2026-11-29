import * as THREE from 'three/webgpu';
import type { WarpVariantDefinition } from '../types';
import { createDeepSky, createNearStars } from '../claude/deepSky';
import { createLayeredGalaxy, galaxyFrame } from '../claude/galaxy';
import { createEnergyFloor } from './floor';

export const variants: WarpVariantDefinition[] = [{
  id: 'prism-energy',
  label: 'Prism · Energy field',
  description: 'Faint, viscous plasma rests in the hex frames. Walking gently pushes it aside and it settles when you stop. Soft wisps underneath, with the Prism galaxy overhead.',
  async create(options) {
    const root = new THREE.Group();
    root.name = 'Prism energy field';
    const frame = galaxyFrame(options.view);
    const galaxy = await createLayeredGalaxy(options.view, options.clock, options.breathe);
    root.add(galaxy.group);
    const stars = createNearStars();
    root.add(stars);
    const floor = createEnergyFloor(options);
    root.add(floor.mesh);
    await options.breathe();
    let disposed = false;
    return {
      root,
      backgroundNode: createDeepSky(frame.centre),
      update(player, dt) { floor.update(player, dt); },
      setSettings(settings) { floor.setSettings(settings); },
      dispose() {
        if (disposed) return;
        disposed = true;
        floor.dispose(); galaxy.dispose();
        stars.geometry.dispose(); (stars.material as THREE.Material).dispose();
        stars.removeFromParent();
      },
    };
  },
}];
