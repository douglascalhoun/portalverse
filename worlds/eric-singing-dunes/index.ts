import * as THREE from 'three/webgpu';
import { defineRoom } from '@portalverse/core/portal/defineRoom';
import { createFloatingLabel } from '@portalverse/core/engine/signage';
import { duneHeight } from './dunes';
import { ruinMove, ruinStand } from './ruins';
import { BendField } from '@ericrius1/loom/sand/bend';
import { SUN_DIR, type V3 } from './light';
import type { DuneScene } from './renderer';
import { gustAt } from './wind';
import type { Bending, Footsteps } from './bending';
import type { BendHud } from './hud';
import type { AeolianSoundscape } from '@ericrius1/loom/audio/aeolian';
import { ShapeShare, applyShared } from './share';

/**
 * THE SINGING DUNES (`ericrius1`): an erg to the horizon, drawn with weft from functions alone (no assets): a playa
 * round the portals, transverse dunes with sharp brinks and slip faces at the angle of repose, draa a kilometre
 * across, sandstone buttes in the haze 3 km out. The wind (wind.ts) gusts across it off the clock, the same for
 * everyone; where it passes 6 m/s the sand blows, you hear it hiss, and your footprints fill in. You can bend the
 * sand: raise pillars, walls and stairs (packed sand that stands until the wind wears it), heap dunes, dig craters,
 * send a wave rolling out, draw in it.
 */

