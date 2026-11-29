import * as THREE from 'three/webgpu';
import type { WarpVariantDefinition, WarpVariantInstance, WarpVariantOptions } from '../types';
import { createDeepSky, createNearStars } from './deepSky';
import { createForcefieldFloor, type FloorStyle } from './floor';
import { createLayeredGalaxy, galaxyFrame } from './galaxy';
import { createGalaxySnapshot } from './galaxySnapshot';

/**
 * Claude's warp-junction designs. Both share one living, three-dimensional galaxy (real
 * parallax, differential rotation, density-wave arms) over an infinite starfield, and
 * differ in the forcefield you walk on. See README.md in this folder.
 */
async function createClaudeVariant(options: WarpVariantOptions, style: FloorStyle): Promise<WarpVariantInstance> {
  const root = new THREE.Group();
  root.name = `Claude warp · ${style}`;
  const frame = galaxyFrame(options.view);
  const galaxy = await createLayeredGalaxy(options.view, options.clock, options.breathe);
  root.add(galaxy.group);
  const nearStars = createNearStars();
  root.add(nearStars);
  await options.breathe();
  const galaxySnapshot = style === 'quiet-glow' ? createGalaxySnapshot(galaxy.group, frame) : undefined;
  const floor = createForcefieldFloor({
    radius: options.radius, gateRadius: options.gateRadius, accent: options.accent,
    galaxyDir: frame.centre, style,
    galaxyReflection: galaxySnapshot,
  });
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
      floor.dispose();
      galaxySnapshot?.dispose();
      galaxy.dispose();
      nearStars.geometry.dispose();
      (nearStars.material as THREE.Material).dispose();
      nearStars.removeFromParent();
    },
  };
}

export const quietGlowVariant: WarpVariantDefinition = {
  id: 'claude-quiet-glow',
  label: 'Prism · Quiet glow',
  description: 'Prism slab with subdued round reflections and softly flickering hex outlines. Selecting this loads the saved 1% / 3% opacity, 16× galaxy speed and gentle, broad flicker preset. Adjust it below.',
  preset: { opacityDefault: .01, opacityActive: .03, galaxySpeed: 16, flickerMin: .29, flickerMax: 1.17, flickerSpeed: .7, flickerScale: 4.9 },
  create: options => createClaudeVariant(options, 'quiet-glow'),
};

export const variants: WarpVariantDefinition[] = [
  quietGlowVariant,
  {
    id: 'claude-prism',
    label: 'Claude · Prism slab',
    description: 'Bevelled hexagonal glass that catches moving glints of the galaxy, with luminous veins glowing deep inside the slab beneath you. Overhead: a real 3D spiral that parallaxes as you walk, its core spinning faster than its rim while stars stream through the arms.',
    create: options => createClaudeVariant(options, 'prism'),
  },
  {
    id: 'claude-foam',
    label: 'Claude · Iridescent foam',
    description: 'The honeycomb as a foam of soap films: bright refractive borders and clear, iridescent cells whose colours shift with your viewing angle and swirl slowly where you stand. Same living 3D galaxy overhead.',
    create: options => createClaudeVariant(options, 'foam'),
  },
];
