import * as THREE from 'three/webgpu';
import {
  Fn, If, abs, atan, color, cos, dFdx, dFdy, dot, exp, float, hash, length, log, max, mix,
  mx_noise_float, normalWorldGeometry, normalize, pow, select, sign, sin, smoothstep, time, vec2, vec3,
} from 'three/tsl';

/**
 * The warp rooms' sky: an infinite, crisp starfield in every direction and, overhead,
 * a large inclined spiral modelled on Hubble's composite of the starburst galaxy
 * NGC 4536. Everything is evaluated per view direction in `scene.backgroundNode`,
 * so it lies at infinity, costs no geometry, never parallaxes, and is identical in
 * the main view and every portal preview. See docs/warp-starfield-design.md.
 */

/* eslint-disable @typescript-eslint/no-explicit-any -- TSL node graphs are untyped here. */
type N = any;

/** Where the galaxy sits in one room's sky. Angles in degrees. */
export interface GalaxyView {
  /** Compass bearing of the galaxy's centre: 0 = toward -Z (straight ahead from the entrance), 90 = +X. */
  azimuth: number;
  /** Height of the centre above the horizon. */
  elevation: number;
  /** Tilt of the disk away from face-on (0 = face-on). NGC 4536 is inclined roughly 60–70°. */
  inclination: number;
  /** Rotation of the major axis in the sky, from horizontal. */
  roll: number;
  /** Rotation of the spiral pattern within its own disk. */
  spin: number;
}

/** Disk radius relative to its distance: ~64° across the major axis. */
const GALAXY_RADIUS = 0.62;

/**
 * Hubble composite palette, sampled from NASA's 2025 NGC 4536 release and ESA/Hubble
 * potw1715a. Hex values are sRGB; THREE.Color converts them to linear.
 */
export const NGC4536_PALETTE = {
  nucleus: '#fff3e4',
  bulge: '#f2c296',
  oldDisk: '#c9b3ab',
  youngArm: '#86a4f5',
  cluster: '#bcd0ff',
  hii: '#f06fb0',
  space: '#020308',
} as const;

/** Star tints from blue-white to pale orange, after Mitchell Charity's blackbody star colours. */
const STAR_TINTS = ['#a9bfff', '#f4f6ff', '#fff2e2', '#ffd6a8'] as const;

export function galaxyBasis(view: GalaxyView) {
  const rad = THREE.MathUtils.degToRad;
  const az = rad(view.azimuth);
  const el = rad(view.elevation);
  const centre = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
  const side = new THREE.Vector3().crossVectors(centre, new THREE.Vector3(0, 1, 0)).normalize();
  const skyUp = new THREE.Vector3().crossVectors(side, centre).normalize();
  const roll = rad(view.roll);
  const major = side.clone().multiplyScalar(Math.cos(roll)).addScaledVector(skyUp, Math.sin(roll));
  const minorSky = skyUp.clone().multiplyScalar(Math.cos(roll)).addScaledVector(side, -Math.sin(roll));
  const inc = rad(view.inclination);
  const normal = centre.clone().multiplyScalar(Math.cos(inc)).addScaledVector(minorSky, Math.sin(inc)).normalize();
  const minor = new THREE.Vector3().crossVectors(normal, major).normalize();
  // Spin the spiral within its plane.
  const spin = rad(view.spin);
  const u = major.clone().multiplyScalar(Math.cos(spin)).addScaledVector(minor, Math.sin(spin));
  const v = minor.clone().multiplyScalar(Math.cos(spin)).addScaledVector(major, -Math.sin(spin));
  // The half of the disk tilted toward the viewer, where dust silhouettes the bulge.
  const nearSide = minor.dot(centre) > 0 ? -1 : 1;
  return { centre, normal, u, v, minor, nearSide };
}

// Deliberately time-compressed: a barely perceptible turn, with depth suggested
// by independent drift of the luminous disk, foreground dust and stellar knots.
export const GALAXY_DRIFT = { disk: 0.0007, dust: 0.0011, clusters: 0.0015 } as const;
const driftCoordinates = (p: N, rate: number, clock: N): N => {
  const angle = clock.mul(rate);
  return vec2(p.x.mul(cos(angle)).sub(p.y.mul(sin(angle))),
    p.x.mul(sin(angle)).add(p.y.mul(cos(angle))));
};

