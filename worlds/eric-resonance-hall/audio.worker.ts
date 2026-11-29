/// <reference lib="webworker" />
/**
 * The hall's sound, made off the main thread:
 *
 *   piano    each note the nocturne plays, synthesised from a string's physics: partials stretched by the string's
 *            stiffness (fₙ = n f₀ √(1 + B n²), the inharmonicity that makes a piano a piano), shaped by where the hammer
 *            strikes (a node at 1/7.6 of the string thins the partials near multiples of 7.6), two or three unison
 *            strings a fraction of a cent apart (their slow beating and the two-stage "prompt, then aftersound"
 *            decay), the treble partials dying first, and a felt hammer's knock
 *   reverb   the hall's late reverberation from its reverberation time in each octave band (physics.ts rt60, the air's
 *            absorption in it): decorrelated noise for each ear, filtered into the bands, each decaying at its own rate
 */

interface PianoAsk { kind: 'piano'; notes: number[]; rate: number }
interface ReverbAsk { kind: 'reverb'; id: number; rt60: number[]; bands: number[]; rate: number }
type Ask = PianoAsk | ReverbAsk;

const ctx = self as unknown as DedicatedWorkerGlobalScope;

/** a small, fast chance (the same notes every session) */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function synthNote(note: number, rate: number): Float32Array {
  const f0 = 440 * Math.pow(2, (note - 69) / 12);
  const dur = Math.min(6.5, Math.max(2.4, 6.8 - (note - 30) * 0.075));
  const N = Math.floor(dur * rate);
  const out = new Float32Array(N);
  const rnd = rng(note * 7919);
  // stiffness: a bass string (wound, long) is nearly harmonic, the treble's short stiff wire much less so
  const B = Math.min(0.02, Math.max(6e-5, 3.6e-4 * Math.pow(2, ((note - 60) / 12) * 1.15)));
  const strings = note < 32 ? 1 : note < 45 ? 2 : 3;
  const detune = [0, 0.42, -0.36];
  const T60 = Math.min(16, Math.max(1.4, 14 * Math.pow(2, -(note - 30) / 15)));
  const top = Math.min(rate * 0.45, 13000);
  const strike = 7.6;
  for (let k = 1; k <= 56; k++) {
    const fk = k * f0 * Math.sqrt(1 + B * k * k);
    if (fk > top) break;
    const amp = Math.pow(k, -0.9) * (0.12 + Math.abs(Math.sin((Math.PI * k) / strike))) * Math.exp(-fk / (5200 + f0 * 2.5));
    if (amp < 1e-4) continue;
    const t60k = T60 / (1 + Math.pow(fk / 1700, 1.25) + k * 0.015);
    for (let s = 0; s < strings; s++) {
      const f = fk * Math.pow(2, (detune[s] * (1 + 0.05 * k)) / 1200);
      const w = (2 * Math.PI * f) / rate;
      const cw = Math.cos(w), sw = Math.sin(w);
      const ph = rnd() * Math.PI * 2;
      let re = Math.cos(ph), im = Math.sin(ph);
      // the prompt sound (the strings in phase, coupled hard to the soundboard) and the slower aftersound
      const dPrompt = Math.exp(-6.91 / (t60k * 0.55 * rate));
      const dAfter = Math.exp(-6.91 / (t60k * 2.2 * rate));
      let ePrompt = (amp * 0.72) / strings, eAfter = (amp * 0.28) / strings;
      for (let i = 0; i < N; i++) {
        out[i] += im * (ePrompt + eAfter);
        const r2 = re * cw - im * sw;
        im = re * sw + im * cw;
        re = r2;
        ePrompt *= dPrompt;
        eAfter *= dAfter;
        if (ePrompt + eAfter < 2e-6) break;
      }
    }
  }
  // the hammer: a felt knock (filtered noise) and the soundboard's thump, louder in the treble's bright strike
  const knock = Math.floor(0.03 * rate);
  let lp = 0, hp = 0, prev = 0;
  for (let i = 0; i < knock && i < N; i++) {
    const n = rnd() * 2 - 1;
    lp += (n - lp) * 0.35;
    hp = 0.92 * (hp + lp - prev);
    prev = lp;
    const env = Math.exp(-i / (0.0045 * rate));
    out[i] += hp * env * 0.05 * (0.6 + (note - 21) / 120);
    out[i] += Math.sin((2 * Math.PI * 92 * i) / rate) * Math.exp(-i / (0.012 * rate)) * 0.03;
  }
  // a cosine onset (no click), the tail faded to nothing, the level set by the note
  const onset = Math.floor(0.0015 * rate);
  for (let i = 0; i < onset; i++) out[i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / onset);
  const tail = Math.floor(0.25 * rate);
  for (let i = 0; i < tail; i++) out[N - 1 - i] *= i / tail;
  let peak = 0;
  for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(out[i]));
  const level = (0.55 * (1 + Math.max(0, 60 - note) / 60)) / Math.max(peak, 1e-6);
  for (let i = 0; i < N; i++) out[i] *= level;
  return out;
}

