import * as THREE from 'three/webgpu';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import manUrl from '@portalverse/core/characters/assets/adventurer-man.glb?url';
import womanUrl from '@portalverse/core/characters/assets/adventurer-woman.glb?url';
import { loadGLB } from '@portalverse/core/rooms/kit';
import { BLUE, FLAME, GOLD, SMOKE, SPARK, FirePool } from './fire';
import { BEAT, DANCE_RING, PAIR_SPREAD, SECTORS } from './layout';

/**
 * The troupe: eight firebenders round Seven Havens' star fountain, and the show they dance to the soundtrack's beat
 * (88 BPM). Five routines of eight bars each, round and round (about 110 s a cycle):
 *
 * - POI WHEELS: fire poi on chains, a wheel either side of the body, then butterflies across it, then spinning in place.
 * - RISING SUN KATA: punches and kicks toward the fountain; every punch throws a fireball that arcs over the water, and
 *   at each bar's end they all meet over the fountain in a sunburst. Kicks leave crescents of flame.
 * - STAFF STORM: fire staffs twirled as wheels in front of the body, slashed on the off-beats, then helicoptered over
 *   the head while the dancers leap and turn.
 * - BREATH OF FIRE: a wave of fire-breath runs round the ring, then all of them at once, then a ring of fire on the
 *   paving closes in on the fountain.
 * - DRAGON CALL: they run the ring, stop, raise their arms and feed a fire dragon that coils round the fountain, climbs
 *   and bursts in gold over the plaza.
 *
 * One of them, the master, burns blue.
 */

export const ROUTINES = ['poi', 'kata', 'staff', 'breath', 'dragon'] as const;
export type Routine = (typeof ROUTINES)[number];
const BEATS_PER_ROUTINE = 32;
const COUNT = 8;
const MASTER = 0;

interface Palette { cloth: string; trim: string; dark: string; sash: string; skin: string }
const PALETTES: Palette[] = [
  { cloth: '#20202a', trim: '#d9962b', dark: '#121218', sash: '#f2c14e', skin: '#e0b48c' },
  { cloth: '#9e1c1c', trim: '#e8643a', dark: '#3a1210', sash: '#f0d3a4', skin: '#c68b5e' },
  { cloth: '#7a1420', trim: '#f2a33a', dark: '#2a0e10', sash: '#e8c98a', skin: '#8d5a3b' },
  { cloth: '#b32d1a', trim: '#f5c35a', dark: '#4a1a12', sash: '#f0d3a4', skin: '#f1c9a5' },
  { cloth: '#8e1b1b', trim: '#ff8a3d', dark: '#331012', sash: '#e8b08a', skin: '#a8714a' },
  { cloth: '#a8261e', trim: '#d9962b', dark: '#3e1414', sash: '#f2c14e', skin: '#6e4530' },
  { cloth: '#6e1418', trim: '#f2c14e', dark: '#24100e', sash: '#e8c98a', skin: '#d9a47c' },
  { cloth: '#c2373a', trim: '#ffe7a0', dark: '#4a1416', sash: '#f0d3a4', skin: '#b67c55' },
];
/** what each of the models' materials becomes */
const ROLE: Record<string, keyof Palette | 'gold' | 'keep'> = {
  Green: 'cloth', LightGreen: 'trim', Brown: 'dark', Brown2: 'dark', Brown_02: 'dark', Grey: 'dark', White: 'sash',
  Gold: 'gold', Skin: 'skin', Black: 'keep', Eye: 'keep', Eyebrows: 'keep', Hair: 'keep', Hair_Brown: 'keep',
};

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

interface Fireball { x: number; y: number; z: number; vx: number; vy: number; vz: number; age: number; life: number; size: number; kind: number }

