/**
 * What you bend, shared with everyone else in the room (Portalverse's room events: ctx.sendRoomEvent / onRoomEvent).
 * Every brush stroke is an operation — a few numbers, rounded to the centimetre — batched a few times a second and
 * replayed into each player's own bend field and sand marks, so a pillar you raise rises for them too (their sand
 * settles on their own machine: the same operations, the same physics, near enough the same shape). The server keeps a
 * room's recent events and replays them to whoever arrives: a form older than its packing's life comes back crumbled.
 *
 *   op  0 pillar [x, z, r, ground, top]          5 smooth [x, z, r, k]
 *       1 wall   [ax, az, bx, bz, w, ground, top] 6 crumble [x, z, r]
 *       2 stairs [ax, az, bx, bz, w, ground, rise] 7 mark [kind, ax, az, bx, bz, w, depth, n]
 *       3 dune   [x, z, r, rate, dt]               8 wave [x, z, h]
 *       4 dig    [x, z, r, rate, dt]               9 soothe [x, z, w]
 */
import type { BendField } from '@ericrius1/loom/sand/bend';
import type { SandMarks } from '@ericrius1/loom/sand/marks';
import type { MarkKind } from '@ericrius1/loom/sand/store';

export type Op = number[];
const ARITY = [5, 7, 7, 5, 5, 4, 3, 8, 3, 3];
/** a shaped form's packing life, as the bend field's (s): past it, a replayed form arrives crumbled */
const FORM_LIFE = 150;
const MAX_JSON = 3800;

/** the operations bent here, to the room a few times a second */
export class ShapeShare {
  private pending: Op[] = [];
  private t = 0;
  constructor(private send: (data: unknown) => boolean) {}

  /** an operation done here; a pillar's or stairs' growth replaces its own last one not yet sent */
  push(op: Op) {
    const code = op[0];
    if (code === 0 || code === 2) {
      const i = this.pending.findIndex((o) => o[0] === code && o[1] === op[1] && o[2] === op[2]);
      if (i >= 0) { this.pending[i] = op; return; }
    }
    this.pending.push(op);
  }

  /** every frame: send what's gathered, every 0.15 s, in pieces under the room event's limit */
  update(dt: number) {
    this.t += dt;
    if (this.t < 0.15 || !this.pending.length) return;
    this.t = 0;
    const ops = this.pending.map((o) => o.map((v, i) => (i === 0 ? v : Math.round(v * 100) / 100)));
    this.pending = [];
    let batch: Op[] = [];
    for (const o of ops) {
      batch.push(o);
      if (JSON.stringify(batch).length > MAX_JSON) { batch.pop(); this.send({ v: 1, ops: batch }); batch = [o]; }
    }
    if (batch.length) this.send({ v: 1, ops: batch });
  }
}

/** the room's applied event ids (a room mounted twice hears each twice) */
const applied = new Set<number>();

/** someone else's operations into this player's sand; `age` (s) how long ago they were done; waves to `waves` */
export function applyShared(data: unknown, id: number, age: number, bend: BendField, sand: SandMarks | null, waves: { x: number; z: number; r: number; h: number; t: number }[]) {
  if (applied.has(id)) return;
  applied.add(id);
  if (applied.size > 4000) applied.delete(applied.values().next().value as number);
  const ops = (data as { v?: number; ops?: unknown })?.ops;
  if ((data as { v?: number })?.v !== 1 || !Array.isArray(ops)) return;
  for (const raw of ops.slice(0, 400)) {
    if (!Array.isArray(raw) || !raw.every((v) => typeof v === 'number' && Number.isFinite(v))) continue;
    const [code, ...a] = raw as number[];
    if (!(code in ARITY) || a.length !== ARITY[code] || a.some((v) => Math.abs(v) > 5000)) continue;
    const clampR = (r: number, max: number) => Math.min(max, Math.max(0.05, r));
    switch (code) {
      case 0: bend.pillar(a[0], a[1], clampR(a[2], 5), a[3], Math.min(14, a[4])); break;
      case 1: if (Math.hypot(a[2] - a[0], a[3] - a[1]) < 14) bend.wall(a[0], a[1], a[2], a[3], clampR(a[4], 4), a[5], Math.min(5, a[6])); break;
      case 2: if (Math.hypot(a[2] - a[0], a[3] - a[1]) < 20) bend.stairs(a[0], a[1], a[2], a[3], clampR(a[4], 5), a[5], Math.min(9, a[6])); break;
      case 3: bend.mound(a[0], a[1], clampR(a[2], 7), Math.min(2, a[3]), Math.min(0.1, a[4])); break;
      case 4: bend.dig(a[0], a[1], clampR(a[2], 5), Math.min(2, a[3]), Math.min(0.1, a[4])); break;
      case 5: bend.smooth(a[0], a[1], clampR(a[2], 6), Math.min(1, a[3])); break;
      case 6: bend.release(a[0], a[1], clampR(a[2], 60)); break;
      case 7: sand?.mark(Math.round(a[0]) as MarkKind, a[1], a[2], a[3], a[4], clampR(a[5], 4), Math.min(0.2, a[6]), 'drawn', Math.min(30, a[7])); break;
      case 8: if (age < 4 && waves.length < 4) waves.push({ x: a[0], z: a[1], r: 1, h: Math.min(1, a[2]), t: 0 }); break;
      case 9: sand?.soothe(a[0], a[1], clampR(a[2], 10)); break;
    }
    // (a form raised long enough ago has crumbled where it was made: so it does here)
    if (age > FORM_LIFE && code <= 2) bend.release(code === 0 ? a[0] : (a[0] + a[2]) / 2, code === 0 ? a[1] : (a[1] + a[3]) / 2, 12);
  }
}
