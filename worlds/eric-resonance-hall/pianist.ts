/**
 * The pianist: a @ericrius1/cast body at the grand piano, played by cast's Pianist on the score's clock. The Pianist
 * plans the whole nocturne once (which hand, which finger, each stroke's fall onto its key on the note's second, the
 * hands moving ahead of the notes) and poses her hands from the clock's second alone; HeroRig solves the rest of her
 * (the seat, the spine's lean, the arms to the palms, the fingers to their keys with real hands' posture as a prior,
 * the right foot on the sustain pedal, the breath, the eyes on the music). Each frame its dual quaternions go up to the
 * GPU and shaders/pianist.wgsl skins her.
 *
 * The body is Eric's cast's June (Earth's townsperson; MakeHuman CC0 hands), restyled for the evening.
 */
import { Ref, type Kit, type RenderPass, type StorageBuffer, type UniformBuffer } from '@ericrius1/weft';
import { HeroRig, type Groove, type BendPose } from '@ericrius1/cast/rig';
import { parseHero, VBYTES, type HeroAsset } from '@ericrius1/cast/asset';
import { Pianist, pianoPlayable, type Playable } from '@ericrius1/cast/piano';
import type { V3 } from '@ericrius1/cast/math';
import pianistShader from './shaders/pianist.wgsl';
import bodyUrl from './assets/pianist.dnc?url';
import { BENCH, PIANO, KEYS_LEFT, WHITE_W } from './layout';
import { BEAT, SCORE, keysAt, pedalAt } from './score';

const LAYOUT: GPUVertexBufferLayout = {
  arrayStride: VBYTES,
  attributes: [
    { shaderLocation: 0, offset: 0, format: 'uint16x4' },
    { shaderLocation: 1, offset: 8, format: 'snorm8x4' },
    { shaderLocation: 2, offset: 12, format: 'snorm8x4' },
    { shaderLocation: 3, offset: 16, format: 'uint8x4' },
    { shaderLocation: 4, offset: 20, format: 'unorm8x4' },
  ],
};
const MAX_GPU_BONES = 160;
const STILL: BendPose = { mode: 'idle', target: [0, 0, 0], intensity: 0, t: 0 };

/** her evening clothes over the body's own slots (linear rgb, silk): an emerald velvet dress, cream, gold, dark hair */
const RESTYLE: Record<number, [number, number, number, number]> = {
  1: [0.62, 0.56, 0.46, 0.25],
  2: [0.02, 0.09, 0.06, 0.6],
  3: [0.09, 0.045, 0.028, 0.3],
  4: [0.03, 0.06, 0.05, 0.55],
  7: [0.32, 0.06, 0.03, 0.2],
  12: [0.75, 0.55, 0.2, 0.4],
  13: [0.6, 0.08, 0.04, 0.3],
  14: [0.12, 0.08, 0.05, 0.1],
};

/** a white key's index from A0, or the white key a black one sits after */
function whiteIndex(n: number): number {
  const below = [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6];
  return Math.floor(n / 12) * 7 + below[n % 12] - 12;
}
const isBlack = (n: number) => [1, 3, 6, 8, 10].includes(n % 12);

/** where on its key a fingertip presses a note (world), as keys.wgsl draws them */
export function keyTouch(n: number): V3 | null {
  if (n < 21 || n > 108) return null;
  const j = whiteIndex(n);
  if (isBlack(n)) return [PIANO.x + KEYS_LEFT + j * WHITE_W, PIANO.keyTop + 0.0125, PIANO.z - 0.115];
  return [PIANO.x + KEYS_LEFT + (j + 0.5) * WHITE_W, PIANO.keyTop, PIANO.z - 0.045];
}

export class PianistBody {
  readonly asset: HeroAsset;
  readonly rig: HeroRig;
  readonly pianist = new Pianist();
  readonly playable: Playable;
  /** each key's press by MIDI note, and as the keys' shader reads them (from A0) */
  readonly keyState = new Float32Array(88);
  private readonly down = new Float32Array(128);
  private readonly pedal = { sustain: false };
  private readonly dq: StorageBuffer;
  private readonly u: UniformBuffer<never>;
  private readonly vb: GPUBuffer;
  private readonly ib: StorageBuffer;
  private readonly count: number;
  private time = 0;
  /** the score's second she's posed at */
  song = 0;