/** one firebender */
class Dancer {
  readonly group = new THREE.Group();
  readonly light: THREE.PointLight;
  private model: THREE.Object3D | null = null;
  private mixer: THREE.AnimationMixer | null = null;
  private readonly actions = new Map<string, THREE.AnimationAction>();
  private current: THREE.AnimationAction | null = null;
  private currentName = '';
  private readonly pose = new Map<THREE.Object3D, { p: THREE.Vector3; q: THREE.Quaternion }>();
  private readonly bones: Record<string, THREE.Object3D | undefined> = {};
  private readonly owned: { geos: THREE.BufferGeometry[]; mats: THREE.Material[] } = { geos: [], mats: [] };
  private readonly poi: THREE.Mesh[] = [];
  private readonly chains: THREE.Mesh[] = [];
  private readonly staff: THREE.Mesh;
  private readonly prev = { poi: [new THREE.Vector3(), new THREE.Vector3()], staff: [new THREE.Vector3(), new THREE.Vector3()], hand: [new THREE.Vector3(), new THREE.Vector3()], foot: [new THREE.Vector3(), new THREE.Vector3()], fresh: true };
  readonly kind: number;
  /** the ring angle it dances at (and its home), and its facing */
  angle: number;
  private readonly home: number;
  /** a little circle it runs round its spot (the dragon's call), and how far round */
  private run = 0;
  yaw = 0;
  private lastBeat = -1;
  /** how much fire it's making (its light) */
  activity = 0;
  private readonly tmp = { a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3(), d: new THREE.Vector3(), q: new THREE.Quaternion(), q2: new THREE.Quaternion() };

  constructor(readonly index: number, readonly variant: 'man' | 'woman', propGeo: { head: THREE.BufferGeometry; chain: THREE.BufferGeometry; staff: THREE.BufferGeometry }, propMats: { head: THREE.Material; blueHead: THREE.Material; chain: THREE.Material; staff: THREE.Material }) {
    this.kind = index === MASTER ? BLUE : FLAME;
    this.angle = SECTORS[Math.floor(index / 2)] + (index % 2 ? PAIR_SPREAD : -PAIR_SPREAD);
    this.home = this.angle;
    this.group.name = `firebender-${index}`;
    for (let k = 0; k < 2; k++) {
      const head = new THREE.Mesh(propGeo.head, index === MASTER ? propMats.blueHead : propMats.head);
      const chain = new THREE.Mesh(propGeo.chain, propMats.chain);
      head.visible = chain.visible = false;
      head.frustumCulled = chain.frustumCulled = false;
      this.poi.push(head);
      this.chains.push(chain);
      this.group.add(head, chain);
    }
    this.staff = new THREE.Mesh(propGeo.staff, propMats.staff);
    this.staff.visible = false;
    this.staff.frustumCulled = false;
    this.group.add(this.staff);
    this.light = new THREE.PointLight(index === MASTER ? '#6ea8ff' : '#ff7a2a', 0, 14, 1.7);
    this.light.position.set(0, 1.6, 0);
    this.group.add(this.light);
  }

