/**
 * The air's acoustics, from first principles: everything the Resonance Hall's dial changes. Pure functions (no DOM,
 * no GPU), shared by the sound (audio.ts), the panel (hud.ts), the picture (renderer.ts) and the tests.
 *
 *   speed of sound      c = √(γRT/M) for moist air: γ and M of the dry-air / water-vapour mixture
 *   density, impedance  ρ = pM/(RT), Z = ρc: the same sound power is a little less pressure in warm, thin air
 *   air absorption      ISO 9613-1: classical (viscosity, heat conduction) + the O₂ and N₂ molecules' vibrational
 *                       relaxation, whose relaxation frequencies are set by the water vapour in the air
 *   reverberation       Sabine-Eyring with the air's absorption 4mV: a big hall's treble tail is the air's to keep
 *   refraction          a linear sound-speed gradient: wavefronts stay spheres whose centres drift to the fast side
 *   pipes and strings   an open pipe sings f = c/2L (it follows the air); a steel string on an iron frame follows
 *                       its tension, which the frame's and the string's expansion set (it goes a little flat in heat)
 *   your two ears       Woodworth's spherical-head interaural time difference, (a/c)(θ + sin θ)
 */

/** universal gas constant (J/(mol·K)) */
export const R_GAS = 8.314462618;
/** molar masses (kg/mol): dry air, water */
export const M_DRY = 0.0289647;
export const M_WATER = 0.01801528;
/** reference pressure (Pa), ISO 9613-1's reference temperature (K), the triple point of water (K) */
export const P_REF = 101325;
export const T_REF = 293.15;
export const T_TRIPLE = 273.16;
/** where the hall's pipes and piano were tuned (°C) */
export const TUNED_AT = 20;

export const kelvin = (celsius: number) => celsius + 273.15;

export interface Air {
  /** °C */
  temperature: number;
  /** relative humidity, % (0..100) */
  humidity: number;
  /** Pa */
  pressure?: number;
}

/** water vapour's molar fraction (0..1) at this temperature and relative humidity (ISO 9613-1 annex B) */
export function vapourFraction(air: Air): number {
  const T = kelvin(air.temperature);
  const pa = (air.pressure ?? P_REF) / P_REF;
  const C = -6.8346 * Math.pow(T_TRIPLE / T, 1.261) + 4.6151;
  const psat = Math.pow(10, C);
  return Math.min(0.2, Math.max(0, (air.humidity / 100) * psat / pa));
}

/** the mixture's molar mass (kg/mol) and its ratio of specific heats γ (dry air diatomic, 5/2 R; vapour ~3 R) */
export function mixture(air: Air): { M: number; gamma: number } {
  const h = vapourFraction(air);
  const M = M_DRY * (1 - h) + M_WATER * h;
  // γ from the dry air's measured 1.4 (cv = R/0.4) and water vapour's ~1.33 (cv ≈ 3R)
  const cvDry = R_GAS / 0.4, cvWater = R_GAS / 0.33;
  const cv = cvDry * (1 - h) + cvWater * h;
  return { M, gamma: (cv + R_GAS) / cv };
}

/** speed of sound (m/s) */
export function speedOfSound(air: Air): number {
  const { M, gamma } = mixture(air);
  return Math.sqrt((gamma * R_GAS * kelvin(air.temperature)) / M);
}

/** air density (kg/m³) */
export function density(air: Air): number {
  const { M } = mixture(air);
  return ((air.pressure ?? P_REF) * M) / (R_GAS * kelvin(air.temperature));
}

/** characteristic acoustic impedance ρc (Pa·s/m = rayl) */
export const impedance = (air: Air) => density(air) * speedOfSound(air);

/**
 * The pressure a source of fixed power makes at a fixed distance, relative to the same source in air at `ref`:
 * I = p²/(ρc), so p ∝ √(ρc). In dB.
 */
export function impedanceGainDb(air: Air, ref: Air): number {
  return 10 * Math.log10(impedance(air) / impedance(ref));
}

/**
 * ISO 9613-1 pure-tone atmospheric absorption coefficient, dB per metre, at frequency `f` (Hz).
 * Valid -20..50 °C, 10..100 % humidity, 50 Hz..10 kHz (and a sensible continuation outside).
 */
export function absorptionDbPerM(f: number, air: Air): number {
  const T = kelvin(air.temperature);
  const pa = (air.pressure ?? P_REF) / P_REF;
  const h = vapourFraction(air) * 100; // molar concentration of water vapour, %
  const tr = T / T_REF;
  const frO = pa * (24 + (4.04e4 * h * (0.02 + h)) / (0.391 + h));
  const frN = pa * Math.pow(tr, -0.5) * (9 + 280 * h * Math.exp(-4.17 * (Math.pow(tr, -1 / 3) - 1)));
  const f2 = f * f;
  return 8.686 * f2 * (
    1.84e-11 / pa * Math.sqrt(tr)
    + Math.pow(tr, -2.5) * (
      (0.01275 * Math.exp(-2239.1 / T)) / (frO + f2 / frO)
      + (0.1068 * Math.exp(-3352.0 / T)) / (frN + f2 / frN)
    )
  );
}

