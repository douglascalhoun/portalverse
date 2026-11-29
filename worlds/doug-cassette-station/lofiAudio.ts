/**
 * Active-only Lonely Midnight Tokyo Lo-Fi & Rain Soundscape:
 * - Soft pink-filtered midnight rain ambience (muffled smoothly when underground!)
 * - Mellow drifting Lo-Fi Fender Rhodes minor-9th chords in Portalverse's shared G# minor / B major key
 * - Soft Tokyo subway arrival chime, distant streetcar bell, retro CRT bleep & Block 32 glitch warp
 * Zero external audio files; cleanly disposes on room deactivation.
 */
export interface LofiAudioController {
  unlock: () => void;
  setMix: (rain01: number, underground: boolean) => void;
  playSubwayChime: () => void;
  playTrolleyBell: () => void;
  playArcadeBleep: (freq: number) => void;
  playWarp: () => void;
  toggleMute: () => boolean;
  isMuted: () => boolean;
  dispose: () => void;
}

// Gentle G#m9 -> Emaj7 -> C#m9 -> D#m7 lo-fi jazz-hop voicings (Hz)
const LOFI_CHORDS: ReadonlyArray<ReadonlyArray<number>> = [
  [207.65, 246.94, 311.13, 369.99, 466.16], // G#m9
  [164.81, 246.94, 311.13, 392.0, 415.3],   // Emaj9
  [138.59, 207.65, 246.94, 311.13, 329.63], // C#m9
  [155.56, 233.08, 277.18, 369.99],         // D#m7
];

export function createLofiAudio(): LofiAudioController {
  let ctx: AudioContext | null = null;
  let masterGain: GainNode | null = null;
  let rainGain: GainNode | null = null;
  let rainFilter: BiquadFilterNode | null = null;
  let rainStarted = false;
  let chordTimer: ReturnType<typeof setInterval> | null = null;
  let chordIdx = 0;
  let muted = false;
  let disposed = false;
  let desiredRain = 0.75;
  let isUnderground = false;

  const ensureCtx = (): AudioContext | null => {
    if (disposed || typeof window === 'undefined') return null;
    if (!ctx) {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      try {
        ctx = new Ctor();
        masterGain = ctx.createGain();
        masterGain.gain.value = muted ? 0 : 0.85;
        masterGain.connect(ctx.destination);
      } catch {
        return null;
      }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (ctx.state === 'running' && !rainStarted && masterGain) {
      rainStarted = true;
      try {
        // 3-second seamless pink rain loop
        const len = ctx.sampleRate * 3;
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.996 * b0 + w * 0.03;
          b1 = 0.984 * b1 + w * 0.032;
          b2 = 0.945 * b2 + w * 0.048;
          // Subtle warm vinyl dust crackle
          const crackle = Math.random() > 0.9994 ? (Math.random() - 0.5) * 0.16 : 0;
          data[i] = (b0 + b1 + b2) * 0.36 + crackle;
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        rainFilter = ctx.createBiquadFilter();
        rainFilter.type = 'lowpass';
        rainFilter.frequency.value = isUnderground ? 320 : 1250;
        rainGain = ctx.createGain();
        rainGain.gain.value = desiredRain * (isUnderground ? 0.014 : 0.032);
        src.connect(rainFilter);
        rainFilter.connect(rainGain);
        rainGain.connect(masterGain);
        src.start();

        // Warm slow lo-fi chord pad every 5.6 seconds
        const playPadChord = () => {
          if (disposed || !ctx || !masterGain || ctx.state !== 'running' || muted) return;
          const chord = LOFI_CHORDS[chordIdx++ % LOFI_CHORDS.length];
          const now = ctx.currentTime;
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.value = isUnderground ? 520 : 880;
          const cg = ctx.createGain();
          cg.gain.setValueAtTime(0.0001, now);
          cg.gain.linearRampToValueAtTime(0.018, now + 0.9);
          cg.gain.exponentialRampToValueAtTime(0.0002, now + 5.2);
          lp.connect(cg);
          cg.connect(masterGain);
          for (const freq of chord) {
            const osc = ctx.createOscillator();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now);
            osc.connect(lp);
            osc.start(now);
            osc.stop(now + 5.3);
          }
        };
        playPadChord();
        chordTimer = setInterval(playPadChord, 5600);
      } catch {
        // Ignore audio policy errors
      }
    }
    return ctx;
  };

  const playTone = (freq: number, dur: number, vol = 0.04, type: OscillatorType = 'sine', delay = 0) => {
    const c = ensureCtx();
    if (!c || !masterGain || c.state !== 'running' || muted) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  };

  return {
    unlock() {
      ensureCtx();
    },
    setMix(rain01: number, underground: boolean) {
      desiredRain = rain01;
      isUnderground = underground;
      if (ctx && rainGain && rainFilter) {
        const now = ctx.currentTime;
        rainGain.gain.setTargetAtTime(Math.max(0.002, rain01 * (underground ? 0.012 : 0.032)), now, 0.25);
        rainFilter.frequency.setTargetAtTime(underground ? 310 : 1250, now, 0.25);
      }
    },
    playSubwayChime() {
      // Classic gentle Tokyo Metro 3-note arrival melody (E5 -> B4 -> G#5)
      playTone(659.25, 0.42, 0.032, 'sine', 0);
      playTone(493.88, 0.42, 0.028, 'sine', 0.22);
      playTone(830.61, 0.65, 0.03, 'sine', 0.44);
    },
    playTrolleyBell() {
      playTone(880, 0.35, 0.025, 'triangle', 0);
      playTone(1318.5, 0.4, 0.02, 'triangle', 0.14);
    },
    playArcadeBleep(freq: number) {
      playTone(freq, 0.07, 0.035, 'square', 0);
    },
    playWarp() {
      const c = ensureCtx();
      if (!c || !masterGain || c.state !== 'running' || muted) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.45);
      g.gain.setValueAtTime(0.04, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.5);
    },
    toggleMute() {
      muted = !muted;
      if (ctx && masterGain) {
        masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, ctx.currentTime, 0.08);
      }
      return muted;
    },
    isMuted: () => muted,
    dispose() {
      disposed = true;
      if (chordTimer) clearInterval(chordTimer);
      chordTimer = null;
      if (ctx) {
        ctx.close().catch(() => {});
        ctx = null;
      }
      masterGain = null;
      rainGain = null;
      rainFilter = null;
    },
  };
}