const v3 = (vector: THREE.Vector3) => vec3(vector.x, vector.y, vector.z);
const tint = (hex: string) => color(new THREE.Color(hex));

/**
 * One layer of stars: one candidate per cell of a cube-sphere grid, kept with a
 * probability proportional to the cell's solid angle so density is uniform. Each
 * star is drawn as a ~1 px Gaussian measured in screen pixels, so it stays a crisp
 * point at any resolution, and its position never changes, so nothing shimmers.
 */
function starLayer(dir: N, pixel: N, cells: number, density: number, sharpness: number,
  gain: N, seed: number, halo = 0): N {
  const a: N = abs(dir);
  const onX = a.x.greaterThanEqual(a.y).and(a.x.greaterThanEqual(a.z));
  const onY = onX.not().and(a.y.greaterThanEqual(a.z));
  const major = select(onX, a.x, select(onY, a.y, a.z));
  const face = select(onX, select(dir.x.greaterThan(0), float(0), float(1)),
    select(onY, select(dir.y.greaterThan(0), float(2), float(3)),
      select(dir.z.greaterThan(0), float(4), float(5))));
  const st = select(onX, dir.yz, select(onY, dir.xz, dir.xy)).div(major);
  const grid: N = st.mul(0.5).add(0.5).mul(cells);
  const cell: N = grid.floor();
  const key = cell.x.add(cell.y.mul(cells)).add(face.mul(cells * cells)).add(seed * 300000).mul(8);
  const centreUv = cell.add(0.5).div(cells).mul(2).sub(1);
  const solidAngle = pow(float(1).add(dot(centreUv, centreUv)), -1.5);
  const exists = hash(key).lessThan(solidAngle.mul(density));
  const offset = vec2(hash(key.add(1)), hash(key.add(2))).mul(0.6).add(0.2);
  const s = cell.add(offset).div(cells).mul(2).sub(1);
  const flip: N = sign(dir);
  const starDir = normalize(select(onX, vec3(flip.x, s.x, s.y),
    select(onY, vec3(s.x, flip.y, s.y), vec3(s.x, s.y, flip.z))));
  const px = length(dir.sub(starDir)).div(pixel);
  const brightness = pow(hash(key.add(3)), sharpness);
  const sigma = brightness.mul(0.55).add(0.55);
  let light = exp(px.mul(px).div(sigma.mul(sigma).mul(-2))).mul(brightness);
  if (halo > 0) light = light.add(exp(px.div(-2.2)).mul(brightness.mul(brightness)).mul(halo));
  const t = hash(key.add(4));
  let tone = mix(tint(STAR_TINTS[0]), tint(STAR_TINTS[1]), smoothstep(0.0, 0.3, t));
  tone = mix(tone, tint(STAR_TINTS[2]), smoothstep(0.5, 0.78, t));
  tone = mix(tone, tint(STAR_TINTS[3]), smoothstep(0.9, 1.0, t));
  // Thin the layer out where its cells shrink below a few pixels (small portal previews).
  const cellPixels = float(Math.PI / 2 / cells).div(pixel);
  const lod = smoothstep(2.5, 5.0, cellPixels);
  return tone.mul(light).mul(select(exists, float(gain), float(0))).mul(lod);
}