/** the pressure's attenuation over `distance` metres of air at `f`, as a linear gain (≤ 1) */
export const absorptionGain = (f: number, distance: number, air: Air) =>
  Math.pow(10, (-absorptionDbPerM(f, air) * distance) / 20);

/** wavelength (m) of `f` Hz */
export const wavelength = (f: number, air: Air) => speedOfSound(air) / f;

/** the sound speed's change with temperature (m/s per K) here: the derivative of c = √(γRT/M), γ and M held */
export const dcdT = (air: Air) => speedOfSound(air) / (2 * kelvin(air.temperature));

/**
 * A linear sound-speed gradient g = dc/dy (1/s), from a source at height 0: the wavefront after `t` seconds is a sphere
 * of radius (c₀/g)·sinh(g t), its centre risen (c₀/g)·(cosh(g t) − 1) toward the fast side (an exact result for a linear
 * profile: the rays are circular arcs). Returns { radius, lift } in metres. g → 0 gives the straight c₀t.
 */
export function wavefront(t: number, c0: number, g: number): { radius: number; lift: number } {
  const x = g * t;
  if (Math.abs(x) < 1e-4) return { radius: c0 * t * (1 + (x * x) / 6), lift: (c0 * t * x) / 2 };
  return { radius: (c0 / g) * Math.sinh(x), lift: (c0 / g) * (Math.cosh(x) - 1) };
}

/** an open pipe's fundamental at this air, if it sings `tunedHz` at TUNED_AT (end correction folded into its length) */
export function pipeHz(tunedHz: number, air: Air): number {
  const ref = { ...air, temperature: TUNED_AT };
  return tunedHz * (speedOfSound(air) / speedOfSound(ref));
}

/** cents from `a` to `b` */
export const cents = (a: number, b: number) => 1200 * Math.log2(b / a);

/**
 * A steel string on a cast-iron frame: the string expands a little more than the frame (12 vs 10.5 µm/m·K), so warming
 * slackens it by E·Δα·ΔT against its working stress σ, and f ∝ √tension. Returns the pitch's change in cents from
 * TUNED_AT. (Real pianos drift more with humidity, through the soundboard's crown; this is the temperature's share.)
 */
export function stringCents(celsius: number): number {
  const E = 200e9, dAlpha = 12e-6 - 10.5e-6, stress = 1.0e9;
  const tension = 1 - (E * dAlpha * (celsius - TUNED_AT)) / stress;
  return 1200 * Math.log2(Math.sqrt(Math.max(0.5, tension)));
}

/** the octave bands the reverb is built from (Hz) */
export const BANDS = [125, 250, 500, 1000, 2000, 4000, 8000, 16000] as const;

export interface Hall {
  /** m³ */
  volume: number;
  /** m² */
  surface: number;
  /** the surfaces' mean absorption coefficient per band (BANDS) */
  alpha: readonly number[];
}

/**
 * Sabine-Eyring reverberation time (s) per band, with the air's own absorption (4mV, m the intensity attenuation per
 * metre): T60 = 0.161 V / (−S ln(1 − ᾱ) + 4 m V).
 */
export function rt60(hall: Hall, air: Air): number[] {
  return BANDS.map((f, i) => {
    const m = absorptionDbPerM(f, air) / (10 * Math.LOG10E); // dB/m → nepers of intensity per metre
    const a = Math.min(0.95, Math.max(0.01, hall.alpha[i] ?? hall.alpha[hall.alpha.length - 1]));
    return (0.161 * hall.volume) / (-hall.surface * Math.log(1 - a) + 4 * m * hall.volume);
  });
}

/** Woodworth's interaural time difference (s) for a head of radius `a` (m), a source `azimuth` rad off the nose */
export function itd(azimuth: number, c: number, a = 0.0875): number {
  let th = Math.atan2(Math.sin(azimuth), Math.cos(azimuth));
  // (behind the ears it mirrors: the path round the head is the same as for the mirrored source in front)
  if (th > Math.PI / 2) th = Math.PI - th;
  if (th < -Math.PI / 2) th = -Math.PI - th;
  return (a / c) * (th + Math.sin(th));
}

/** a MIDI note's frequency (A4 = 69 = 440 Hz) */
export const midiHz = (note: number) => 440 * Math.pow(2, (note - 69) / 12);
