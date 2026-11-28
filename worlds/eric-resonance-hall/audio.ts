/**
 * The Resonance Hall's sound, as the air carries it (Web Audio, active only):
 *
 *   the piano     the nocturne's notes (synthesised in audio.worker.ts), scheduled ahead on the audio clock; the
 *                 strings' pitch follows the temperature (physics.ts stringCents), the dampers follow the pedal
 *   seven paths   the direct sound and the six first-order reflections (the image-source method: a wall's echo comes
 *                 from the piano's mirror image behind it). Each path is its own delay (its length over the speed of
 *                 sound at the dial's temperature: moving changes it, which is the Doppler shift, heard), its own air
 *                 absorption (ISO 9613-1 over its length, as two treble shelves), the wall's absorption, and its own
 *                 HRTF panner placed where that sound comes from, so your two ears get each arrival's own direction:
 *                 its interaural time and level difference and the pinnae's colouring
 *   the tail      a convolution reverb built from the hall's Sabine-Eyring reverberation time per octave band, with
 *                 the air's own absorption in it: rebuilt when the air changes and crossfaded in
 *   the pipes     three open glass pipes holding B and F♯ under the piece: f = c/2L, so they go sharp in the heat and
 *                 flat in the cold, and beat against the piano (whose strings barely move)
 *   the fire      its rumble and crackle, at the hearth, bigger as it burns hotter
 */
import { BANDS, absorptionDbPerM, impedanceGainDb, midiHz, pipeHz, rt60, speedOfSound, stringCents, type Air } from './physics';
import { FIRE, HALL_ACOUSTICS, PIANO_SOURCE, PIPES, PIPE_FOOT, PLANES, PLANE_ABSORB, mirror, pipeLength, type V3 } from './layout';
import { SCORE, SCORE_NOTES } from './score';
import type { HallState } from './state';

const LOOKAHEAD = 0.3;
const MAX_DELAY = 8;
const dist = (a: Readonly<V3>, b: Readonly<V3>) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** what the panel shows of each path */
export interface PathInfo { id: string; length: number; delayMs: number; levelDb: number; trebleDb: number }

/** one path from a source to the listener: delay, air, wall, the panner at its apparent source */
class Path {
  readonly input: GainNode;
  private readonly delay: DelayNode;
  private readonly shelfA: BiquadFilterNode;
  private readonly shelfB: BiquadFilterNode;
  private readonly wall: BiquadFilterNode;
  private readonly gain: GainNode;
  readonly panner: PannerNode;
  info: PathInfo;

  constructor(ac: AudioContext, out: AudioNode, readonly id: string, private readonly absorb: number) {
    this.input = ac.createGain();
    this.delay = ac.createDelay(MAX_DELAY);
    this.shelfA = ac.createBiquadFilter();
    this.shelfA.type = 'highshelf';
    this.shelfA.frequency.value = 2000;
    this.shelfB = ac.createBiquadFilter();
    this.shelfB.type = 'highshelf';
    this.shelfB.frequency.value = 7000;
    this.wall = ac.createBiquadFilter();
    this.wall.type = 'highshelf';
    this.wall.frequency.value = 3000;
    this.wall.gain.value = absorb > 0 ? -2.5 - 8 * absorb : 0;
    this.gain = ac.createGain();
    this.gain.gain.value = absorb > 0 ? Math.sqrt(1 - absorb) : 1;
    this.panner = new PannerNode(ac, {
      panningModel: 'HRTF', distanceModel: 'inverse', refDistance: 1, rolloffFactor: 1, maxDistance: 100000,
    });
    this.input.connect(this.delay).connect(this.shelfA).connect(this.shelfB).connect(this.wall).connect(this.gain).connect(this.panner).connect(out);
    this.info = { id, length: 0, delayMs: 0, levelDb: 0, trebleDb: 0 };
  }