/** Inclined spiral disk; returns linear HDR radiance for one sky direction. */
function galaxy(dir: N, view: GalaxyView, clock: N): N {
  const basis = galaxyBasis(view);
  const P = NGC4536_PALETTE;
  return Fn(() => {
    const out = vec3(0).toVar();
    const facing = dot(dir, v3(basis.normal));
    const cosInc = basis.centre.dot(basis.normal);
    // Ray from the viewer to the disk plane, one unit from the viewer along `centre`.
    const t = float(cosInc).div(max(facing, 1e-4));
    const local = dir.mul(t).sub(v3(basis.centre));
    const p = vec2(dot(local, v3(basis.u)), dot(local, v3(basis.v))).div(GALAXY_RADIUS).toVar();
    const r = length(p).toVar();
    If(facing.greaterThan(0.02).and(r.lessThan(1.25)), () => {
      const diskP = driftCoordinates(p, GALAXY_DRIFT.disk, clock).toVar();
      const dustP = driftCoordinates(p, GALAXY_DRIFT.dust, clock).toVar();
      const clusterP = driftCoordinates(p, GALAXY_DRIFT.clusters, clock).toVar();
      const p3 = vec3(diskP, 0.37);
      const dust3 = vec3(dustP, 0.37);
      // Flocculent structure: noise both warps and modulates a two-armed log spiral.
      const warp = mx_noise_float(p3.mul(2.2)).mul(0.95).add(mx_noise_float(p3.mul(5.3)).mul(0.3));
      const theta = atan(diskP.y, diskP.x);
      const pitch = 3.2; // 1 / tan(~17°), a moderately open spiral
      const phase = theta.mul(2).sub(log(r.add(0.02)).mul(2 * pitch)).add(warp).toVar();
      const arm = pow(cos(phase).mul(0.5).add(0.5), 1.8).toVar();
      const armZone = smoothstep(0.1, 0.26, r).mul(smoothstep(1.2, 0.5, r)).toVar();
      // Unresolved starlight is fleecy, not dotted: two smooth noise scales.
      const fleece = mx_noise_float(p3.mul(9.0).add(warp)).mul(0.5).add(0.5).toVar();
      const fine = mx_noise_float(p3.mul(23.0)).mul(0.5).add(0.5).toVar();
      const clumpy = pow(fleece, 1.5).mul(1.3).add(fine.mul(0.45));
      // Dust sits on the inner (concave) edge of each arm, in soft broken lanes.
      const dustWarp = mx_noise_float(dust3.mul(2.2)).mul(0.95).add(mx_noise_float(dust3.mul(5.3)).mul(0.3));
      const dustPhase = atan(dustP.y, dustP.x).mul(2).sub(log(r.add(0.02)).mul(2 * pitch)).add(dustWarp);
      const lane = pow(cos(dustPhase.add(0.9).add(fleece.mul(1.2))).mul(0.5).add(0.5), 3);
      const dustTexture = mx_noise_float(dust3.mul(7.0).add(dustWarp)).mul(0.5).add(0.5).mul(1.2).add(fine.mul(0.5));
      const across = dot(local, v3(basis.minor)).div(GALAXY_RADIUS);
      const nearSide = smoothstep(-0.03, 0.12, across.mul(basis.nearSide));
      const tau = lane.mul(1.6).add(0.35).mul(dustTexture).mul(1.6)
        .mul(smoothstep(0.07, 0.2, r)).mul(smoothstep(0.95, 0.3, r))
        // Around the nucleus the dust is mottled rather than spiral, heaviest on the near side.
        .add(exp(r.div(-0.1)).mul(pow(dustTexture, 2)).mul(nearSide.mul(1.2).add(0.35)));
      // Interstellar reddening: blue is absorbed more than red, so lanes read brown.
      const transmit = exp(vec3(tau.mul(-0.55), tau.mul(-0.8), tau.mul(-1.15))).toVar();
      const nucleus = exp(r.div(-0.008)).mul(6.0);
      const bulge = exp(r.div(-0.04)).mul(1.5).add(exp(r.div(-0.12)).mul(0.45));
      const oldDisk = exp(r.div(-0.26)).mul(0.3).mul(smoothstep(1.2, 0.35, r)).mul(fine.mul(0.3).add(0.85));
      const young = arm.mul(armZone).mul(exp(r.div(-0.75))).mul(1.0).mul(clumpy);
      const interArm = float(1).sub(arm).mul(armZone).mul(exp(r.div(-0.5))).mul(0.1).mul(fleece);
      // Bright inner pseudo-ring where the bar-fed arms begin.
      const innerRing = exp(pow(r.sub(0.17).div(0.07), 2).negate()).mul(fleece.add(0.4)).mul(0.35);
      // Circumnuclear star-forming ring fed by the bar.
      const ring = exp(pow(r.sub(0.042).div(0.014), 2).negate()).mul(fleece.add(0.3)).mul(0.5).toVar();
      // Ionised hydrogen glows softly along arm crests before it breaks into knots.
      const hiiHaze = arm.mul(armZone).mul(pow(fine, 4)).mul(0.2);
      const diffuse = tint(P.nucleus).mul(nucleus)
        .add(tint(P.bulge).mul(bulge))
        .add(tint(P.oldDisk).mul(oldDisk.add(interArm).add(innerRing)))
        .add(tint(P.youngArm).mul(young))
        .add(tint(P.hii).mul(ring.mul(0.5).add(hiiHaze)))
        .add(tint(P.bulge).mul(ring.mul(0.4)));
      // A few individual knots: small blue-white clusters and sparse pink HII regions.
      const knots = (cellsPer: number, chance: number, size: number, hue: string, bright: number, salt: number) => {
        const g = clusterP.mul(cellsPer);
        const c = g.floor();
        // Keys stay below 2^24 so float32 holds them exactly.
        const key = c.x.add(100).add(c.y.add(100).mul(256)).mul(8).add(salt * 1_000_000);
        const where = vec2(hash(key.add(1)), hash(key.add(2))).mul(0.5).add(0.25);
        const d = length(g.sub(c).sub(where)).div(cellsPer);
        const likely = arm.mul(armZone).add(ring.mul(2.0));
        const keep = smoothstep(hash(key).sub(0.025), hash(key).add(0.025), likely.mul(chance));
        const k = exp(pow(d.div(size), 2).negate()).mul(keep).mul(hash(key.add(3)).mul(0.7).add(0.3));
        return tint(hue).mul(k.mul(bright));
      };
      const lumps = knots(52, 0.2, 0.0028, P.cluster, 0.9, 1)
        .add(knots(24, 0.1, 0.004, P.hii, 1.8, 2))
        .add(knots(40, 0.08, 0.0026, P.hii, 1.4, 3));
      const edge = smoothstep(1.25, 0.7, r);
      out.assign(diffuse.mul(transmit).add(lumps.mul(transmit.sqrt())).mul(edge));
    });
    return out;
  })();
}