/** the sand bent this session: kept across mounts, so what you raised is still there when you come back */
const bend = new BendField((x, z) => duneHeight(x, z));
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

    // (the ruins stand on the ground: a wall's top, the dais, the tower's stair at the turn you're on)
    ctx.setTerrainHeight((x, z, fromY) => {
      const g = groundAt(x, z);
      const s = ruinStand(x, z, fromY ?? g);
      return Number.isNaN(s) ? g : Math.max(g, s);
    });
    // (the mega-dunes rise past 100 m and the ruins' tower stands on one: room to walk and fly over them)
    ctx.setWalkBounds({ minX: -1800, maxX: 1800, minZ: -1800, maxZ: 1800, maxY: 320 });
    // the dunes alone never block a walker (their slip faces stand at 31°); a pillar or a wall you raised does
    ctx.setCollider({
      move(from, to0, radius, height) {
        // (the ruins' walls and columns first, then what's been bent)
        const [rx, rz] = ruinMove(from, to0, radius, height);
        const to = [rx, to0[1], rz];
        if (!bend.size) return [to[0], to[2]];
        // (free where the ground under the whole footprint is no more than a step up: a wall or a pillar stops you
        // whatever your speed, the frame rate or how finely it's sampled)
        const r = radius * 0.9;
        const free = (x: number, z: number) => {
          for (const [ox, oz] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) if (groundAt(x + ox, z + oz) > from[1] + STEP) return false;
          return true;
        };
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

    // ---- active only: the hands on the sand, the footprints, the panel
    let bending: Bending | null = null;
    let steps: Footsteps | null = null;
    let hud: BendHud | null = null;
    let audio: AeolianSoundscape | null = null;
    let audioModule: typeof import('@ericrius1/loom/audio/aeolian') | null = null;
    let making = false;
    const fwd = new THREE.Vector3();
    const up = new THREE.Vector3();
    const eye = new THREE.Vector3();

    // ---- what the others in the room bend, into this player's sand (and what you bend, to them)
    const share = new ShapeShare((data) => ctx.sendRoomEvent?.(data) ?? false);
    ctx.onRoomEvent?.((data, from) => {
      const age = Math.max(0, (Date.now() - from.sentAt) / 1000);
      // (a wave only matters live, and only once the hands are up)
      applyShared(data, from.id, age, bend, dunes.sand, bending?.waves ?? []);
    });

    ctx.onUpdate((dt) => {
      const player = ctx.player;
      if (player) share.update(dt);
      const step = Math.min(dt, 0.05);
      scene.feet = player ? [player.position.x, player.position.y, player.position.z] as V3 : null;
      if (player && bending && scene.feet) {
        bending.enabled = player.inputEnabled;
        bending.update(step, player.camera, scene.feet);
        steps?.update(dt, scene.feet, player.grounded, false);
        const a = bending.aim;
        scene.aim = a && bending.aimState !== 'none' ? { p: a, r: bending.formId === 'draw' ? Math.max(0.05, bending.size * 0.12) : bending.size * (bending.formId === 'dune' ? 1.6 : 1), form: bending.form, held: bending.held.shape || bending.held.dig ? 1 : 0, heldFor: bending.heldFor } : null;
        scene.waves = bending.waves;
        if (hud) {
          player.camera.getWorldDirection(fwd);
          const fl = Math.hypot(fwd.x, fwd.z) || 1;
          const fx = fwd.x / fl, fz = fwd.z / fl;
          const [wx, wz] = dunes.wind.dir;
          const speed = dunes.wind.speed * gustAt(scene.feet[0], scene.feet[2], dunes.wind);
          hud.update({
            form: bending.form, pattern: bending.pattern, size: bending.size, sizeRange: [0.4, 4],
            shaping: bending.held.shape, digging: bending.held.dig, aim: bending.aimState,
            touch: document.body.classList.contains('touch-ui-active'),
            locked: bending.locked,
            wind: { speed, dirDeg: (Math.atan2(wx * -fz + wz * fx, wx * fx + wz * fz) * 180) / Math.PI, blow: dunes.blowHere },
          });
        }
      }
      const slid = bend.step(step, dunes.blowHere, dunes.wind.dir);
      if (audio && player) {
        audio.avalanche(slid.mass, slid.x, slid.z);
        player.camera.getWorldPosition(eye);
        player.camera.getWorldDirection(fwd);
        up.set(0, 1, 0).applyQuaternion(player.camera.quaternion);
        const w = dunes.wind;
        const here = w.speed * gustAt(eye.x, eye.z, w);
        // (the gust 40 m upwind: what's coming)
        const coming = w.speed * gustAt(eye.x - w.dir[0] * 40, eye.z - w.dir[1] * 40, w);
        audio.update(dt, { speed: here, coming, dir: w.dir, ear: [eye.x, eye.y, eye.z], fwd: [fwd.x, fwd.y, fwd.z], up: [up.x, up.y, up.z] });
      }
    });
    ctx.onActivate(() => {
      dunes.scene = scene;
      let gone = false;
      // (the sound starts on the first touch or key: browsers hold audio until a gesture)
      const listen = () => {
        if (gone) return;
        if (!audio && audioModule) {
          // (made once: its noise a buffer at a time, between frames)
          if (!making) {
            making = true;
            void audioModule.AeolianSoundscape.create({ muted: new URLSearchParams(location.search).get('mute') === '1' }, () => ctx.breathe()).then((a) => {
              if (gone && !audio) { a.dispose(); making = false; return; }
              audio = a;
              if (import.meta.env.DEV) (window as unknown as { duneAudio: AeolianSoundscape }).duneAudio = a;
              if (!gone) a.resume();
            });
          }
        }
        audio?.resume();
      };
      const onGesture = () => { if (!audio || !audio.running) listen(); };
      const onVisible = () => { if (document.visibilityState === 'visible') listen(); };
      window.addEventListener('pointerdown', onGesture);
      window.addEventListener('keydown', onGesture);
      document.addEventListener('visibilitychange', onVisible);
      void import('@ericrius1/loom/audio/aeolian').then((a) => { audioModule = a; listen(); });
      void Promise.all([import('./bending'), import('./hud')]).then(([b, h]) => {
        if (gone) return;
        bending = new b.Bending(bend, dunes.sand, ctx.renderer.domElement);
        steps = new b.Footsteps(dunes.sand);
        const B = bending;
        B.onSound = (kind, x, z, k) => audio?.hand(kind, x, z, k);
        B.onOp = (op) => share.push(op);
        steps.onStep = (speed, impact) => audio?.footstep(speed, impact);
        hud = new h.BendHud({
          form: (i) => B.setForm(i),
          size: (r) => B.setSize(r),
          shape: (down) => { B.touch.shape = down; },
          dig: (down) => { B.touch.dig = down; },
          crumble: () => B.crumble(),
        });
        if (import.meta.env.DEV) (window as unknown as { duneRoom: unknown }).duneRoom = { bending: B, steps, bend, sand: dunes.sand, hud };
      });
      return () => {
        gone = true;
        window.removeEventListener('pointerdown', onGesture);
        window.removeEventListener('keydown', onGesture);
        document.removeEventListener('visibilitychange', onVisible);
        audio?.pause();
        bending?.dispose();
        bending = null;
        steps = null;
        hud?.dispose();
        hud = null;
        scene.aim = null;
        scene.waves = [];
      };
    });

    ctx.onDispose(() => { audio?.dispose(); audio = null; });

    await dunes.ready;
    ctx.addGpuLayer(dunes.layer);
  },
});
