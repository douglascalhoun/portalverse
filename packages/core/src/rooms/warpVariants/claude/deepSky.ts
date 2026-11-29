import * as THREE from 'three/webgpu';
import {
  Fn, abs, cos, cross, dFdx, dFdy, dot, exp, float, hash, instanceIndex, length, max, mix, mx_noise_float,
  normalWorldGeometry, normalize, pow, select, sign, sin, smoothstep, sqrt, uint, varying, vec2, vec3,
} from 'three/tsl';
import { ghost, linear, spriteQuad, spriteVertex, v3, type N } from './shared';

/**
 * The infinite part of the sky, as `scene.backgroundNode`: crisp stars in every
 * direction (above and below the glass floor), a faint band of our own galaxy, and a
 * scatter of tiny far galaxies for scale. It depends only on view direction, so it is at
 * infinity and never moves: the 3D galaxy and the near stars parallax against it.
 */

/** Star tints after Mitchell Charity's blackbody colours: most stars look nearly white. */
const TINTS = ['#9db4ff', '#dfe6ff', '#fff4ea', '#ffd9b0', '#ffc08a'].map(linear);
const tint = (c: THREE.Color): N => vec3(c.r, c.g, c.b);

function tone(t: N): N {
  let c = mix(tint(TINTS[0]), tint(TINTS[1]), smoothstep(0, 0.25, t));
  c = mix(c, tint(TINTS[2]), smoothstep(0.45, 0.7, t));
  c = mix(c, tint(TINTS[3]), smoothstep(0.82, 0.93, t));
  return mix(c, tint(TINTS[4]), smoothstep(0.96, 1, t));
}

/** Cube-sphere cell lookup: which face, the face coordinates, and a stable cell key. */
function cubeCell(dir: N, cells: number, salt: number) {
  const a: N = abs(dir);
  const onX = a.x.greaterThanEqual(a.y).and(a.x.greaterThanEqual(a.z));
  const onY = onX.not().and(a.y.greaterThanEqual(a.z));
  const major = select(onX, a.x, select(onY, a.y, a.z));
  const face = select(onX, select(dir.x.greaterThan(0), float(0), float(1)),
    select(onY, select(dir.y.greaterThan(0), float(2), float(3)), select(dir.z.greaterThan(0), float(4), float(5))));
  const st: N = select(onX, dir.yz, select(onY, dir.xz, dir.xy)).div(major);
  const grid: N = st.mul(0.5).add(0.5).mul(cells);
  const cell: N = grid.floor();
  const key = cell.x.add(cell.y.mul(cells)).add(face.mul(cells * cells)).toUint().mul(uint(8)).add(uint(salt * 8_000_000));
  const back = (s: N) => {
    const f: N = sign(dir);
    return normalize(select(onX, vec3(f.x, s.x, s.y), select(onY, vec3(s.x, f.y, s.y), vec3(s.x, s.y, f.z))));
  };
  return { cell, key, back, centre: cell.add(0.5).div(cells).mul(2).sub(1) };
}

/**
 * One magnitude layer: at most one star per cell, kept with probability proportional
 * to the cell's solid angle so the cube corners don't crowd. Each star is a Gaussian
 * measured in screen pixels, so it is a sharp, antialiased point at any resolution, and
 * fades out where its cells shrink below a few pixels (small portal previews).
 */
function stars(dir: N, pixel: N, cells: number, density: N, steepness: number, gain: N, salt: number, halo = 0): N {
  const c = cubeCell(dir, cells, salt);
  const h = (k: number) => hash(c.key.add(uint(k)));
  const solidAngle: N = pow(float(1).add(dot(c.centre, c.centre)), -1.5);
  const present = h(0).lessThan(solidAngle.mul(density)).toFloat();
  const where: N = c.back(c.cell.add(vec2(h(1), h(2)).mul(0.6).add(0.2)).div(cells).mul(2).sub(1));
  const px = length(dir.sub(where)).div(pixel);
  const brightness = pow(h(3), steepness);
  const sigma = brightness.mul(0.5).add(0.55);
  let light = exp(px.mul(px).div(sigma.mul(sigma).mul(-2))).mul(brightness);
  if (halo > 0) light = light.add(exp(px.div(-2.6)).mul(brightness.mul(brightness)).mul(halo));
  const lod = smoothstep(2.4, 5, float(Math.PI / 2 / cells).div(pixel));
  return tone(h(4)).mul(light.mul(gain).mul(present).mul(lod));
}

