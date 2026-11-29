// One face-on optical atlas. The sky samples its channels in different coordinate
// frames: R is starlight, G is extinction, B is young associations, A is H II.
export const ATLAS_SIZE = 1024;
export const ATLAS_WIDTH = 2.5;

function noiseTable() {
  let state = 0x4536;
  function random() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  const lattice = Float32Array.from({ length: 256 * 256 }, () => random() * 2 - 1);
  function noise(x: number, y: number) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = (iy & 255) << 8, b = ((iy + 1) & 255) << 8;
    const left = ix & 255, right = (ix + 1) & 255;
    const lo = lattice[a + left] * (1 - u) + lattice[a + right] * u;
    const hi = lattice[b + left] * (1 - u) + lattice[b + right] * u;
    return lo + (hi - lo) * v;
  }
  return { noise, random };
}

const sat = (n: number) => Math.min(1, Math.max(0, n));
const pack = (n: number) => Math.round(255 * Math.sqrt(sat(n)));

export async function paintAtlas(breathe: () => Promise<void>) {
  const { noise, random } = noiseTable();
  const n = ATLAS_SIZE;
  const data = new Uint8Array(n * n * 4);
  for (let iy = 0; iy < n; iy++) {
    const y = ((iy + 0.5) / n - 0.5) * ATLAS_WIDTH;
    for (let ix = 0; ix < n; ix++) {
      const x = ((ix + 0.5) / n - 0.5) * ATLAS_WIDTH;
      const r = Math.sqrt(x * x + y * y);
      if (r > 1.21) continue;

      // Domain warping bends each octave of the dust and breaks the spiral into
      // spurs. The two principal branches have different pitch and termination.
      const warp = noise(4 * x + 7, 4 * y - 2);
      const grain = noise(21 * x + warp, 21 * y - warp);
      const cloud = noise(9 * x + warp, 9 * y + grain * 0.36);
      const filaments = noise(51 * x + 1.8 * cloud, 51 * y - 1.8 * cloud);
      const grit = noise(136 * x + filaments, 136 * y + grain);
      const theta = Math.atan2(y, x);
      const phase = theta - 2.13 * Math.log(r + 0.105) + warp * 0.52 + cloud * 0.17;
      const wave = Math.cos(phase * 2 + 0.46 * Math.sin(theta + 0.7) + 0.21 * Math.sin(3 * theta + 2 * r));
      const arm = Math.exp(-Math.pow((1 - wave) * (1.55 + r), 1.2));
      const spur = Math.exp(-8 * (1 - Math.cos(phase * 3 + 1.45 + warp * 2.2)));
      const outer = sat((1.04 - r + cloud * 0.085 + 0.065 * Math.sin(theta - 1)) / 0.41);
      const inner = sat((r - 0.048) / 0.17);
      const envelope = inner * outer * outer * (1 - 0.39 * r);
      const knots = Math.pow(sat(0.55 + 0.34 * cloud + 0.28 * grain + 0.22 * filaments + 0.15 * grit), 2.5);
      const diffuse = envelope * (0.045 + arm * 0.86 + 0.22 * spur) * (0.14 + 2.3 * knots);
      const extinctionWave = Math.cos(phase * 2 + 0.91 + 0.52 * cloud + 0.27 * grain + 0.14 * filaments);
      const lane = Math.exp(-6 * (1 - extinctionWave));
      const pencil = Math.exp(-11 * Math.abs(grain + cloud * 0.63 + filaments * 0.26));
      const dust = outer * sat((r - 0.01) / 0.10) * (0.08 + lane * 0.62 + pencil * (0.17 + 0.26 * arm)) *
        sat(0.66 + 0.46 * cloud + 0.37 * filaments + 0.21 * grit);
      const idx = (iy * n + ix) * 4;
      data[idx] = pack(diffuse);
      data[idx + 1] = pack(dust);
    }
    if ((iy & 3) === 0) await breathe();
  }

  // Seed OB associations by the luminous mass actually painted above. Subknots
  // live in little families around a parent cloud. Sparse H II clouds are wider
  // and softer than the blue population. Accumulate Gaussian light in linear units.
  const blue = new Float32Array(n * n), pink = new Float32Array(n * n);
  function splat(plane: Float32Array, cx: number, cy: number, sigma: number, flux: number) {
    const reach = 3 * sigma;
    for (let y = Math.max(0, Math.floor(cy - reach)); y <= Math.min(n - 1, cy + reach); y++) {
      const row = y * n;
      for (let x = Math.max(0, Math.floor(cx - reach)); x <= Math.min(n - 1, cx + reach); x++) {
        const dx = x - cx, dy = y - cy;
        plane[row + x] += flux * Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma));
      }
    }
  }
  for (let i = 0; i < 50000; i++) {
    const cx = random() * n, cy = random() * n;
    const mass = data[(Math.floor(cy) * n + Math.floor(cx)) * 4] / 255;
    if (random() < mass * mass * 0.96) {
      const luminous = 0.08 + 0.80 * random() ** 3;
      splat(blue, cx, cy, 0.65 + 1.1 * random(), luminous);
      if (random() < 0.048) {
        const sigma = 1.1 + 2.15 * random();
        splat(pink, cx + 1, cy - 1, sigma, 0.14 + luminous * 0.66);
        splat(pink, cx - sigma, cy + sigma * 0.45, sigma * 0.6, 0.1 + luminous * 0.4);
      }
      for (let j = 0; j < 7; j++) {
        const a = random() * Math.PI * 2, d = random() ** 2 * 13;
        splat(
          blue,
          cx + Math.cos(a) * d,
          cy + Math.sin(a) * d * 0.68,
          0.55 + 0.45 * random(),
          luminous * 0.55 * random(),
        );
      }
    }
    if ((i & 1023) === 0) await breathe();
  }
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const i = y * n + x;
      data[i * 4 + 2] = pack(blue[i]);
      data[i * 4 + 3] = pack(pink[i]);
    }
    if ((y & 15) === 0) await breathe();
  }
  return data;
}