  /** the path's apparent source `from` (an image source for a reflection), heard at `ear`, every length × `scale` */
  update(ac: AudioContext, from: Readonly<V3>, ear: Readonly<V3>, scale: number, air: Air, c: number, tau: number): void {
    const t = ac.currentTime;
    const d = Math.max(0.3, dist(from, ear));
    const ds = d * scale;
    const delay = Math.min(MAX_DELAY - 0.01, ds / c);
    this.delay.delayTime.setTargetAtTime(delay, t, tau);
    // (scaled paths keep their direction: the apparent source pushed out along it)
    const k = scale;
    const p: V3 = [ear[0] + (from[0] - ear[0]) * k, ear[1] + (from[1] - ear[1]) * k, ear[2] + (from[2] - ear[2]) * k];
    this.panner.positionX.setTargetAtTime(p[0], t, 0.03);
    this.panner.positionY.setTargetAtTime(p[1], t, 0.03);
    this.panner.positionZ.setTargetAtTime(p[2], t, 0.03);
    // the air's absorption over the path: two shelves fitted to its ISO 9613-1 curve
    const a3 = absorptionDbPerM(3000, air) * ds, a10 = absorptionDbPerM(10000, air) * ds;
    this.shelfA.gain.setTargetAtTime(-Math.min(40, a3), t, 0.15);
    this.shelfB.gain.setTargetAtTime(-Math.min(40, Math.max(0, a10 - a3)), t, 0.15);
    // (a bigger hall is louder made up a little, so its timbre can be heard: −20 log k is the true loss)
    this.gain.gain.setTargetAtTime((this.absorb > 0 ? Math.sqrt(1 - this.absorb) : 1) * Math.pow(scale, 0.8), t, 0.1);
    this.info = {
      id: this.id, length: ds, delayMs: delay * 1000,
      levelDb: 20 * Math.log10(((this.absorb > 0 ? Math.sqrt(1 - this.absorb) : 1)) / Math.max(1, ds)),
      trebleDb: -absorptionDbPerM(8000, air) * ds,
    };
  }

  disconnect(): void {
    this.input.disconnect();
    this.panner.disconnect();
  }
}

/** an open flue pipe's spectrum: all harmonics, falling away, a little breath */
function pipeWave(ac: AudioContext): PeriodicWave {
  const n = 12;
  const re = new Float32Array(n), im = new Float32Array(n);
  for (let k = 1; k < n; k++) im[k] = (k === 1 ? 1 : 0.55 / Math.pow(k, 1.25)) * (k % 2 === 0 ? 0.8 : 1);
  return ac.createPeriodicWave(re, im);
}

function noiseBuffer(ac: AudioContext, seconds: number, brown = false): AudioBuffer {
  const b = ac.createBuffer(1, Math.floor(seconds * ac.sampleRate), ac.sampleRate);
  const d = b.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) {
    const w = Math.random() * 2 - 1;
    if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
  }
  return b;
}

export class HallAudio {
  readonly ac: AudioContext;
  private readonly out: GainNode;
  private readonly pianoBus: GainNode;
  private readonly paths: Path[] = [];
  private readonly reverbIn: GainNode;
  private readonly convolvers: [ConvolverNode, ConvolverNode];
  private readonly wet: [GainNode, GainNode];
  private live = 0;
  private reverbFor = '';
  private reverbId = 0;
  private reverbDue = 0;
  private readonly worker: Worker;
  private readonly samples = new Map<number, AudioBuffer>();
  /** the audio clock's second at which the score's second 0 played (shifted by a whole piece at each loop) */
  private start = -1;
  /** the score's second scheduled up to (a running total across loops) */
  private scheduledTo = 0;
  private readonly pipePaths: Path[] = [];
  private readonly pipeOsc: OscillatorNode[] = [];
  private readonly pipeGain: GainNode[] = [];
  private readonly pipeBand: BiquadFilterNode[] = [];
  private readonly firePath: Path;
  private readonly fireRumble: GainNode;
  private readonly crackle: AudioBuffer;
  private nextCrackle = 0;
  /** what the panel shows */
  pathsInfo: PathInfo[] = [];
  rt60: number[] = [];
  /** crackles heard this frame (index.ts draws their wavefronts) */
  crackles: number[] = [];
  private disposed = false;