  /** the model, cloned, recoloured and posed */
  attach(gltf: GLTF): void {
    const model = clone(gltf.scene);
    const pal = PALETTES[this.index % PALETTES.length];
    const made = new Map<THREE.Material, THREE.Material>();
    model.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.frustumCulled = false;
      // (no adventurer's pack on a dancer)
      if (/^Backpack/.test(mesh.name)) { mesh.visible = false; return; }
      const recolor = (src: THREE.Material) => {
        let m = made.get(src);
        if (m) return m;
        m = src.clone();
        made.set(src, m);
        this.owned.mats.push(m);
        const std = m as THREE.MeshStandardMaterial;
        const role = ROLE[src.name] ?? 'keep';
        if (std.isMeshStandardMaterial) {
          std.roughness = 0.85;
          std.metalness = 0;
          if (role === 'gold') { std.color.set('#f2c14e'); std.metalness = 0.6; std.roughness = 0.35; std.emissive.set('#d9962b'); std.emissiveIntensity = 0.35; }
          else if (role !== 'keep') std.color.set(pal[role]);
          if (role === 'trim' || role === 'sash') { std.emissive.set(pal.trim); std.emissiveIntensity = 0.08; }
        }
        return m;
      };
      mesh.material = Array.isArray(mesh.material) ? mesh.material.map(recolor) : recolor(mesh.material);
    });
    const mixer = new THREE.AnimationMixer(model);
    for (const clip of gltf.animations) {
      const name = clip.name.split('|').pop()!;
      // (no root drift: each clip danced on the spot)
      const tracks = clip.tracks.filter((t) => !/^(Root|Body|Hips)\.position$/.test(t.name) || name.startsWith('Idle'));
      this.actions.set(name, mixer.clipAction(new THREE.AnimationClip(name, clip.duration, tracks)));
    }
    this.mixer = mixer;
    this.play('Idle_Neutral', 1, 0);
    mixer.update(0);
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    const scale = 1.78 / (box.max.y - box.min.y);
    model.scale.setScalar(scale);
    model.rotation.y = Math.PI; // the source faces +Z; the group's forward is -Z
    model.position.y = -box.min.y * scale;
    model.traverse((o) => {
      if ((o as THREE.Bone).isBone) this.pose.set(o, { p: o.position.clone(), q: o.quaternion.clone() });
    });
    for (const n of ['WristL', 'WristR', 'FootL', 'FootR', 'Head', 'Chest', 'UpperArmL', 'UpperArmR', 'LowerArmL', 'LowerArmR']) this.bones[n] = model.getObjectByName(n) ?? undefined;
    this.model = model;
    this.group.add(model);
  }

  private play(name: string, timeScale: number, fade = 0.12, restart = false): void {
    const next = this.actions.get(name);
    if (!next) return;
    next.timeScale = timeScale;
    if (next === this.current) {
      if (restart) next.reset().play();
      return;
    }
    next.reset().setEffectiveWeight(1).play();
    if (this.current && fade > 0) this.current.crossFadeTo(next, fade, false);
    else this.current?.stop();
    this.current = next;
    this.currentName = name;
  }

  /** aim a bone (toward its child) along a direction in the model's own space, by `w` */
  private aim(name: string, child: string, dir: THREE.Vector3, w: number): void {
    const bone = this.bones[name], model = this.model;
    const kid = this.bones[child] ?? bone?.children.find((c) => (c as THREE.Bone).isBone);
    if (!bone?.parent || !kid || !model || w < 0.001) return;
    const t = this.tmp;
    bone.getWorldPosition(t.a);
    kid.getWorldPosition(t.b);
    t.b.sub(t.a).normalize();
    t.c.copy(dir).normalize().transformDirection(model.matrixWorld);
    t.q.setFromUnitVectors(t.b, t.c);
    bone.parent.getWorldQuaternion(t.q2);
    const inv = t.q2.clone().invert();
    t.q.premultiply(inv).multiply(t.q2).multiply(bone.quaternion);
    bone.quaternion.slerp(t.q, w);
    bone.updateWorldMatrix(false, true);
  }

  private world(name: string, out: THREE.Vector3): THREE.Vector3 {
    const b = this.bones[name];
    if (b) b.getWorldPosition(out); else this.group.localToWorld(out.set(0, 1.4, 0));
    return out;
  }

  update(dt: number, s: ShowState, fire: FirePool, balls: Fireball[], player: THREE.Vector3 | null): void {
    const i = this.index, t = this.tmp;
    const r = s.routine, beatIn = s.beatInRoutine, ph = s.phase, bar = Math.floor(beatIn / 4), beatInBar = beatIn % 4;
    const newBeat = s.beat !== this.lastBeat;
    this.lastBeat = s.beat;

    // where on the ring, and which way it faces
    const ringR = DANCE_RING + Math.sin(s.time * 0.37 + i * 1.7) * 0.6;
    const runR = r === 'dragon' ? 2.4 * smooth(0, 1, (beatIn + ph) / 1) * (1 - smooth(7, 8, beatIn + ph)) : 0;
    const x = Math.cos(this.angle) * ringR + Math.cos(this.run) * runR, z = Math.sin(this.angle) * ringR + Math.sin(this.run) * runR;
    const toCentre = Math.atan2(x, z); // yaw that faces the fountain (forward is -Z: a direction (dx, dz) is yaw atan2(-dx, -dz))
    let yaw = toCentre, lift = 0;
    let showPoi = false, showStaff = false;
    let handFire = 1;
    switch (r) {
      case 'poi': {
        showPoi = true; handFire = 0;
        yaw = toCentre + Math.PI; // facing out, to the crowd
        if (player) {
          const dx = player.x - x, dz = player.z - z;
          if (dx * dx + dz * dz < 22 * 22) yaw = Math.atan2(-dx, -dz);
        }
        if (bar >= 6) yaw += ((beatIn - 24 + ph) / 8) * Math.PI * 4; // two turns over the last two bars
        if (newBeat) this.play('Idle_Neutral', 1);
        break;
      }
      case 'kata': {
        const pattern = bar < 4 ? ['Punch_Left', 'Punch_Right', 'Punch_Left', 'Kick_Right'] : ['Punch_Right', 'Kick_Left', 'Punch_Left', 'Kick_Right'];
        const clip = pattern[(beatInBar + (i % 2)) % 4];
        if (newBeat) this.play(clip, clip.startsWith('Kick') ? 0.92 / BEAT : 0.83 / BEAT, 0.08, true);
        if (bar >= 4 && beatInBar === 2) lift = Math.sin(Math.min(1, ph) * Math.PI) * 0.9;
        break;
      }
      case 'staff': {
        showStaff = true; handFire = 0;
        yaw = toCentre + Math.PI * 0.5 * (i % 2 ? 1 : -1);
        const slash = bar < 4 && (beatInBar === 1 || beatInBar === 3);
        if (newBeat) this.play(slash ? 'Sword_Slash' : 'Idle_Sword', slash ? 1.0 / BEAT : 1, 0.1, slash);
        if (bar >= 4) {
          yaw += ((beatIn - 16 + ph) / 4) * Math.PI * 2; // a turn a bar
          if (beatInBar === 0) lift = Math.sin(Math.min(1, ph) * Math.PI) * 1.1;
        }
        break;
      }
      case 'breath': {
        const pattern = ['Punch_Left', 'Punch_Right'];
        if (bar < 6) {
          if (newBeat) this.play(pattern[(beatIn + i) % 2], 0.83 / BEAT, 0.1, true);
        } else if (newBeat) this.play(beatInBar % 2 ? 'Kick_Left' : 'Kick_Right', 0.92 / BEAT, 0.08, true);
        break;
      }
      case 'dragon': {
        if (bar < 2) {
          if (newBeat) this.play('Run', 1.25);
          this.run += dt * 2.2 * (i % 2 ? 1 : -1);
          // along its little circle, the way it's running
          yaw = Math.atan2(Math.sin(this.run), -Math.cos(this.run)) + (i % 2 ? 0 : Math.PI);
        } else if (newBeat) this.play('Idle_Neutral', 1);
        break;
      }
    }
    // (a sway about its spot)
    this.angle = this.home + Math.sin(s.time * 0.21 + i) * 0.04;
    this.yaw = yaw;
    this.group.position.set(x, lift, z);
    this.group.rotation.y = yaw;
    this.group.updateMatrixWorld(true);

    // the animation, from last frame's sampled pose (procedural aims never pile up)
    const mixer = this.mixer, model = this.model;
    if (mixer && model) {
      for (const [b, p] of this.pose) { b.position.copy(p.p); b.quaternion.copy(p.q); }
      mixer.update(dt);
      for (const [b, p] of this.pose) { p.p.copy(b.position); p.q.copy(b.quaternion); }
      model.updateMatrixWorld(true);
    }

    // arms: out for the poi, up for the dragon, forward for the breath; the master's palms open
    const spinRate = Math.PI * 2 / BEAT; // a turn a beat
    const spin = s.time * spinRate + (i % 2) * Math.PI;
    if (model) {
      if (showPoi) {
        const butterfly = bar >= 4 && bar < 6;
        for (const side of [0, 1]) {
          const sx = side === 0 ? 1 : -1; // model space: +X is the dancer's left
          const a = spin + (butterfly ? side * Math.PI : 0);
          t.d.set(sx * (butterfly ? 0.25 : 0.55) + (butterfly ? Math.cos(a) * 0.3 * sx : 0), -0.25 + Math.sin(a) * 0.35, 0.65 + Math.cos(a) * 0.25);
          this.aim(side === 0 ? 'UpperArmL' : 'UpperArmR', side === 0 ? 'LowerArmL' : 'LowerArmR', t.d, 0.75);
        }
      } else if (r === 'dragon' && bar >= 2) {
        const reach = smooth(2, 2.6, beatIn / 4);
        t.d.set(0.35, 1, 0.35); this.aim('UpperArmL', 'LowerArmL', t.d, reach);
        t.d.set(-0.35, 1, 0.35); this.aim('UpperArmR', 'LowerArmR', t.d, reach);
        t.d.set(0.2, 1, 0.2); this.aim('LowerArmL', 'WristL', t.d, reach * 0.8);
        t.d.set(-0.2, 1, 0.2); this.aim('LowerArmR', 'WristR', t.d, reach * 0.8);
      }
      model.updateMatrixWorld(true);
    }

    const handL = this.world('WristL', t.a.clone()), handR = this.world('WristR', t.b.clone());
    const head = this.world('Head', t.c.clone());
    const fwd = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const kind = this.kind;
    if (this.prev.fresh) {
      this.prev.hand[0].copy(handL); this.prev.hand[1].copy(handR);
      this.prev.foot[0].copy(this.world('FootL', new THREE.Vector3())); this.prev.foot[1].copy(this.world('FootR', new THREE.Vector3()));
    }
    let act = 0;

    // flames in the palms
    if (handFire > 0) {
      for (const h of [handL, handR]) {
        fire.burst(h.x, h.y + 0.05, h.z, 0, 0.5, 0, 1, 0.35, 0.42, 0.16, kind);
      }
      act += 0.3;
    }

    // POI: two heads on chains, each round its hand, a trail of flame behind
    for (let k = 0; k < 2; k++) { this.poi[k].visible = showPoi; this.chains[k].visible = showPoi; }
    if (showPoi && model) {
      const butterfly = bar >= 4 && bar < 6;
      const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
      for (let k = 0; k < 2; k++) {
        const hand = k === 0 ? handL : handR;
        const a = spin + (butterfly ? k * Math.PI : 0) * 1;
        const L = 0.72;
        // the wheel's plane: beside the body (forward, up) or across it (right, up) for the butterfly
        const u = butterfly ? right : fwd;
        const head = new THREE.Vector3().copy(hand).addScaledVector(u, Math.cos(a) * L).addScaledVector(new THREE.Vector3(0, 1, 0), Math.sin(a) * L);
        const local = this.group.worldToLocal(head.clone());
        this.poi[k].position.copy(local);
        const handLocal = this.group.worldToLocal(hand.clone());
        const mid = handLocal.clone().add(local).multiplyScalar(0.5);
        this.chains[k].position.copy(mid);
        this.chains[k].quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), local.clone().sub(handLocal).normalize());
        this.chains[k].scale.set(1, handLocal.distanceTo(local), 1);
        if (!this.prev.fresh) fire.trail(this.prev.poi[k].x, this.prev.poi[k].y, this.prev.poi[k].z, head.x, head.y, head.z, 9, 0.34, 0.22, kind, 0.4);
        if (fire.r() < 0.35) fire.emit({ x: head.x, y: head.y, z: head.z, vx: (fire.r() - 0.5) * 3, vy: fire.r() * 2, vz: (fire.r() - 0.5) * 3, life: 0.7, size: 0.035, kind: SPARK });
        this.prev.poi[k].copy(head);
      }
      act += 1;
    }

    // STAFF: a rod through the right hand, spun as a wheel in front of the body (or a helicopter over the head)
    this.staff.visible = showStaff;
    if (showStaff && model) {
      const heli = bar >= 4;
      const a = s.time * spinRate * 1.25 + i;
      const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
      const centre = heli ? head.clone().add(new THREE.Vector3(0, 0.45, 0)) : handR.clone().addScaledVector(fwd, 0.25);
      const axis = heli
        ? new THREE.Vector3().addScaledVector(right, Math.cos(a)).addScaledVector(fwd, Math.sin(a))
        : new THREE.Vector3().addScaledVector(right, Math.cos(a)).add(new THREE.Vector3(0, Math.sin(a), 0));
      const half = 0.85;
      const e0 = centre.clone().addScaledVector(axis, half), e1 = centre.clone().addScaledVector(axis, -half);
      const local = this.group.worldToLocal(centre.clone());
      this.staff.position.copy(local);
      const worldQ = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis);
      this.staff.quaternion.copy(this.group.quaternion.clone().invert().multiply(worldQ));
      const ends = [e0, e1];
      for (let k = 0; k < 2; k++) {
        if (!this.prev.fresh) fire.trail(this.prev.staff[k].x, this.prev.staff[k].y, this.prev.staff[k].z, ends[k].x, ends[k].y, ends[k].z, 8, 0.3, 0.26, kind, 0.5);
        this.prev.staff[k].copy(ends[k]);
      }
      act += 1;
    }

    // KATA: fireballs from the punching hand at the punch's reach; crescents from the kicking foot
    if (r === 'kata' || r === 'breath') {
      const clip = this.currentName;
      const kicking = clip.startsWith('Kick');
      if (r === 'kata' && clip.startsWith('Punch') && this.fired !== s.beat && ph > 0.34) {
        this.fired = s.beat;
        const hand = clip === 'Punch_Left' ? handL : handR;
        // over the fountain: the bar's last punch for everyone at once, a high arc otherwise
        const tx = (fire.r() - 0.5) * 3, ty = 6.5 + fire.r() * 2.5, tz = (fire.r() - 0.5) * 3;
        const T = 1.05 + fire.r() * 0.2;
        const g = -4;
        balls.push({ x: hand.x, y: hand.y, z: hand.z, vx: (tx - hand.x) / T, vy: (ty - hand.y) / T - 0.5 * g * T, vz: (tz - hand.z) / T, age: 0, life: T, size: 0.5, kind });
        fire.burst(hand.x, hand.y, hand.z, fwd.x * 3, 0.5, fwd.z * 3, 14, 1.4, 0.35, 0.3, kind);
        act += 2;
      }
      if (kicking && ph > 0.25 && ph < 0.75) {
        const foot = this.world(clip === 'Kick_Left' ? 'FootL' : 'FootR', new THREE.Vector3());
        const k = clip === 'Kick_Left' ? 0 : 1;
        fire.trail(this.prev.foot[k].x, this.prev.foot[k].y, this.prev.foot[k].z, foot.x, foot.y, foot.z, 14, 0.55, 0.34, kind, 0.6);
        act += 1.5;
      }
      if (r === 'breath' && clip.startsWith('Punch') && ph > 0.3 && ph < 0.7 && !kicking) {
        const hand = clip === 'Punch_Left' ? handL : handR;
        fire.burst(hand.x, hand.y, hand.z, fwd.x * 7, 0.6, fwd.z * 7, 5, 1.2, 0.5, 0.3, kind);
        act += 1;
      }
    }
    for (const k of [0, 1]) this.world(k === 0 ? 'FootL' : 'FootR', this.prev.foot[k]);

    // BREATH: a wave round the ring (each in turn for a beat), then everyone on the beat
    if (r === 'breath') {
      const wave = bar < 4 && Math.floor(beatIn % 8) === i;
      const all = bar >= 4 && bar < 6 && ph < 0.55;
      if (wave || all) {
        const mouth = head.clone().addScaledVector(fwd, 0.18).add(new THREE.Vector3(0, -0.05, 0));
        for (let k = 0; k < 7; k++) {
          const sp = 1.4;
          fire.emit({ x: mouth.x, y: mouth.y, z: mouth.z, vx: fwd.x * 10 + (fire.r() - 0.5) * sp, vy: 0.8 + (fire.r() - 0.5) * sp, vz: fwd.z * 10 + (fire.r() - 0.5) * sp, life: 0.75 + fire.r() * 0.3, size: 0.32, kind });
        }
        if (fire.r() < 0.5) fire.emit({ x: mouth.x, y: mouth.y, z: mouth.z, vx: fwd.x * 6, vy: 1.5, vz: fwd.z * 6, life: 1.8, size: 0.6, kind: SMOKE });
        act += 2.5;
      }
    }

    // DRAGON: columns of flame from the raised hands, up into the dragon
    if (r === 'dragon' && bar >= 2) {
      for (const h of [handL, handR]) fire.burst(h.x, h.y + 0.1, h.z, -x * 0.04, 5.5, -z * 0.04, 2, 0.6, 0.6, 0.28, kind);
      act += 1.5;
    }

    this.prev.hand[0].copy(handL); this.prev.hand[1].copy(handR);
    this.prev.fresh = false;
    this.activity += (act - this.activity) * Math.min(1, dt * 8);
    this.light.intensity = (2.2 + this.activity * 5) * (0.85 + 0.3 * Math.random());
  }
  private fired = -1;

  dispose(): void {
    this.mixer?.stopAllAction();
    for (const m of this.owned.mats) m.dispose();
    this.group.removeFromParent();
  }
}