/** Build the complete sky node for one warp room. */
export function createWarpSky(view: GalaxyView, clock: N = time): N {
  const { centre } = galaxyBasis(view);
  return Fn(() => {
    const dir = normalize(normalWorldGeometry).toVar();
    // Angular size of one pixel, continuous across cube faces (unlike face UVs).
    const pixel = max(max(length(dFdx(dir)), length(dFdy(dir))), 1e-6).toVar();
    // A faint band of our own galaxy runs 90° from the hero, beneath and around the floor.
    const band = dot(dir, v3(centre));
    const bandMask = exp(band.mul(band).div(-0.03)).toVar();
    const bandNoise = mx_noise_float(dir.mul(3.1)).mul(0.5).add(mx_noise_float(dir.mul(8.3)).mul(0.25)).add(0.55);
    const bandDust = pow(float(1).sub(abs(mx_noise_float(dir.mul(5.5)))), 6).mul(exp(band.mul(band).div(-0.004)));
    const space: N = tint(NGC4536_PALETTE.space);
    const sky0: N = space.add(vec3(0.010, 0.011, 0.016).mul(bandMask).mul(bandNoise).mul(float(1).sub(bandDust.mul(0.8))));
    // Magnitudes are steep: a dust of barely-there stars, fewer clear ones, a handful of bright ones.
    const stars = starLayer(dir, pixel, 190, 0.8, 6.0, mix(0.05, 0.11, bandMask), 1)
      .add(starLayer(dir, pixel, 96, 0.5, 7.0, 0.5, 2))
      .add(starLayer(dir, pixel, 34, 0.35, 5.0, 3.0, 3, 0.05));
    // Clamp keeps every term finite; the brightest nucleus stays well under it.
    const sky: N = sky0.add(stars).add(galaxy(dir, view, clock));
    return sky.min(vec3(24));
  })();
}
