import {
  Fn, abs, cross, dFdx, dFdy, dot, exp, float, hash, length, max, mix,
  mx_noise_float, normalize, pow, select, sign, smoothstep, vec2, vec3,
} from 'three/tsl';
import { galaxyBasis, type GalaxyView } from '../../warpSky';
import { GEMINI_GALAXY_PALETTE, hexColor, v3, type N } from './shared';

/** Blackbody star colour stops from hot blue-white O/B stars to pale orange K stars. */
const STAR_SPECTRA = ['#9ebcff', '#e8efff', '#fff6ec', '#ffe1be', '#ffbe88'] as const;

/**
 * Evaluates one solid-angle-corrected cube-sphere star layer in direction space.
 * Stars are measured in screen pixels via `dFdx/dFdy` so they stay razor-sharp at
 * any resolution, never shimmer, and thin smoothly in compact portal previews.
 */
function sampleStarLayer(
  dir: N,
  pixelSize: N,
  cells: number,
  density: number,
  magnitudeCurve: number,
  gain: N,
  seed: number,
  haloStrength = 0,
  diffractionStrength = 0,
): N {
  const a: N = abs(dir);
  const onX = a.x.greaterThanEqual(a.y).and(a.x.greaterThanEqual(a.z));
  const onY = onX.not().and(a.y.greaterThanEqual(a.z));
  const major = select(onX, a.x, select(onY, a.y, a.z));
  const face = select(
    onX,
    select(dir.x.greaterThan(0), float(0), float(1)),
    select(
      onY,
      select(dir.y.greaterThan(0), float(2), float(3)),
      select(dir.z.greaterThan(0), float(4), float(5)),
    ),
  );
  const st = select(onX, dir.yz, select(onY, dir.xz, dir.xy)).div(major);
  const grid: N = st.mul(0.5).add(0.5).mul(cells);
  const cell: N = grid.floor();
  // Keep hash keys strictly below 2^24 (16,777,216) so float32 holds every +1..+4 offset exactly.
  const key = cell.x
    .add(cell.y.mul(cells))
    .add(face.mul(cells * cells))
    .add(seed * 270000)
    .mul(8);

  const centreUv = cell.add(0.5).div(cells).mul(2).sub(1);
  const solidAngle = pow(float(1).add(dot(centreUv, centreUv)), -1.5);
  const exists = hash(key).lessThan(solidAngle.mul(density));

  const offset = vec2(hash(key.add(1)), hash(key.add(2))).mul(0.62).add(0.19);
  const s = cell.add(offset).div(cells).mul(2).sub(1);
  const flip: N = sign(dir);
  const starDir = normalize(
    select(
      onX,
      vec3(flip.x, s.x, s.y),
      select(onY, vec3(s.x, flip.y, s.y), vec3(s.x, s.y, flip.z)),
    ),
  );

  const delta = dir.sub(starDir);
  const px = length(delta).div(pixelSize);
  const brightness = pow(hash(key.add(3)), magnitudeCurve);
  const sigma = brightness.mul(0.52).add(0.52);

  let light = exp(px.mul(px).div(sigma.mul(sigma).mul(-2))).mul(brightness);
  if (haloStrength > 0) {
    light = light.add(exp(px.div(-2.6)).mul(brightness.mul(brightness)).mul(haloStrength));
  }
  if (diffractionStrength > 0) {
    // Delicate Hubble-style hairline diffraction cross on only the rarest brilliant stars.
    const refUp = select(abs(starDir.y).lessThan(0.92), vec3(0, 1, 0), vec3(1, 0, 0));
    const tU = normalize(cross(refUp, starDir));
    const tV = cross(starDir, tU);
    const dx = abs(dot(delta, tU)).div(pixelSize);
    const dy = abs(dot(delta, tV)).div(pixelSize);
    const spikeH = exp(dy.div(-0.55)).mul(exp(dx.div(-5.2)));
    const spikeV = exp(dx.div(-0.55)).mul(exp(dy.div(-5.2)));
    const heroMask = smoothstep(0.52, 0.92, brightness);
    light = light.add(spikeH.add(spikeV).mul(heroMask).mul(diffractionStrength));
  }

  const temp = hash(key.add(4));
  let tone = mix(hexColor(STAR_SPECTRA[0]), hexColor(STAR_SPECTRA[1]), smoothstep(0.0, 0.25, temp));
  tone = mix(tone, hexColor(STAR_SPECTRA[2]), smoothstep(0.32, 0.62, temp));
  tone = mix(tone, hexColor(STAR_SPECTRA[3]), smoothstep(0.68, 0.88, temp));
  tone = mix(tone, hexColor(STAR_SPECTRA[4]), smoothstep(0.90, 1.0, temp));

  // Thin out finer layers smoothly when portal preview cells drop below a few pixels.
  const cellPixels = float(Math.PI / 2 / cells).div(pixelSize);
  const lod = smoothstep(2.3, 4.8, cellPixels);
  return tone.mul(light).mul(select(exists, float(gain), float(0))).mul(lod);
}

/**
 * Evaluates the infinite deep-space starfield and faint orthogonal Milky Way dust band
 * for any unit sky direction `dir`. Static, crisp above and below the floor, with no walls.
 */
export function buildInfiniteStarfieldNode(dir: N, view: GalaxyView): N {
  const { centre } = galaxyBasis(view);
  return Fn(() => {
    const pixel = max(max(length(dFdx(dir)), length(dFdy(dir))), 1e-6).toVar();

    // Faint orthogonal galactic plane wraps below and around the walkable disc.
    const bandCoord = dot(dir, v3(centre));
    const bandMask = exp(bandCoord.mul(bandCoord).div(-0.036)).toVar();
    const bandCloud = mx_noise_float(dir.mul(2.8))
      .mul(0.45)
      .add(mx_noise_float(dir.mul(7.6)).mul(0.28))
      .add(0.52)
      .max(0.0);
    const bandRift = pow(float(1).sub(abs(mx_noise_float(dir.mul(5.1)))), 5.0)
      .mul(exp(bandCoord.mul(bandCoord).div(-0.005)));

    const spaceBase = hexColor(GEMINI_GALAXY_PALETTE.space);
    const faintBand = vec3(0.009, 0.011, 0.018)
      .mul(bandMask)
      .mul(bandCloud)
      .mul(float(1).sub(bandRift.mul(0.82)));

    // Four crisp star magnitude tiers: deep dust, field stars, mid stars, rare hero stars.
    // Seeds 0..3 keep every cube-sphere key strictly below 2^24 for exact float32 hashing.
    const stars = sampleStarLayer(dir, pixel, 200, 0.85, 6.2, mix(0.06, 0.14, bandMask), 0)
      .add(sampleStarLayer(dir, pixel, 114, 0.58, 6.6, mix(0.28, 0.42, bandMask), 1))
      .add(sampleStarLayer(dir, pixel, 60, 0.44, 5.8, 1.05, 2, 0.025))
      .add(sampleStarLayer(dir, pixel, 26, 0.34, 4.4, 3.8, 3, 0.065, 0.36));

    return spaceBase.add(faintBand).add(stars);
  })();
}