export interface ShowState {
  time: number;
  /** the beat (whole beats since the show began), the routine, the beat within it (0..31), how far into the beat */
  beat: number;
  routine: Routine;
  beatInRoutine: number;
  phase: number;
}

/** the show's clock, from the room's time */
export function showAt(time: number): ShowState {
  const beats = time / BEAT;
  const beat = Math.floor(beats);
  const routine = ROUTINES[Math.floor(beat / BEATS_PER_ROUTINE) % ROUTINES.length];
  return { time, beat, routine, beatInRoutine: beat % BEATS_PER_ROUTINE, phase: beats - beat };
}

/** the dragon over the fountain: a coil of fire round it, climbing, its head gold */
class Dragon {
  private readonly segs = 54;
  update(s: ShowState, fire: FirePool, centre: THREE.PointLight): void {
    if (s.routine !== 'dragon') return;
    const tb = s.beatInRoutine + s.phase; // beats into the routine
    if (tb < 8) return;
    const tau = (tb - 8) * BEAT; // seconds since it was called (about 16 s)
    const grow = smooth(0, 2.5, tau);
    const climb = smooth(11, 16, tau);
    let hx = 0, hy = 0, hz = 0;
    for (let k = 0; k < this.segs; k++) {
      const sN = k / this.segs;
      if (sN > grow) break;
      const th = tau * 1.15 - sN * 3.6;
      const rr = 21 - sN * 4 + Math.sin(tau * 0.8 + sN * 6) * 2.2 - climb * 12 * (1 - sN * 0.5);
      const y = 3.2 + Math.sin(th * 2.0 + tau * 0.6) * 1.6 + tau * 0.32 + climb * (14 - sN * 9) + sN * 1.2;
      const x = Math.cos(th) * rr, z = Math.sin(th) * rr;
      if (k === 0) { hx = x; hy = y; hz = z; }
      const size = (1.05 - sN * 0.75) * (k < 4 ? 1.5 : 1);
      fire.emit({ x, y, z, vx: (fire.r() - 0.5) * 0.6, vy: 0.3, vz: (fire.r() - 0.5) * 0.6, life: 0.38 + fire.r() * 0.2, size, kind: k < 6 ? GOLD : FLAME }, 1.2);
      if (k % 3 === 0) fire.emit({ x, y, z, vx: (fire.r() - 0.5) * 2, vy: -0.5, vz: (fire.r() - 0.5) * 2, life: 0.9, size: 0.05, kind: SPARK });
      // the spines
      if (k % 5 === 2) fire.emit({ x, y: y + size * 0.5, z, vx: 0, vy: 2.4, vz: 0, life: 0.3, size: size * 0.45, kind: FLAME });
    }
    // the head: jaws of gold and its breath
    const th0 = tau * 1.15;
    const tx = -Math.sin(th0), tz = Math.cos(th0);
    fire.burst(hx, hy, hz, tx * 5, 0.2, tz * 5, 6, 1.0, 0.35, 0.55, GOLD, 1.3);
    centre.position.set(hx, hy, hz);
    centre.intensity = 60 * grow;
    // the end: a gold burst over the plaza
    if (tb > 31.6 && !this.burst) {
      this.burst = true;
      fire.burst(hx, hy, hz, 0, 0, 0, 260, 9, 1.4, 0.55, GOLD, 1.4);
      fire.burst(hx, hy, hz, 0, 0, 0, 220, 14, 2.2, 0.06, SPARK);
    }
    if (tb < 31) this.burst = false;
  }
  private burst = false;
}

