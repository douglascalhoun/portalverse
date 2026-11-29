/**
 * Sandbending: the player's hands on the sand (active room only). The aim is the middle of the view, met on the
 * dunes (a ray marched over the ground and what's been bent into it). Six forms, picked with 1-6 or on the panel:
 *
 *   Pillar   hold: a column of packed sand rises where you aim (aim at your feet to ride it up), its sand from a moat
 *   Wall     hold and sweep: a wall rises along the aim's path, its sand from trenches either side
 *   Stairs   hold: packed steps rise from your feet toward the aim, 30 cm a step
 *   Dune     hold: loose sand heaps up and slumps to the angle of repose as a real dune's does
 *   Wave     press: a swell of sand rolls out round you, leaving rings in the sand
 *   Draw     hold and sweep: grooves where you aim (7/8/9/0: a line, raked lines, a wave, a chain of rings)
 *
 * Shape: hold the left mouse (with the pointer locked) or Z, or the panel's Shape button. Dig: the right mouse or X
 * (Draw's dig smooths instead). Size: the wheel or [ ]. L lets every form near you crumble (N is the app's music).
 *
 * Also here: your footprints, a sole set down every stride from how you move (deeper at a run, a scuff on a hard
 * landing), since the avatar's own feet aren't the room's to read.
 */
import * as THREE from 'three/webgpu';
import type { BendField } from '@ericrius1/loom/sand/bend';
import { MARK, type MarkKind } from '@ericrius1/loom/sand/store';
import type { SandMarks as Sand, V3 } from '@ericrius1/loom/sand/marks';
import { duneHeight } from './dunes';

export const FORM_IDS = ['pillar', 'wall', 'stairs', 'dune', 'wave', 'draw'] as const;
export type FormId = (typeof FORM_IDS)[number];
export const SIZE_RANGE: [number, number] = [0.4, 4];
/** how far the aim reaches (m) */
const REACH = 70;

export interface Wave { x: number; z: number; r: number; h: number; t: number }

export interface BendingInput {
  shape: boolean;
  dig: boolean;
}

export class Bending {
  form = 0;
  pattern = 0;
  size = 1.1;
  /** the aim this frame: the point on the sand, and whether it's in reach */
  aim: V3 | null = null;
  aimState: 'sand' | 'far' | 'none' = 'none';
  readonly held: BendingInput = { shape: false, dig: false };
  /** from the panel's touch buttons */
  readonly touch: BendingInput = { shape: false, dig: false };
  heldFor = 0;
  readonly waves: Wave[] = [];
  /** the player's input is the game's (false while a menu, the chat or the Meta View has it) */
  enabled = true;
  /** each operation done to the sand, to share with the room (share.ts) */
  onOp: ((op: number[]) => void) | null = null;
  /** something to hear: (kind, x, z, strength) */
  onSound: ((kind: 'rise' | 'dig' | 'wave' | 'draw' | 'crumble', x: number, z: number, k: number) => void) | null = null;
  private keys = new Set<string>();
  private mouse = { shape: false, dig: false };
  private anchor: { x: number; z: number; y: number; dx: number; dz: number; len: number } | null = null;
  private stroke: { ax: number; az: number; bx: number; bz: number; y: number; t: number }[] = [];
  private last: [number, number] | null = null;
  private along = 0;
  private time = 0;
  private wasShaping = false;
  private readonly ray = new THREE.Vector3();
  private readonly eye = new THREE.Vector3();
  private readonly detach: () => void;