  constructor() {
    const ac = (this.ac = new AudioContext({ latencyHint: 'interactive' }));
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 3;
    comp.attack.value = 0.01;
    comp.release.value = 0.25;
    this.out = ac.createGain();
    this.out.gain.value = 0;
    this.out.connect(comp).connect(ac.destination);
    const spatial = ac.createGain();
    spatial.gain.value = 1;
    spatial.connect(this.out);
    this.pianoBus = ac.createGain();
    this.pianoBus.gain.value = 0.9;
    // the seven paths
    this.paths.push(new Path(ac, spatial, 'direct', 0));
    PLANES.forEach((pl, i) => this.paths.push(new Path(ac, spatial, pl.id, PLANE_ABSORB[i])));
    for (const p of this.paths) this.pianoBus.connect(p.input);
    // the tail: two convolvers to crossfade between when the air changes
    this.reverbIn = ac.createGain();
    this.reverbIn.gain.value = 0.42;
    const pre = ac.createDelay(1);
    pre.delayTime.value = 0.02;
    this.reverbIn.connect(pre);
    this.convolvers = [ac.createConvolver(), ac.createConvolver()];
    this.wet = [ac.createGain(), ac.createGain()];
    for (let i = 0; i < 2; i++) {
      this.convolvers[i].normalize = false;
      this.wet[i].gain.value = 0;
      pre.connect(this.convolvers[i]).connect(this.wet[i]).connect(this.out);
    }
    this.pianoBus.connect(this.reverbIn);
    // the pipes
    const wave = pipeWave(ac);
    PIPES.forEach((p, i) => {
      const path = new Path(ac, spatial, `pipe ${i}`, 0);
      const osc = ac.createOscillator();
      osc.setPeriodicWave(wave);
      osc.frequency.value = midiHz(p.note);
      const g = ac.createGain();
      g.gain.value = 0;
      osc.connect(g).connect(path.input);
      g.connect(this.reverbIn);
      // the breath: noise through a narrow band at the pipe's pitch
      const breath = ac.createBufferSource();
      breath.buffer = noiseBuffer(ac, 2);
      breath.loop = true;
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 18;
      bp.frequency.value = midiHz(p.note) * 2;
      const bg = ac.createGain();
      bg.gain.value = 0.25;
      breath.connect(bp).connect(bg).connect(g);
      osc.start();
      breath.start();
      this.pipeOsc.push(osc);
      this.pipeGain.push(g);
      this.pipePaths.push(path);
      this.pipeBand.push(bp);
    });
    // the fire
    this.firePath = new Path(ac, spatial, 'fire', 0);
    const rumble = ac.createBufferSource();
    rumble.buffer = noiseBuffer(ac, 4, true);
    rumble.loop = true;
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 380;
    this.fireRumble = ac.createGain();
    this.fireRumble.gain.value = 0;
    rumble.connect(lp).connect(this.fireRumble).connect(this.firePath.input);
    this.fireRumble.connect(this.reverbIn);
    rumble.start();
    this.crackle = (() => {
      const b = ac.createBuffer(1, Math.floor(0.05 * ac.sampleRate), ac.sampleRate);
      const d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (0.004 * ac.sampleRate));
      return b;
    })();