  private constructor(private readonly kit: Kit, asset: HeroAsset) {
    this.asset = asset;
    this.rig = new HeroRig(asset);
    const up: V3 = [0, 1, 0];
    this.playable = pianoPlayable({
      axes: { along: [1, 0, 0], toward: [0, 0, 1], up },
      facing: [0, 0, -1],
      seat: [BENCH.x, BENCH.top, BENCH.z],
      keyboard: [PIANO.x, PIANO.keyTop, PIANO.z - 0.07],
      pedalTop: [PIANO.x + 0.07, 0.085, PIANO.z - 0.2],
      look: [PIANO.x, PIANO.rimTop + 0.2, PIANO.z - 0.34],
      touch: keyTouch,
    }, { state: this.keyState, pedalState: this.pedal });
    const hand = asset.header.hand;
    if (hand) this.pianist.forHand(hand.len);
    this.pianist.sit(this.playable, this.playable.seat.pelvis, this.playable.seat.yaw);
    // (seated from the first frame: she's playing when you arrive)
    this.pianist.w = 1;
    this.pianist.state = 'seated';
    this.pianist.playScore(SCORE, { clock: () => this.song });

    // ---- the GPU side: her vertex stream, indices, the bones' dual quaternions, the palette
    this.count = asset.idx.length;
    this.vb = kit.device.createBuffer({ label: 'hall.pianist.vb', size: asset.verts.byteLength, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST });
    kit.device.queue.writeBuffer(this.vb, 0, asset.verts);
    this.ib = kit.storage({ label: 'hall.pianist.ib', size: asset.idx.byteLength, usage: ['index', 'copy-dst'] });
    this.ib.write(asset.idx);
    this.dq = kit.storage({ label: 'hall.pianist.dq', size: MAX_GPU_BONES * 8 * 4, usage: ['storage', 'copy-dst'] });
    this.u = kit.uniforms(pianistShader.structs.PianistU, 'hall.pianist.u') as UniformBuffer<never>;
    const h = asset.header;
    const pal: [number, number, number, number][] = [];
    for (let i = 0; i < 16; i++) {
      const p = h.pal?.[i] ?? [0.5, 0.5, 0.5, 0];
      pal.push(RESTYLE[i] ?? [p[0], p[1], p[2], p[3] ?? 0]);
    }
    this.u.set({ pal, qmin: [h.qmin[0], h.qmin[1], h.qmin[2], 0], qmax: [h.qmax[0], h.qmax[1], h.qmax[2], 0] } as never);
  }

  static async load(kit: Kit): Promise<PianistBody | null> {
    try {
      const [bytes] = await Promise.all([
        fetch(bodyUrl).then(r => {
          if (!r.ok) throw new Error(`pianist: ${r.status}`);
          return r.arrayBuffer();
        }),
        (async () => { HeroRig.bodyKit ??= await import('@ericrius1/cast/body/solve'); })(),
      ]);
      const asset = await parseHero(bytes, 'pianist', MAX_GPU_BONES);
      return new PianistBody(kit, asset);
    } catch (error) {
      console.warn('[resonance-hall] the pianist did not load', error);
      return null;
    }
  }

  /** her draws in a pass: the lit body, or (shadow) depth only */
  draw(pass: RenderPass, G: unknown, shadowMap: unknown, shadow = false): void {
    const common = {
      vertexBuffers: [{ layout: LAYOUT, buffer: new Ref(() => this.vb) }],
      indices: { buffer: this.ib, format: 'uint32' as GPUIndexFormat },
      count: this.count,
      cull: 'none' as const,
    };
    if (shadow) {
      pass.draw(pianistShader, { ...common, label: 'hall.pianist.shadow', vertex: 'vsShadow', fragment: null, bind: { G, DQ: this.dq, HU: this.u } as never });
    } else {
      pass.draw(pianistShader, { ...common, label: 'hall.pianist', bind: { G, shadowMap, DQ: this.dq, HU: this.u } as never, phase: 'opaque' });
    }
  }

  /** pose her at the score's second `s` (looped) and send her bones up */
  update(dt: number, s: number, look: V3 | null): void {
    this.time += dt;
    this.song = s;
    // (the keys as her fingers find them: a frame ahead of what's heard, a finger already on its way down)
    keysAt(s + dt, this.down);
    for (let n = 21; n <= 108; n++) this.keyState[n - 21] = this.down[n];
    this.pedal.sustain = pedalAt(s);
    const P = this.pianist;
    const seat = P.update(dt, s);
    const beat = s / BEAT;
    // a pianist's body with the music: a slow rock forward into the phrase, a nod on the downbeats, the breath
    const phrase = Math.sin((Math.PI * beat) / 8);
    const groove: Groove = { bounce: 0, sway: 0, twist: 0.03 * Math.sin((Math.PI * beat) / 4), rock: 0.05 * phrase, roll: 0.02 * Math.sin((Math.PI * beat) / 2), nod: 0.12 * Math.max(0, Math.cos(Math.PI * beat * 0.5)) ** 6, tilt: 0.04 * phrase };
    if (seat) {
      if (look) seat.look = look;
      seat.lean = 0.22 + 0.05 * phrase;
    }
    const R = this.rig;
    R.breath = { v: 0.5 + 0.5 * Math.sin(this.time * 1.3), k: 0.6 };
    R.pedal = this.pedal.sustain ? 1 : 0;
    const body = P.body();
    const pos = body?.pos ?? this.playable.stand, yaw = body?.yaw ?? this.playable.seat.yaw;
    R.update({
      dt, time: this.time, pos, yaw, vel: [0, 0, 0], speed: 0, running: false, onGround: true, wade: 0, landImpact: 0,
      pose: STILL, look: seat?.look ?? look, wind: [0, 0, 0], ground: () => 0, seat, groove,
    });
    const tips = [0, 1].map(h => ['thumb3', 'index3', 'middle3', 'ring3', 'pinky3'].map(f => R.jointTail(f + (h === 0 ? 'L' : 'R'))));
    P.feedback(tips, dt);
    this.dq.write(R.dq.subarray(0, Math.min(R.nBones, MAX_GPU_BONES) * 8));
  }

  /** how long the piece is (s) */
  static get duration(): number {
    return SCORE.duration;
  }

  dispose(): void {
    this.vb.destroy();
    this.kit.release(this.ib, this.dq);
  }
}
