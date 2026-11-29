import * as THREE from 'three/webgpu';
import { defineRoom } from '@portalverse/core/portal/defineRoom';
import { createFloatingLabel } from '@portalverse/core/engine/signage';
import { duneHeight } from './dunes';
import { BendField } from './bend';
import { SUN_DIR, type DuneScene, type V3 } from './renderer';

/**
 * THE SINGING DUNES (`ericrius1`): an erg to the horizon, drawn with weft from functions alone (no assets): a playa
 * round the portals, transverse dunes with sharp brinks and slip faces at the angle of repose, draa a kilometre
 * across, sandstone buttes in the haze 3 km out. The wind (wind.ts) gusts across it off the clock, the same for
 * everyone; where it passes 6 m/s the sand blows, you hear it hiss, and your footprints fill in. You can bend the
 * sand: raise pillars, walls and stairs (packed sand that stands until the wind wears it), heap dunes, dig craters,
 * send a wave rolling out, draw in it.
 */

/** the sand bent this session: kept across mounts, so what you raised is still there when you come back */
const bend = new BendField();
/** the tallest step a walker takes onto bent sand (m) */
const STEP = 0.6;
const groundAt = (x: number, z: number) => duneHeight(x, z) + bend.heightAt(x, z);

export default defineRoom('eric-singing-dunes', {
  async mount(ctx) {
    // ---- players lit to match: the low sun, the sky's blue fill and the sand's warm bounce
    const sun = new THREE.DirectionalLight('#ffd9a8', 2.6);
    sun.position.set(SUN_DIR[0] * 100, SUN_DIR[1] * 100, SUN_DIR[2] * 100);
    const fill = new THREE.HemisphereLight('#8fb1ff', '#c9925a', 0.9);
    ctx.scene.add(sun, fill);
    ctx.onDispose(() => { sun.dispose(); fill.dispose(); });

    ctx.setTerrainHeight((x, z) => groundAt(x, z));
    ctx.setWalkBounds({ minX: -1800, maxX: 1800, minZ: -1800, maxZ: 1800 });
    // the dunes alone never block a walker (their slip faces stand at 31°); a pillar or a wall you raised does
    ctx.setCollider({
      move(from, to) {
        if (!bend.size) return [to[0], to[2]];
        const free = (x: number, z: number) => groundAt(x, z) <= from[1] + STEP || bend.heightAt(x, z) - bend.heightAt(from[0], from[2]) < STEP;
        if (free(to[0], to[2])) return [to[0], to[2]];
        if (free(to[0], from[2])) return [to[0], from[2]];
        if (free(from[0], to[2])) return [from[0], to[2]];
        return [from[0], from[2]];
      },
    });

    const gpu = ctx.gpu;
    if (!gpu) {
      // (no WebGPU: a plain sand floor and a note, so the loop still walks through)
      ctx.scene.background = new THREE.Color('#d9b48a');
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#c8975e' }));
      const label = createFloatingLabel({ title: 'THE SINGING DUNES', subtitle: 'This room needs WebGPU', accentColor: '#f0b46a' });
      label.sprite.position.set(0, 3, 20);
      ctx.scene.add(ground, label.sprite);
      ctx.onDispose(() => {
        ground.geometry.dispose();
        (ground.material as THREE.Material).dispose();
        label.dispose();
      });
      return;
    }

    const { duneRenderer } = await import('./renderer');
    const dunes = duneRenderer(gpu);
    const scene: DuneScene = { feet: null, aim: null, bend, waves: [] };
    if (!dunes.scene || ctx.mode === 'active') dunes.scene = scene;
    ctx.onDispose(() => { if (dunes.scene === scene) dunes.scene = null; });

    ctx.onUpdate((dt) => {
      const player = ctx.player;
      scene.feet = player ? [player.position.x, player.position.y, player.position.z] as V3 : null;
      bend.step(Math.min(dt, 0.05), dunes.blowHere, dunes.wind.dir);
    });
    ctx.onActivate(() => {
      dunes.scene = scene;
      return () => { scene.aim = null; };
    });

    await dunes.ready;
    ctx.addGpuLayer(dunes.layer);
  },
});