  constructor(private bend: BendField, private sand: Sand | null, private canvas: HTMLElement) {
    const typing = (e: Event) => !!(e.target as HTMLElement | null)?.closest?.('input, textarea, select, [contenteditable="true"]');
    const onDown = (e: KeyboardEvent) => {
      if (!this.enabled || typing(e) || e.ctrlKey || e.metaKey || e.altKey) return;
      const c = e.code;
      if (c.startsWith('Digit')) {
        const d = Number(c.slice(5));
        if (d >= 1 && d <= 6) { this.setForm(d - 1); return; }
        if (d >= 7 || d === 0) { this.form = 5; this.pattern = d === 0 ? 3 : d - 7; return; }
      }
      if (c === 'KeyZ' || c === 'KeyX') { this.keys.add(c); return; }
      if (c === 'BracketLeft') this.setSize(this.size / 1.25);
      else if (c === 'BracketRight') this.setSize(this.size * 1.25);
      else if (c === 'KeyL' && !e.repeat) this.crumble();
    };
    const onUp = (e: KeyboardEvent) => { this.keys.delete(e.code); };
    const locked = () => document.pointerLockElement === canvas;
    const onPointerDown = (e: PointerEvent) => {
      if (!this.enabled || !locked() || e.pointerType === 'touch') return;
      if (e.button === 0) this.mouse.shape = true;
      if (e.button === 2) this.mouse.dig = true;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (e.button === 0) this.mouse.shape = false;
      if (e.button === 2) this.mouse.dig = false;
    };
    const onWheel = (e: WheelEvent) => { if (this.enabled) this.setSize(this.size * Math.exp(-e.deltaY * 0.0012)); };
    const onMenu = (e: Event) => e.preventDefault();
    const onBlur = () => { this.keys.clear(); this.mouse.shape = this.mouse.dig = false; };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', onBlur);
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: true });
    canvas.addEventListener('contextmenu', onMenu);
    this.detach = () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', onBlur);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('contextmenu', onMenu);
    };
  }

  get formId(): FormId { return FORM_IDS[this.form]; }
  get locked() { return document.pointerLockElement === this.canvas; }

  setForm(i: number) {
    this.form = Math.max(0, Math.min(FORM_IDS.length - 1, i));
    // (Wave is a press, not a hold: it goes the moment it's picked by key)
  }
  setSize(r: number) { this.size = Math.min(SIZE_RANGE[1], Math.max(SIZE_RANGE[0], r)); }

  /** every packed form within 60 m of the player let go */
  private feet: V3 = [0, 0, 0];
  crumble() {
    this.bend.release(this.feet[0], this.feet[2], 60);
    this.onOp?.([6, this.feet[0], this.feet[2], 60]);
    this.onSound?.('crumble', this.feet[0], this.feet[2], 1);
  }

  dispose() { this.detach(); }

  private groundAt(x: number, z: number) { return duneHeight(x, z) + this.bend.heightAt(x, z); }

  /** the view's middle met on the sand: marched out from the eye, then halved in on the crossing */
  private hit(camera: THREE.Camera): V3 | null {
    camera.getWorldPosition(this.eye);
    camera.getWorldDirection(this.ray);
    const o = this.eye, d = this.ray;
    let t0 = 0;
    let step = 0.25;
    for (let t = 0.25; t < REACH * 1.6; t += step, step *= 1.06) {
      const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t;
      if (y < this.groundAt(x, z)) {
        let a = t0, b = t;
        for (let k = 0; k < 14; k++) { const m = (a + b) / 2; if (o.y + d.y * m < this.groundAt(o.x + d.x * m, o.z + d.z * m)) b = m; else a = m; }
        const x2 = o.x + d.x * b, z2 = o.z + d.z * b;
        return [x2, this.groundAt(x2, z2), z2];
      }
      t0 = t;
    }
    return null;
  }

  /** every frame while the room is active */
  update(dt: number, camera: THREE.Camera, feet: V3) {
    this.time += dt;
    this.feet = feet;
    // (a menu has the input: let go of everything held)
    if (!this.enabled) { this.keys.clear(); this.mouse.shape = this.mouse.dig = false; this.touch.shape = this.touch.dig = false; }
    this.held.shape = this.keys.has('KeyZ') || this.mouse.shape || this.touch.shape;
    this.held.dig = this.keys.has('KeyX') || this.mouse.dig || this.touch.dig;
    const p = this.hit(camera);
    const inReach = !!p && Math.hypot(p[0] - feet[0], p[2] - feet[2]) < REACH;
    this.aim = p;
    this.aimState = !p ? 'none' : inReach ? 'sand' : 'far';
    const form = this.formId;
    // (a wave goes out round you: it needs no aim)
    const shaping = this.held.shape && (inReach || form === 'wave');
    if (shaping) this.heldFor += dt; else if (!this.held.dig) this.heldFor = 0;
    if (shaping && !this.wasShaping) this.begin(p ?? feet, feet);
    if (!shaping && this.wasShaping) this.end();
    this.wasShaping = shaping;
    if (shaping && p) this.shape(dt, p, feet);
    if (this.held.dig && inReach && p) {
      this.heldFor += dt;
      if (form === 'draw') {
        this.bend.smooth(p[0], p[2], this.size * 1.2, Math.min(1, dt * 3));
        this.sand?.soothe(p[0], p[2], this.size * 2.4);
        this.onOp?.([5, p[0], p[2], this.size * 1.2, Math.min(1, dt * 3)]);
        this.onOp?.([9, p[0], p[2], this.size * 2.4]);
      } else {
        this.bend.dig(p[0], p[2], this.size, 1.6, dt);
        this.onOp?.([4, p[0], p[2], this.size, 1.6, dt]);
      }
      this.onSound?.('dig', p[0], p[2], dt);
    }
    this.stepWaves(dt);
  }

  private begin(p: V3, feet: V3) {
    const dx = p[0] - feet[0], dz = p[2] - feet[2], len = Math.hypot(dx, dz);
    this.anchor = { x: p[0], z: p[2], y: p[1], dx: len > 1e-3 ? dx / len : 0, dz: len > 1e-3 ? dz / len : 1, len: Math.min(18, Math.max(2, len)) };
    this.stroke = [];
    this.last = null;
    this.along = 0;
    if (this.formId === 'stairs') this.anchor = { ...this.anchor, x: feet[0], z: feet[2], y: feet[1] };
    if (this.formId === 'wave') {
      this.waves.push({ x: feet[0], z: feet[2], r: 1, h: 0.55 + 0.25 * Math.min(1, this.size / 2), t: 0 });
      this.onOp?.([8, feet[0], feet[2], 0.55 + 0.25 * Math.min(1, this.size / 2)]);
      if (this.waves.length > 4) this.waves.shift();
      this.onSound?.('wave', feet[0], feet[2], 1);
    }
  }

  private end() {
    this.anchor = null;
    this.stroke = [];
    this.last = null;
  }

  private shape(dt: number, p: V3, feet: V3) {
    const A = this.anchor!;
    const t = this.heldFor;
    switch (this.formId) {
      case 'pillar': {
        const top = Math.min(14, 0.3 + t * 3.2);
        this.bend.pillar(A.x, A.z, this.size, A.y, top);
        this.onOp?.([0, A.x, A.z, this.size, A.y, top]);
        this.onSound?.('rise', A.x, A.z, dt * (top < 14 ? 1 : 0.2));
        break;
      }
      case 'wall': {
        // (each piece of the sweep rises over half a second to its height)
        if (!this.last) this.last = [p[0], p[2]];
        const d = Math.hypot(p[0] - this.last[0], p[2] - this.last[1]);
        if (d > 0.35 && d < 12) {
          this.stroke.push({ ax: this.last[0], az: this.last[1], bx: p[0], bz: p[2], y: Math.min(this.groundAt(this.last[0], this.last[1]), p[1]), t: this.time });
          // (to the room at its full height: theirs rises at once)
          this.onOp?.([1, this.last[0], this.last[1], p[0], p[2], Math.max(0.5, this.size * 0.7), Math.min(this.groundAt(this.last[0], this.last[1]), p[1]), Math.min(4.5, 1.6 + this.size * 0.9)]);
          this.last = [p[0], p[2]];
          if (this.stroke.length > 160) this.stroke.shift();
        } else if (d >= 12) this.last = [p[0], p[2]];
        const H = Math.min(4.5, 1.6 + this.size * 0.9);
        let rising = 0;
        for (const s of this.stroke) {
          const age = this.time - s.t;
          if (age > 1.2) continue;
          this.bend.wall(s.ax, s.az, s.bx, s.bz, Math.max(0.5, this.size * 0.7), s.y, Math.min(H, age * 7 + 0.2));
          rising++;
        }
        if (rising) this.onSound?.('rise', p[0], p[2], dt);
        break;
      }
      case 'stairs': {
        const rise = Math.min(A.len * 0.7, 0.3 + t * 2.6, 9);
        this.bend.stairs(A.x, A.z, A.x + A.dx * A.len, A.z + A.dz * A.len, Math.max(1.2, this.size * 1.2), A.y - 0.05, rise);
        this.onOp?.([2, A.x, A.z, A.x + A.dx * A.len, A.z + A.dz * A.len, Math.max(1.2, this.size * 1.2), A.y - 0.05, rise]);
        this.onSound?.('rise', A.x + A.dx * A.len * 0.5, A.z + A.dz * A.len * 0.5, dt);
        break;
      }
      case 'dune':
        this.bend.mound(p[0], p[2], this.size * 1.6, 1.5, dt);
        this.onOp?.([3, p[0], p[2], this.size * 1.6, 1.5, dt]);
        this.onSound?.('rise', p[0], p[2], dt * 0.6);
        break;
      case 'wave':
        break;
      case 'draw':
        this.draw(p);
        break;
    }
    void feet;
  }

  /** Draw: a groove where you aim as it moves, in the pattern (after Earth's cast/sandbend.ts jet) */
  private draw(p: V3) {
    const S = this.sand;
    if (!S) return;
    if (!this.last) { this.last = [p[0], p[2]]; this.along = 0; return; }
    const [lx, lz] = this.last, dx = p[0] - lx, dz = p[2] - lz, d = Math.hypot(dx, dz);
    const w = Math.max(0.05, this.size * 0.12), seg = Math.max(0.04, w * 0.6);
    if (d < seg) return;
    if (d > 8) { this.last = [p[0], p[2]]; return; }
    const ux = dx / d, uz = dz / d, nx = -uz, nz = ux;
    const depth = 0.015 + w * 0.05;
    const put = (k: MarkKind, ax: number, az: number, bx: number, bz: number, ww: number, dp: number, n = 0) => {
      S.mark(k, ax, az, bx, bz, ww, dp, 'drawn', n);
      this.onOp?.([7, k, ax, az, bx, bz, ww, dp, n]);
    };
    if (this.pattern === 0) put(MARK.groove, lx, lz, p[0], p[2], w, depth);
    else if (this.pattern === 1) put(MARK.rake, lx, lz, p[0], p[2], w * 4, depth * 0.8, 5);
    else if (this.pattern === 2) {
      const Am = w * 2.5, L = w * 12, s0 = this.along, s1 = this.along + d;
      const o0 = Am * Math.sin((s0 / L) * Math.PI * 2), o1 = Am * Math.sin((s1 / L) * Math.PI * 2);
      put(MARK.groove, lx + nx * o0, lz + nz * o0, p[0] + nx * o1, p[2] + nz * o1, w, depth);
    } else {
      const gap = w * 3;
      const k0 = Math.floor(this.along / gap), k1 = Math.floor((this.along + d) / gap);
      for (let k = k0 + 1; k <= k1; k++) {
        const t = k * gap - this.along;
        put(MARK.ring, lx + ux * t, lz + uz * t, lx + ux * t, lz + uz * t, w * 2.5, depth, Math.max(0.03, w * 0.3));
      }
    }
    this.along += d;
    this.last = [p[0], p[2]];
    this.onSound?.('draw', p[0], p[2], d);
  }

  /** the waves rolling out: wider, lower, leaving rings in the sand as they go */
  private stepWaves(dt: number) {
    for (const w of this.waves) {
      const r0 = w.r;
      w.t += dt;
      w.r += dt * (11 - w.t * 2.5);
      w.h *= Math.exp(-dt * 0.9);
      // (a ring pressed every 1.6 m it travels)
      if (this.sand && Math.floor(w.r / 1.6) > Math.floor(r0 / 1.6)) {
        this.sand.mark(MARK.ring, w.x, w.z, w.x, w.z, w.r * 2, 0.028 * Math.min(1, w.h * 2), 'drawn', 0.28);
      }
    }
    for (let i = this.waves.length - 1; i >= 0; i--) if (this.waves[i].r > 34 || this.waves[i].h < 0.03) this.waves.splice(i, 1);
  }
}

