import * as THREE from 'three/webgpu';
import type { WarpVariantDefinition } from '../types';
import { createField } from './floor';
import { createSky } from './sky';

export const variants: WarpVariantDefinition[] = [{
  id: 'codex-perihelion',
  label: 'Codex · Perihelion',
  description:
    'A prismatic honeycomb floats below a dusty peach spiral. Nearby stellar nurseries slip past its luminous arms as you walk.',
  async create(options) {
    const sky = await createSky(options);
    await options.breathe();
    const field = createField(options.radius, options.gateRadius, options.accent);
    const root = new THREE.Group();
    root.add(field.mesh);
    return {
      root,
      backgroundNode: sky.backgroundNode,
      update: field.update,
      setSettings: field.setSettings,
      dispose() {
        field.dispose();
        sky.map.dispose();
        root.clear();
      },
    };
  },
}];