export class Troupe {
  readonly root = new THREE.Group();
  readonly fire = new FirePool();
  private readonly dancers: Dancer[] = [];
  private readonly balls: Fireball[] = [];
  private readonly dragon = new Dragon();
  readonly centre = new THREE.PointLight('#ffb050', 0, 40, 1.6);
  private readonly geos: THREE.BufferGeometry[];
  private readonly mats: THREE.Material[];
  private disposed = false;
  readonly ready: Promise<void>;
  private ringFired = -1;

  constructor() {
    this.root.name = 'ember-troupe';
    const head = new THREE.SphereGeometry(0.07, 10, 8);
    const chain = new THREE.CylinderGeometry(0.008, 0.008, 1, 4, 1, true).translate(0, 0, 0);
    const staff = new THREE.CylinderGeometry(0.022, 0.022, 1.7, 8);
    this.geos = [head, chain, staff];
    const headMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 2.6, 0.7) });
    const blueHead = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 2.6, 6) });
    const chainMat = new THREE.MeshStandardMaterial({ color: '#2a2422', metalness: 0.9, roughness: 0.4 });
    const staffMat = new THREE.MeshStandardMaterial({ color: '#3a2216', roughness: 0.7, emissive: '#ff6a1a', emissiveIntensity: 0.15 });
    this.mats = [headMat, blueHead, chainMat, staffMat];
    for (let i = 0; i < COUNT; i++) {
      const d = new Dancer(i, i % 2 ? 'woman' : 'man', { head, chain, staff }, { head: headMat, blueHead, chain: chainMat, staff: staffMat });
      this.dancers.push(d);
      this.root.add(d.group);
    }
    this.root.add(this.fire.mesh, this.centre);
    this.centre.position.set(0, 7, 0);
    this.ready = Promise.all([loadGLB(manUrl), loadGLB(womanUrl)]).then(([man, woman]) => {
      if (this.disposed) return;
      for (const d of this.dancers) d.attach(d.variant === 'man' ? man : woman);
    }).catch((e) => console.warn('[ember-havens] the troupe failed to load', e));
  }

  update(dt: number, time: number, player: THREE.Vector3 | null): ShowState {
    const s = showAt(time);
    const fire = this.fire;
    fire.begin(time);
    this.centre.intensity *= Math.max(0, 1 - dt * 3);
    for (const d of this.dancers) d.update(dt, s, fire, this.balls, player);

    // the fireballs: a ball of flame along its arc, a burst where it ends
    for (let k = this.balls.length - 1; k >= 0; k--) {
      const b = this.balls[k];
      const ax = b.x, ay = b.y, az = b.z;
      b.age += dt;
      b.vy += -4 * dt;
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      fire.trail(ax, ay, az, b.x, b.y, b.z, 5, 0.2, b.size * 0.6, b.kind, 0.4, 0.8);
      fire.burst(b.x, b.y, b.z, 0, 0, 0, 2, 0.4, 0.18, b.size * 1.2, b.kind);
      if (b.age >= b.life) {
        fire.burst(b.x, b.y, b.z, 0, 0.5, 0, 22, 3.2, 0.55, 0.5, b.kind);
        fire.burst(b.x, b.y, b.z, 0, 1, 0, 14, 6, 1.1, 0.04, SPARK);
        fire.burst(b.x, b.y, b.z, 0, 0.8, 0, 3, 0.6, 1.8, 1.0, SMOKE);
        this.centre.position.set(b.x, b.y, b.z);
        this.centre.intensity = Math.min(90, this.centre.intensity + 25);
        this.balls.splice(k, 1);
      }
    }

    // the kata's sunburst: at each bar's end everything thrown meets in one blaze over the fountain
    if (s.routine === 'kata' && s.beatInRoutine % 4 === 3 && s.phase > 0.9 && this.ringFired !== s.beat) {
      this.ringFired = s.beat;
      fire.burst(0, 8, 0, 0, 1, 0, 110, 7, 0.9, 0.7, FLAME, 0.7);
      fire.burst(0, 8, 0, 0, 2, 0, 90, 12, 1.6, 0.05, SPARK);
      this.centre.position.set(0, 8, 0);
      this.centre.intensity = 120;
    }

    // the breath's last two bars: a ring of fire on the paving closing on the fountain
    if (s.routine === 'breath' && s.beatInRoutine >= 24) {
      const k = (s.beatInRoutine - 24 + s.phase) / 8;
      const rr = 33 - k * (33 - 18.5);
      const n = 70;
      for (let j = 0; j < n; j++) {
        const a = (j / n) * Math.PI * 2 + fire.r() * 0.09;
        fire.emit({ x: Math.cos(a) * rr, y: 0.12, z: Math.sin(a) * rr, vx: 0, vy: 1.2 + fire.r(), vz: 0, life: 0.5 + fire.r() * 0.3, size: 0.42, kind: j % 9 === 0 ? BLUE : FLAME });
      }
      this.centre.position.set(0, 2, 0);
      this.centre.intensity = Math.max(this.centre.intensity, 30);
    }

    this.dragon.update(s, fire, this.centre);
    fire.end();
    return s;
  }

  /** where the fire's light falls on the paving this frame: each dancer's, and the brightest over the fountain */
  glows(out: THREE.Vector4[]): number {
    let n = 0;
    for (const d of this.dancers) {
      if (n >= out.length) break;
      out[n++].set(d.group.position.x, d.group.position.z, 4.5 + d.activity * 1.5, d.light.intensity / 9);
    }
    if (n < out.length) {
      const c = this.centre;
      out[n++].set(c.position.x, c.position.z, 6 + c.position.y * 1.6, c.intensity / (8 + c.position.y * c.position.y * 0.6));
    }
    return n;
  }

  dispose(): void {
    this.disposed = true;
    for (const d of this.dancers) d.dispose();
    for (const g of this.geos) g.dispose();
    for (const m of this.mats) m.dispose();
    this.fire.dispose();
    this.root.removeFromParent();
  }
}