/** Tiny, faint, inclined far galaxies: a handful per view, for a sense of scale. */
function farGalaxies(dir: N, pixel: N): N {
  const cells = 10;
  const c = cubeCell(dir, cells, 9);
  const h = (k: number) => hash(c.key.add(uint(k)));
  const present = h(0).lessThan(0.16).toFloat();
  const where: N = c.back(c.cell.add(vec2(h(1), h(2)).mul(0.6).add(0.2)).div(cells).mul(2).sub(1));
  // Local tangent frame around the galaxy's direction.
  const up = select(abs(where.y).greaterThan(0.9), vec3(1, 0, 0), vec3(0, 1, 0));
  const t1 = normalize(cross(where, up));
  const t2 = cross(where, t1);
  const d = dir.sub(where);
  const angle = h(3).mul(Math.PI);
  const x = dot(d, t1).mul(cos(angle)).add(dot(d, t2).mul(sin(angle)));
  const y = dot(d, t2).mul(cos(angle)).sub(dot(d, t1).mul(sin(angle)));
  const size = h(4).mul(0.0016).add(0.0009);
  const flat = h(5).mul(0.55).add(0.2);
  const e = sqrt(x.mul(x).add(y.div(flat).pow(2))).div(size);
  const glow = exp(e.negate().mul(2.2)).mul(0.9).add(exp(e.mul(e).mul(-18)).mul(1.6));
  const hue = mix(tint(linear('#ffe4c8')), tint(linear('#c9d6ff')), h(6));
  const visible = smoothstep(1.2, 3.5, size.div(pixel));
  return hue.mul(glow.mul(0.12).mul(present).mul(visible));
}

/**
 * Point stars only (no band or far galaxies), for anything that needs to show the sky
 * along a bent ray, such as the floor's lensing. Same stars as the background.
 */
export function starRadiance(dir: N, pixel: N): N {
  return stars(dir, pixel, 230, 0.8, 6.5, 0.08, 1)
    .add(stars(dir, pixel, 104, 0.48, 7, 0.45, 2))
    .add(stars(dir, pixel, 38, 0.32, 5, 2.6, 3, 0.05));
}

/** Build the infinite sky node. `galaxyDir` keeps the faint home band away from the hero. */
export function createDeepSky(galaxyDir: THREE.Vector3): N {
  // The home band is a great circle perpendicular to the hero galaxy's direction, tilted
  // so it runs under the floor and up one side of the sky.
  const pole = galaxyDir.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.35).normalize();
  return Fn(() => {
    const dir = normalize(normalWorldGeometry).toVar();
    const pixel = max(max(length(dFdx(dir)), length(dFdy(dir))), 1e-6).toVar();
    const lat = dot(dir, v3(pole));
    const band = exp(lat.mul(lat).div(-0.022)).toVar();
    const clouds = mx_noise_float(dir.mul(3.3)).mul(0.5).add(mx_noise_float(dir.mul(8.7)).mul(0.22)).add(0.55).max(0);
    const rift = pow(float(1).sub(abs(mx_noise_float(dir.mul(5.1)))), 7).mul(exp(lat.mul(lat).div(-0.003)));
    const space = tint(linear('#010207'));
    const glow = vec3(0.007, 0.0075, 0.011).mul(band).mul(clouds).mul(float(1).sub(rift.mul(0.85)));
    const sky = space.add(glow)
      .add(stars(dir, pixel, 230, 0.8, 6.5, mix(0.05, 0.12, band), 1))
      .add(stars(dir, pixel, 104, 0.48, 7, 0.45, 2))
      .add(stars(dir, pixel, 38, 0.32, 5, 2.6, 3, 0.05))
      .add(farGalaxies(dir, pixel));
    return sky.min(vec3(20));
  })();
}

/**
 * A sparse shell of nearer stars, 45–220 m away in every direction (below the floor
 * too). They are fixed in space, so they slide against the infinite sky as you walk:
 * a quiet, constant reminder of depth. Drawn at the far plane like the galaxy.
 */
export function createNearStars(count = 420): THREE.Mesh {
  const material = new THREE.MeshBasicNodeMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
  });
  material.name = 'Claude near stars';
  const vRadiance = varying(vec3(0), 'vClaudeNearRadiance');
  const vCorner = varying(vec2(0), 'vClaudeNearCorner');
  const extent = 3;
  material.vertexNode = Fn(() => {
    const h = (k: number) => hash(instanceIndex.mul(uint(8)).add(uint(250_000_000 + k)));
    const cosT = h(0).mul(2).sub(1), phi = h(1).mul(Math.PI * 2);
    const sinT = sqrt(float(1).sub(cosT.mul(cosT)));
    const distance = mix(45, 220, pow(h(2), 0.7));
    const centre = vec3(sinT.mul(cos(phi)), cosT, sinT.mul(sin(phi))).mul(distance);
    const brightness = pow(h(3), 5).mul(9).add(0.5);
    const sprite = spriteVertex(centre, float(0.03), extent, 0.7);
    vRadiance.assign(tone(h(4)).mul(brightness.mul(sprite.flux).mul(0.9)));
    vCorner.assign(sprite.corner);
    return sprite.clip;
  })();
  const rim = Math.exp(-0.5 * extent * extent);
  material.colorNode = vRadiance.mul(exp(dot(vCorner, vCorner).mul(-0.5 * extent * extent)).sub(rim).max(0).div(1 - rim));
  const mesh = ghost(new THREE.Mesh(spriteQuad(), material));
  mesh.name = material.name;
  mesh.count = count;
  mesh.renderOrder = -6;
  return mesh;
}
