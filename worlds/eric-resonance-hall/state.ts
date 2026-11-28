/**
 * What the Resonance Hall's parts share each frame: the air (the dial), what's shown, the score's second, the waves in
 * flight, where the listener's ears are. index.ts owns it; the sound (audio.ts), the panel (hud.ts) and the picture
 * (renderer.ts) read it. No weft, no DOM: it loads with the room.
 */
import type { Air } from './physics';
import type { V3 } from './layout';

/** one struck note's wavefront in flight (or a crackle from the fire) */
export interface WaveEvent {
  /** when it left its source (the room's clock, s) */
  t0: number;
  freq: number;
  /** 0..1 */
  amp: number;
  /** when the note was let go (the room's clock, s): its crests fade after */
  release: number;
  src: V3;
  /** 0 low .. 1 high (its colour) */
  hue: number;
}

export interface HallState {
  air: Air;
  /** how big the fire is (0.15 embers .. 1.4 a blaze): it follows the dial, as the room's heat would */
  fire: number;
  /** every path's length multiplied (the sound as if the hall were this much bigger) */
  distance: 1 | 4 | 16;
  reflections: boolean;
  paths: boolean;
  /** how much slower than sound the waves are drawn (1: true speed) */
  slow: number;
  waves: WaveEvent[];
  /** the score's second (looped) */
  score: number;
  /** the listener's ears (room space), null in a preview */
  listener: V3 | null;
  /** the room's clock (s) */
  time: number;
}

export const T_MIN = -20;
export const T_MAX = 50;

export const fireFor = (celsius: number) => 0.15 + 1.25 * Math.pow(Math.min(1, Math.max(0, (celsius - T_MIN) / (T_MAX - T_MIN))), 1.3);

export function createState(): HallState {
  return {
    air: { temperature: 20, humidity: 45 },
    fire: fireFor(20),
    distance: 1,
    reflections: true,
    paths: false,
    slow: 70,
    waves: [],
    score: 0,
    listener: null,
    time: 0,
  };
}

/** the waves the picture keeps at most */
export const MAX_WAVES = 32;
