import * as THREE from 'three/webgpu';
import {
  abs,
  cameraPosition,
  cos,
  dFdx,
  dFdy,
  dot,
  exp,
  float,
  Fn,
  hash,
  If,
  length,
  log2,
  max,
  mix,
  normalize,
  normalWorldGeometry,
  select,
  sign,
  sin,
  smoothstep,
  texture,
  vec2,
  vec3,
} from 'three/tsl';
import { galaxyBasis } from '../../warpSky';
import type { WarpVariantOptions } from '../types';
import { ATLAS_SIZE, ATLAS_WIDTH, paintAtlas } from './atlas';

type N = any;
const v3 = (v: THREE.Vector3) => vec3(v.x, v.y, v.z);
let atlas: Promise<Uint8Array<ArrayBuffer>> | undefined;

function buildInWorker(): Promise<Uint8Array<ArrayBuffer>> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./atlas.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => {
      worker.terminate();
      resolve(new Uint8Array(data));
    };
    worker.onerror = (event) => {
      worker.terminate();
      reject(new Error(event.message));
    };
    worker.postMessage(null);
  });
}

async function makeTexture(breathe: WarpVariantOptions['breathe']) {
  // Immutable CPU pixels are shared. Each live room owns its texture and uniforms.
  atlas ??=
    (typeof Worker === 'undefined' ? paintAtlas(breathe) : buildInWorker().catch(() => paintAtlas(breathe)))
      .catch((error) => {
        atlas = undefined;
        throw error;
      });
  const map = new THREE.DataTexture(await atlas, ATLAS_SIZE, ATLAS_SIZE);
  map.name = 'Perihelion spiral optical atlas';
  map.generateMipmaps = true;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.needsUpdate = true;
  return map;
}

function turn(p: N, angle: N): N {
  const c = cos(angle), s = sin(angle);
  return vec2(p.x.mul(c).sub(p.y.mul(s)), p.x.mul(s).add(p.y.mul(c)));
}

// Pick the candidate in an octahedral sky chart, then reconstruct its unit
// direction. Measuring its profile in angle prevents the chart from stretching
// stars into diagonal dashes where the projection changes scale.
function starPopulation(ray: N, chart: N, pixel: N, scale: number, seed: number, gain: number): N {
  const cell = chart.mul(scale).floor();
  const key = cell.x.add(scale).add(cell.y.add(scale).mul(scale * 2 + 1)).mul(8).add(seed);
  const offset = vec2(hash(key.add(1)), hash(key.add(2))).mul(0.60).add(0.20);
  const uv = cell.add(offset).div(scale);
  const z = float(1).sub(abs(uv.x)).sub(abs(uv.y));
  const direction = normalize(vec3(uv.sub(sign(uv).mul(max(0, z.negate()))), z));
  const distance = length(ray.sub(direction)).div(pixel);
  const power = hash(key.add(3)).pow(9);
  const sigma = power.mul(0.24).add(0.43);
  const color = mix(vec3(0.48, 0.66, 1), vec3(1, 0.80, 0.65), hash(key.add(4)));
  const visible = smoothstep(0.19, 0.49, pixel.mul(scale)).oneMinus();
  return color.mul(exp(distance.div(sigma).pow(2).mul(-0.5)).mul(power).mul(gain).mul(visible));
}

