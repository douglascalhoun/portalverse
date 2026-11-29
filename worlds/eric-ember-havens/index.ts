import * as THREE from 'three/webgpu';
import { defineRoom } from '@portalverse/core/portal/defineRoom';
import { createFloatingLabel } from '@portalverse/core/engine/signage';
import { CANYON_ORIGIN, canyonHour } from './layout';
import { havenStage } from './havenStage';
import { Troupe } from './troupe';
import { FloorGlow } from './glow';

/**
 * EMBER HAVENS (`ericrius1`): Seven Havens' south plaza at dusk, drawn by Seven Havens' own weft code on the device
 * portalverse shares (`ctx.gpu`, havenStage.ts), with a troupe of firebenders dancing round its great star fountain.
 *
 * You arrive on the plaza's south side under the lantern canopy, the riwaq's horseshoe arcades all round, the town's
 * domes and lit windows beyond, and up north the processional carpet climbs past the stair square and the grand stair
 * to the golden lotus temple and its terraced gardens on the plateau. The exit is up the carpet.
 */
export default defineRoom('eric-ember-havens', {
  async mount(ctx) {
    const root = new THREE.Group();
    root.name = 'eric-ember-havens';
    ctx.scene.add(root);

    // Three.js lights for the players, the portals and the troupe, to sit in the canyon's dusk
    const sky = new THREE.HemisphereLight('#7f86c8', '#5a2c22', 1.25);
    const key = new THREE.DirectionalLight('#ffb27a', 0.7);
    key.position.set(-40, 18, 30);
    root.add(sky, key);

    ctx.setWalkBounds({ minX: -95, maxX: 95, minZ: -110, maxZ: 95 });

    const gpu = ctx.gpu;
    if (!gpu) {
      // No WebGPU here: a plain floor and a note, so the loop still walks through.
      ctx.scene.background = new THREE.Color('#3a1c2a');
      const ground = new THREE.Mesh(new THREE.CircleGeometry(90, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#b5654a' }));
      const label = createFloatingLabel({ title: 'EMBER HAVENS', subtitle: 'This room needs WebGPU', accentColor: '#ff8a3d' });
      label.sprite.position.set(0, 3, 20);
      root.add(ground, label.sprite);
      ctx.onDispose(() => {
        ground.geometry.dispose();
        (ground.material as THREE.Material).dispose();
        label.dispose();
      });
      return;
    }

    // the troupe and their fire (loading while the canyon builds)
    const troupe = new Troupe();
    const glow = new FloorGlow();
    root.add(troupe.root, glow.mesh);
    ctx.onDispose(() => {
      troupe.dispose();
      glow.dispose();
    });

    const stage = havenStage(gpu);
    const [built] = await Promise.all([stage.ready, troupe.ready]);
    await ctx.breathe();
    if (built) {
      const canyon = stage.view();
      ctx.setTerrainHeight((x, z, fromY) => canyon.heightAt(x, z, fromY));
      ctx.setCollider(canyon.collider);
      ctx.addGpuLayer(stage.layer());
    }

    const [ox, oy, oz] = CANYON_ORIGIN;
    // (one clock for every mount: the show seen through a portal is the show you walk into)
    // (dev only: __ember.show(seconds) jumps the show to a moment: 0 poi, 22 kata, 44 staff, 66 breath, 88 dragon)
    let showAhead = 0;
    const clock = () => performance.now() / 1000 + showAhead;
    ctx.onUpdate((dt) => {
      const time = clock();
      const p = ctx.player?.position ?? null;
      troupe.update(dt, time, p);
      glow.update(time, troupe.glows(glow.spots));
      if (ctx.mode !== 'active') return;
      stage.hour = canyonHour(time);
      stage.pushers = p ? [{ at: [p.x + ox, p.y + oy + 0.1, p.z + oz], radius: 0.6, strength: 1.5 }] : [];
    });

    // (dev only: a handle for screenshots and tuning — look somewhere, stand somewhere, set the hour)
    if (import.meta.env.DEV) {
      type Handle = { look: (x: number, y: number, z: number) => void; stand: (x: number, z: number) => void; show: (at: number) => void; stage: typeof stage; troupe: typeof troupe };
      ctx.onActivate(() => {
        const handle: Handle = {
          look: (x, y, z) => ctx.player?.turnToFace(new THREE.Vector3(x, y, z)),
          stand: (x, z) => { const p = ctx.player?.position; if (p) p.set(x, p.y, z); },
          show: (at) => { showAhead = at - performance.now() / 1000; },
          stage,
          troupe,
        };
        (window as unknown as { __ember?: Handle }).__ember = handle;
        return () => { delete (window as unknown as { __ember?: Handle }).__ember; };
      });
    }

    ctx.onDispose(() => {
      root.removeFromParent();
    });
  },
});
