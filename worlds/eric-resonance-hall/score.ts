/**
 * "Nocturne for a Warm Room": what the pianist plays, written for this room in B major at the soundtrack's 88 BPM (so
 * it sits in the shared key: COLLAB.md, Your room's music). Thirty-two bars and a bar's rest, looped: the theme, then
 * the theme again an octave higher over a lighter left hand. The left hand rolls broken chords in eighths, the right
 * sings the tune over it, the sustain pedal changes with each chord. As a @ericrius1/cast Score: MIDI notes, seconds.
 */
import type { Score, ScoreNote } from '@ericrius1/cast/piano';

export const BPM = 88;
export const BEAT = 60 / BPM;
export const BAR = BEAT * 4;

/** each bar's chord: its root low in the left hand, and whether its third is minor */
const CHORDS: { root: number; minor?: boolean; seventh?: boolean }[] = [
  { root: 35 },                 // B
  { root: 44, minor: true },    // G♯m
  { root: 40 },                 // E
  { root: 42 },                 // F♯
  { root: 39 },                 // B/D♯
  { root: 40 },                 // E
  { root: 37, minor: true, seventh: true }, // C♯m7
  { root: 42 },                 // F♯
  { root: 35 },                 // B
  { root: 39, minor: true },    // D♯m
  { root: 40 },                 // E
  { root: 42, seventh: false }, // B/F♯ (F♯ in the bass)
  { root: 44, minor: true },    // G♯m
  { root: 40 },                 // E
  { root: 42, seventh: true },  // F♯7
  { root: 35 },                 // B
];

/** the left hand's bass for chords whose bass isn't their root (bar index → the chord's own tones over it) */
const OVER: Record<number, number[]> = {
  4: [47, 51, 54],   // B over D♯
  11: [47, 51, 54],  // B over F♯
};

/** the tune: [note, beat, beats] per bar */
const TUNE: [number, number, number][][] = [
  [[78, 0, 1.5], [75, 1.5, 0.5], [71, 2, 1], [73, 3, 1]],
  [[75, 0, 1.5], [71, 1.5, 0.5], [68, 2, 2]],
  [[68, 0, 1], [71, 1, 1], [76, 2, 1.5], [75, 3.5, 0.5]],
  [[73, 0, 1.5], [70, 1.5, 0.5], [78, 2, 2]],
  [[78, 0, 1], [75, 1, 1], [83, 2, 1.5], [82, 3.5, 0.5]],
  [[80, 0, 1.5], [76, 1.5, 0.5], [71, 2, 1], [76, 3, 1]],
  [[76, 0, 1], [75, 1, 0.5], [73, 1.5, 0.5], [68, 2, 2]],
  [[73, 0, 1], [71, 1, 1], [70, 2, 2]],
  [[75, 0, 1.5], [78, 1.5, 0.5], [83, 2, 2]],
  [[82, 0, 1], [78, 1, 1], [75, 2, 1.5], [73, 3.5, 0.5]],
  [[71, 0, 1], [68, 1, 1], [76, 2, 1.5], [78, 3.5, 0.5]],
  [[75, 0, 2], [78, 2, 1], [71, 3, 1]],
  [[71, 0, 1.5], [75, 1.5, 0.5], [80, 2, 2]],
  [[80, 0, 1], [78, 1, 0.5], [76, 1.5, 0.5], [71, 2, 1], [68, 3, 1]],
  [[70, 0, 1], [73, 1, 1], [76, 2, 1], [73, 3, 1]],
  [[71, 0, 4]],
];
/** a chord tone under the tune's first note of some bars (a third or a sixth below), for warmth */
const UNDER: Record<number, number> = { 0: 71, 2: 64, 4: 71, 5: 71, 8: 71, 9: 75, 11: 71, 12: 68, 15: 66 };