export async function createSky({ view, clock, breathe }: WarpVariantOptions) {
  const map = await makeTexture(breathe);
  const frame = galaxyBasis({ ...view, inclination: 0, spin: 0 });
  const centre = v3(frame.centre), side = v3(frame.u), up = v3(frame.v);
  const flatness = Math.max(0.39, Math.cos(THREE.MathUtils.degToRad(view.inclination)));
  const spin = THREE.MathUtils.degToRad(view.spin) + 0.42;
  const backgroundNode = Fn(() => {
    const ray = normalize(normalWorldGeometry).toVar();
    const oct = ray.xy.div(abs(ray.x).add(abs(ray.y)).add(abs(ray.z)));
    const chart = select(ray.z.lessThan(0), abs(oct.yx).oneMinus().mul(sign(oct)), oct).toVar();
    const angularPixel = max(length(dFdx(ray)), length(dFdy(ray))).max(1e-6);
    const sky = vec3(0.0010, 0.0015, 0.0035)
      .add(starPopulation(ray, chart, angularPixel, 85, 80291, 0.29))
      .add(starPopulation(ray, chart, angularPixel, 38, 351912, 1.75)).toVar();
    const facing = dot(ray, centre).toVar();
    If(facing.greaterThan(0.45), () => {
      // Project three physical distances onto the same celestial tangent plane.
      // Bound the virtual observer during long flights so the player can never
      // pass behind the core. Walking across a junction uses the full eye offset.
      const eye = cameraPosition.mul(float(32).div(max(32, length(cameraPosition)))).toVar();
      const eyeUV = vec2(dot(eye, side), dot(eye, up));
      const eyeForward = dot(eye, centre);
      const rayUV = vec2(dot(ray, side), dot(ray, up)).div(facing);
      const coord = (depth: number): N =>
        rayUV.mul(eyeForward.div(-depth).add(1)).add(eyeUV.div(depth))
          .div(vec2(1.30, 1.30 * flatness));
      const disk = coord(195).toVar(), dust = coord(103), clusters = coord(68);
      const texelFootprint = angularPixel.mul(ATLAS_SIZE / (ATLAS_WIDTH * 1.30 * flatness)).div(
        facing.mul(facing),
      );
      const level = max(0, log2(texelFootprint.max(0.001)));
      const sample = (p: N, rate: number): N => {
        const uv = turn(p, clock.mul(-rate).add(spin)).div(ATLAS_WIDTH).add(0.5);
        const optical = texture(map, uv, level);
        return optical.mul(optical);
      };
      const diskMap = sample(disk, 0.008).toVar();
      const dustMap = sample(dust, 0.0135).toVar();
      const stars = sample(clusters, 0.022).toVar();
      const radius = length(disk).toVar();
      const bulgeRadius = length(disk.mul(vec2(1, 0.72)));
      const coreRadius = length(disk.mul(vec2(1, flatness)));
      const nucleus = exp(coreRadius.mul(-153)).mul(6.7);
      const bulge = exp(bulgeRadius.mul(-12.8)).mul(1.35);
      const halo = exp(radius.mul(-3.85)).mul(smoothstep(0.55, 1.12, radius).oneMinus());
      // Most dust co-orbits its parent arm. A closer cloud sheet crosses it and
      // attenuates blue preferentially, leaving amber light at filament edges.
      const column = diskMap.g.mul(2.1).add(dustMap.g.mul(2.8)).toVar();
      const transmission = exp(vec3(-0.61, -0.99, -1.41).mul(column));
      const age = smoothstep(0.12, 0.57, radius);
      const armTint = mix(vec3(0.92, 0.66, 0.47), vec3(0.39, 0.59, 1.05), age);
      const gas = armTint.mul(diskMap.r.mul(0.81))
        .add(vec3(0.52, 0.33, 0.29).mul(halo.mul(0.31)))
        .add(vec3(1.0, 0.53, 0.27).mul(bulge))
        .add(vec3(1.0, 0.84, 0.61).mul(nucleus));
      // Include a dust-bound population as well as foreground associations. That
      // keeps the arms fleecy even after the near layer has orbited out of phase.
      const knots = vec3(0.67, 0.82, 1.18).mul(stars.b.mul(0.81).add(diskMap.b.mul(0.45)))
        .add(vec3(0.96, 0.24, 0.52).mul(stars.a.mul(0.54).add(diskMap.a.mul(0.77))));
      sky.addAssign(gas.mul(transmission).add(knots.mul(transmission.sqrt())));
    });
    return sky;
  })();
  return { backgroundNode, map };
}