/**
 * Footprints from how the player moves: a sole set down every stride while walking or running on the ground, the
 * feet either side of the path, deeper with speed; a landing marks both feet, deeper with the fall.
 */
export class Footsteps {
  private last: V3 | null = null;
  private dist = 0;
  private side = 1;
  private vy = 0;
  private air = false;
  /** each foot set down (the audio's crunch): its speed, and a landing's impact */
  onStep: ((speed: number, impact: number) => void) | null = null;

  constructor(private sand: Sand) {}

  update(dt: number, feet: V3, grounded: boolean, flying: boolean) {
    const was = this.last;
    this.last = [...feet];
    if (!was || dt <= 0) return;
    const dx = feet[0] - was[0], dz = feet[2] - was[2];
    const d = Math.hypot(dx, dz);
    const speed = d / dt;
    const vy = (feet[1] - was[1]) / dt;
    if (d > 6) { this.dist = 0; return; } // (a teleport)
    if (flying) { this.air = true; return; }
    // (the fall's speed as it comes down, not the hardest dive of a whole flight)
    if (!grounded) { this.air = true; this.vy = Math.min(vy, this.vy * Math.exp(-dt * 3)); return; }
    const ux = d > 1e-4 ? dx / d : 0, uz = d > 1e-4 ? dz / d : 1;
    if (this.air) {
      // (a landing: both feet, the harder the fall the deeper)
      const impact = Math.max(0, -this.vy);
      for (const s of [-1, 1]) this.sand.step([feet[0] - uz * 0.1 * s, feet[1], feet[2] + ux * 0.1 * s], ux, uz, speed, impact);
      this.onStep?.(speed, impact);
      this.air = false;
      this.vy = 0;
      this.dist = 0;
      return;
    }
    if (speed < 0.3) return;
    this.dist += d;
    const stride = Math.min(1.5, 0.6 + 0.1 * speed);
    if (this.dist < stride) return;
    this.dist -= stride;
    this.side = -this.side;
    const off = 0.09 * this.side;
    this.sand.step([feet[0] - uz * off, feet[1], feet[2] + ux * off], ux, uz, speed);
    this.onStep?.(speed, 0);
  }
}