function leftHand(bar: number, t0: number, light: boolean, out: ScoreNote[]) {
  const c = CHORDS[bar];
  const r = c.root;
  const third = c.minor ? 15 : 16;
  const tones = OVER[bar]
    ? [r, OVER[bar][0], OVER[bar][1], OVER[bar][2], OVER[bar][0] + 12, OVER[bar][2], OVER[bar][1], OVER[bar][0]]
    : [r, r + 7, r + 12, r + third, r + 19, r + third, r + 12, r + 7];
  const seq = c.seventh ? [...tones.slice(0, 4), r + 22, ...tones.slice(5)] : tones;
  const last = bar === CHORDS.length - 1;
  for (let i = 0; i < 8; i++) {
    if (light && i % 2 === 1) continue;
    if (last && i > 3) break;
    const n = seq[i];
    const start = t0 + i * (BEAT / 2);
    // (the bass held through the bar under the pedal; the others let go a little before the next)
    const dur = i === 0 ? BAR * 0.96 : last && i === 3 ? BAR * 0.6 : BEAT * 0.48;
    const vel = i === 0 ? 0.58 : 0.36 + 0.06 * Math.sin(i * 1.7) + (i === 4 ? 0.06 : 0);
    out.push({ note: n, t0: start, t1: start + dur, vel: light ? vel * 0.85 : vel, voice: 'lh' });
  }
}

function rightHand(bar: number, t0: number, up: number, out: ScoreNote[]) {
  for (const [n, beat, beats] of TUNE[bar]) {
    const start = t0 + beat * BEAT;
    // (a little rubato: the long notes leaned on, the pickups lighter)
    const vel = beats >= 2 ? 0.7 : beats >= 1 ? 0.64 : 0.52;
    out.push({ note: n + up, t0: start, t1: start + beats * BEAT * 0.94, vel, voice: 'rh' });
    if (beat === 0 && UNDER[bar] !== undefined && UNDER[bar] + up < n + up) {
      out.push({ note: UNDER[bar] + up, t0: start, t1: start + Math.min(2, beats) * BEAT * 0.9, vel: 0.44, voice: 'rh' });
    }
  }
}

function build(): Score {
  const notes: ScoreNote[] = [];
  const pedal: { t: number; down: boolean }[] = [];
  const lead = BEAT; // a beat of quiet first: her hands come to the keys
  for (let pass = 0; pass < 2; pass++) {
    for (let bar = 0; bar < 16; bar++) {
      const t0 = lead + (pass * 16 + bar) * BAR;
      leftHand(bar, t0, pass === 1 && bar < 8, notes);
      rightHand(bar, t0, pass === 1 && bar < 12 ? 12 : 0, notes);
      // (the pedal let up just before the bar and caught just after its bass: a legato change)
      pedal.push({ t: t0 + 0.06, down: true }, { t: t0 + BAR - 0.05, down: false });
    }
  }
  notes.sort((a, b) => a.t0 - b.t0 || a.note - b.note);
  return { notes, pedal, duration: lead + 33 * BAR };
}

export const SCORE: Score = build();

/** every distinct note the piece plays (the piano's voice renders these) */
export const SCORE_NOTES: number[] = [...new Set(SCORE.notes.map(n => n.note))].sort((a, b) => a - b);

/** which keys are down at second `s` of the score (by MIDI note, 0..1 ramped over the key's travel) */
export function keysAt(s: number, out: Float32Array): void {
  out.fill(0);
  for (const n of SCORE.notes) {
    if (n.t0 > s + 0.05) break;
    if (s < n.t0 - 0.03 || s > n.t1 + 0.06) continue;
    const down = s < n.t0 ? (s - (n.t0 - 0.03)) / 0.03 : s > n.t1 ? 1 - (s - n.t1) / 0.06 : 1;
    out[n.note] = Math.max(out[n.note], Math.min(1, Math.max(0, down)));
  }
}

/** whether the sustain pedal is down at second `s` */
export function pedalAt(s: number): boolean {
  let down = false;
  for (const p of SCORE.pedal) {
    if (p.t > s) break;
    down = p.down;
  }
  return down;
}