/** an RBJ band-pass biquad's coefficients (constant 0 dB peak gain) */
function bandpass(f: number, q: number, rate: number) {
  const w = (2 * Math.PI * f) / rate;
  const alpha = Math.sin(w) / (2 * q);
  const a0 = 1 + alpha;
  return { b0: alpha / a0, b1: 0, b2: -alpha / a0, a1: (-2 * Math.cos(w)) / a0, a2: (1 - alpha) / a0 };
}

function reverbIR(rt60: number[], bands: number[], rate: number): [Float32Array, Float32Array] {
  const len = Math.floor(Math.min(5, Math.max(...rt60) * 1.15 + 0.1) * rate);
  const chans: [Float32Array, Float32Array] = [new Float32Array(len), new Float32Array(len)];
  for (let c = 0; c < 2; c++) {
    const rnd = rng(1234 + c * 999);
    const outc = chans[c];
    bands.forEach((f, b) => {
      if (f >= rate * 0.45) return;
      const { b0, b2, a1, a2 } = bandpass(f, 1.2, rate);
      const decay = Math.exp(-6.91 / (Math.max(0.05, rt60[b]) * rate));
      let x1 = 0, x2 = 0, y1 = 0, y2 = 0, env = 1;
      for (let i = 0; i < len; i++) {
        const x = rnd() * 2 - 1;
        const y = b0 * x + b2 * x2 - a1 * y1 - a2 * y2;
        x2 = x1; x1 = x; y2 = y1; y1 = y;
        outc[i] += y * env;
        env *= decay;
      }
    });
    // (the first 25 ms belong to the early reflections drawn as their own paths: the tail grows in after them)
    const fade = Math.floor(0.045 * rate);
    for (let i = 0; i < fade; i++) outc[i] *= Math.pow(i / fade, 2);
  }
  let energy = 0;
  for (const ch of chans) for (let i = 0; i < len; i++) energy += ch[i] * ch[i];
  const g = 1 / Math.sqrt(Math.max(energy / 2, 1e-9));
  for (const ch of chans) for (let i = 0; i < len; i++) ch[i] *= g * 0.5;
  return chans;
}

ctx.onmessage = (event: MessageEvent<Ask>) => {
  const m = event.data;
  if (m.kind === 'piano') {
    // the middle of the keyboard first: those notes are struck soonest and most
    const order = [...m.notes].sort((a, b) => Math.abs(a - 64) - Math.abs(b - 64));
    for (const note of order) {
      const pcm = synthNote(note, m.rate);
      ctx.postMessage({ kind: 'note', note, pcm }, [pcm.buffer]);
    }
    ctx.postMessage({ kind: 'notes-done' });
  } else if (m.kind === 'reverb') {
    const [l, r] = reverbIR(m.rt60, m.bands, m.rate);
    ctx.postMessage({ kind: 'reverb', id: m.id, l, r }, [l.buffer, r.buffer]);
  }
};