    // the piano's notes, made in the worker
    this.worker = new Worker(new URL('./audio.worker.ts', import.meta.url), { type: 'module' });
    this.worker.onmessage = (e: MessageEvent<{ kind: string; note?: number; pcm?: Float32Array; id?: number; l?: Float32Array; r?: Float32Array }>) => {
      if (this.disposed) return;
      const m = e.data;
      if (m.kind === 'note' && m.pcm && m.note !== undefined) {
        const b = ac.createBuffer(1, m.pcm.length, ac.sampleRate);
        b.copyToChannel(m.pcm as Float32Array<ArrayBuffer>, 0);
        this.samples.set(m.note, b);
      } else if (m.kind === 'reverb' && m.l && m.r && m.id === this.reverbId) {
        const b = ac.createBuffer(2, m.l.length, ac.sampleRate);
        b.copyToChannel(m.l as Float32Array<ArrayBuffer>, 0);
        b.copyToChannel(m.r as Float32Array<ArrayBuffer>, 1);
        const next = 1 - this.live;
        this.convolvers[next].buffer = b;
        const t = ac.currentTime;
        this.wet[next].gain.setTargetAtTime(1, t, 0.3);
        this.wet[this.live].gain.setTargetAtTime(0, t, 0.3);
        this.live = next;
      }
    };
    this.worker.postMessage({ kind: 'piano', notes: SCORE_NOTES, rate: ac.sampleRate });
  }

  /** the score's second heard now at the speakers (the clock the pianist is posed by) */
  scoreNow(): number {
    if (this.start < 0) return 0;
    const ts = this.ac.getOutputTimestamp?.();
    let now = this.ac.currentTime;
    if (ts && ts.contextTime !== undefined && ts.performanceTime !== undefined && ts.contextTime > 0) {
      now = ts.contextTime + (performance.now() - ts.performanceTime) / 1000;
    }
    const s = now - this.start;
    const D = SCORE.duration;
    return ((s % D) + D) % D;
  }

  get running(): boolean { return this.ac.state === 'running'; }

  resume(): void {
    if (this.ac.state !== 'running') void this.ac.resume().catch(() => {});
    const t = this.ac.currentTime;
    this.out.gain.cancelScheduledValues(t);
    this.out.gain.setTargetAtTime(0.85, t, 0.6);
    if (this.start < 0) {
      this.start = t + 0.4;
      this.scheduledTo = 0;
    }
  }

  /** faded out and suspended (the player left the room) */
  pause(): void {
    const t = this.ac.currentTime;
    this.out.gain.cancelScheduledValues(t);
    this.out.gain.setTargetAtTime(0, t, 0.25);
    setTimeout(() => { if (!this.disposed) void this.ac.suspend().catch(() => {}); }, 900);
  }

  /** each frame: the listener, every path, the notes due, the pipes and the fire, the tail when the air changed */
  update(S: HallState, ear: Readonly<V3>, forward: Readonly<V3>, up: Readonly<V3>): void {
    const ac = this.ac;
    if (ac.state !== 'running' || this.start < 0) return;
    const t = ac.currentTime;
    const air = S.air;
    const c = speedOfSound(air);
    const L = ac.listener;
    if (L.positionX) {
      L.positionX.setTargetAtTime(ear[0], t, 0.02);
      L.positionY.setTargetAtTime(ear[1], t, 0.02);
      L.positionZ.setTargetAtTime(ear[2], t, 0.02);
      L.forwardX.setTargetAtTime(forward[0], t, 0.02);
      L.forwardY.setTargetAtTime(forward[1], t, 0.02);
      L.forwardZ.setTargetAtTime(forward[2], t, 0.02);
      L.upX.setTargetAtTime(up[0], t, 0.02);
      L.upY.setTargetAtTime(up[1], t, 0.02);
      L.upZ.setTargetAtTime(up[2], t, 0.02);
    } else {
      L.setPosition(ear[0], ear[1], ear[2]);
      L.setOrientation(forward[0], forward[1], forward[2], up[0], up[1], up[2]);
    }
    // the seven paths of the piano: the direct one and each wall's image source
    const scale = S.distance;
    this.paths[0].update(ac, PIANO_SOURCE, ear, scale, air, c, 0.06);
    PLANES.forEach((pl, i) => {
      const p = this.paths[i + 1];
      p.update(ac, mirror(PIANO_SOURCE, pl), ear, scale, air, c, 0.06);
      p.input.gain.setTargetAtTime(S.reflections ? 1 : 0, t, 0.1);
    });
    this.pathsInfo = this.paths.map(p => p.info);
    // (a warmer, thinner air makes a little less pressure for the same sound power)
    this.pianoBus.gain.setTargetAtTime(0.9 * Math.pow(10, impedanceGainDb(air, { ...air, temperature: 20 }) / 20), t, 0.2);

    // the notes due in the next moment
    this.schedule(stringCents(air.temperature));

    // the pipes: their pitch from the air, a slow swell with the phrase
    const phrase = 0.55 + 0.45 * Math.sin((this.scoreNow() / SCORE.duration) * Math.PI * 8);
    PIPES.forEach((p, i) => {
      const hz = pipeHz(midiHz(p.note), air);
      this.pipeOsc[i].frequency.setTargetAtTime(hz, t, 0.12);
      this.pipeBand[i].frequency.setTargetAtTime(hz * 2, t, 0.12);
      this.pipeGain[i].gain.setTargetAtTime([0.045, 0.032, 0.024][i] * phrase, t, 0.4);
      this.pipePaths[i].update(ac, [p.x, PIPE_FOOT + 0.24 + pipeLength(midiHz(p.note)) * 0.5, p.z], ear, scale, air, c, 0.06);
    });

    // the fire: a rumble as big as it is, crackles at random
    this.firePath.update(ac, FIRE, ear, scale, air, c, 0.06);
    this.fireRumble.gain.setTargetAtTime(0.05 * S.fire * S.fire, t, 0.3);
    this.crackles.length = 0;
    if (this.nextCrackle < t) this.nextCrackle = t + Math.random() * 0.3;
    while (this.nextCrackle < t + LOOKAHEAD) {
      const at = this.nextCrackle;
      const src = new AudioBufferSourceNode(ac, { buffer: this.crackle, playbackRate: 0.6 + Math.random() * 1.2 });
      const bp = new BiquadFilterNode(ac, { type: 'bandpass', frequency: 900 + Math.random() * 4200, Q: 1.2 });
      const g = new GainNode(ac, { gain: (0.08 + Math.random() * 0.25) * S.fire });
      src.connect(bp).connect(g).connect(this.firePath.input);
      g.connect(this.reverbIn);
      src.start(at);
      src.onended = () => g.disconnect();
      this.crackles.push(at - t);
      this.nextCrackle += -Math.log(1 - Math.random()) / Math.max(0.3, 7 * Math.pow(S.fire, 1.6));
    }

    // the tail, rebuilt when the air has changed and settled
    const key = `${air.temperature.toFixed(0)}:${air.humidity.toFixed(0)}`;
    if (key !== this.reverbFor) {
      this.reverbFor = key;
      this.reverbDue = t + 0.35;
    }
    if (this.reverbDue > 0 && t > this.reverbDue) {
      this.reverbDue = 0;
      this.rt60 = rt60(HALL_ACOUSTICS, air);
      this.worker.postMessage({ kind: 'reverb', id: ++this.reverbId, rt60: this.rt60, bands: [...BANDS], rate: ac.sampleRate });
    }
  }

  private schedule(cents: number): void {
    const ac = this.ac;
    const D = SCORE.duration;
    const elapsed = ac.currentTime - this.start;
    const until = elapsed + LOOKAHEAD;
    const rate = Math.pow(2, cents / 1200);
    // (looped: the running total walks every pass of the piece)
    while (this.scheduledTo < until) {
      const pass = Math.floor(this.scheduledTo / D);
      const from = this.scheduledTo - pass * D;
      const to = Math.min(D, until - pass * D);
      for (const n of SCORE.notes) {
        if (n.t0 < from || n.t0 >= to) continue;
        const when = this.start + pass * D + n.t0;
        if (when < ac.currentTime - 0.02) continue;
        this.playNote(n.note, n.vel, when, this.start + pass * D + this.releaseOf(n.t1), rate);
      }
      this.scheduledTo = pass * D + to;
      if (to >= D) this.scheduledTo = (pass + 1) * D;
    }
  }

  /** when a note's dampers fall: at its release, or when the pedal next lifts if it's down then */
  private releaseOf(t1: number): number {
    let down = false;
    let lift = t1;
    for (const p of SCORE.pedal) {
      if (p.t <= t1) { down = p.down; continue; }
      if (down && !p.down) { lift = p.t; break; }
      if (!down) break;
    }
    return down ? lift : t1;
  }

  private playNote(note: number, vel: number, when: number, off: number, rate: number): void {
    const b = this.samples.get(note);
    if (!b) return;
    const ac = this.ac;
    const src = new AudioBufferSourceNode(ac, { buffer: b, playbackRate: rate });
    // the hammer's speed: louder and brighter
    const tone = new BiquadFilterNode(ac, { type: 'lowpass', frequency: 900 + 11000 * vel * vel, Q: 0.5 });
    const g = new GainNode(ac, { gain: 0 });
    g.gain.setValueAtTime(Math.pow(vel, 1.5) * 0.9, when);
    // the dampers: a quick fall, slower in the bass
    const damp = note < 45 ? 0.16 : note < 70 ? 0.08 : 0.05;
    g.gain.setTargetAtTime(0, Math.max(when + 0.02, off), damp);
    src.connect(tone).connect(g).connect(this.pianoBus);
    src.start(when);
    src.stop(Math.min(when + b.duration, Math.max(when + 0.05, off) + damp * 8));
    src.onended = () => g.disconnect();
  }

  dispose(): void {
    this.disposed = true;
    this.worker.terminate();
    for (const p of this.paths) p.disconnect();
    void this.ac.close().catch(() => {});
  }
}

/** for the panel: the ITD's sign and size for a source at `src` heard at `ear` facing `forward` */
export function azimuthOf(src: Readonly<V3>, ear: Readonly<V3>, forward: Readonly<V3>): number {
  const dx = src[0] - ear[0], dz = src[2] - ear[2];
  const f = Math.atan2(forward[0], forward[2]);
  const a = Math.atan2(dx, dz);
  let d = a - f;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  // (positive: to the left — the right-handed y-up frame, looking down its forward)
  return d;
}

export const clampAir = (a: Air): Air => ({ ...a, temperature: Math.min(50, Math.max(-20, a.temperature)), humidity: Math.min(95, Math.max(5, a.humidity)) });
