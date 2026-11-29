import * as THREE from 'three/webgpu';
import {
  abs,
  cameraPosition,
  color,
  dot,
  exp,
  float,
  Fn,
  fwidth,
  length,
  max,
  mix,
  mod,
  normalize,
  positionLocal,
  positionWorld,
  select,
  sin,
  smoothstep,
  uniform,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { followPlayer } from '../../warpFloor';
import { warpDefaults, type WarpSettings } from '../../warpTuning';

type N = any;

function hexCell(p: N) {
  const tile = vec2(1, Math.sqrt(3));
  const a = mod(p, tile).sub(tile.mul(0.5));
  const b = mod(p.add(tile.mul(0.5)), tile).sub(tile.mul(0.5));
  const local = select(dot(a, a).lessThan(dot(b, b)), a, b).toVar();
  const q = abs(local);
  const diagonal = dot(q, vec2(0.5, Math.sqrt(3) / 2));
  const normal = select(q.x.greaterThan(diagonal), vec2(1, 0), vec2(0.5, Math.sqrt(3) / 2)).mul(local.sign());
  return { depth: float(0.5).sub(max(q.x, diagonal)).max(0).toVar(), normal };
}

export function createField(radius: number, gateRadius: number, accent: string) {
  const edgeRadius = Math.min(14, radius);
  const geometry = new THREE.CircleGeometry(edgeRadius, 192);
  geometry.rotateX(-Math.PI / 2);
  const material = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false,
  });
  const state = { x: 0, z: 0, presence: 0 };
  const feet = uniform(new THREE.Vector2());
  const presence = uniform(0);
  const idle = uniform(warpDefaults.opacityDefault), active = uniform(warpDefaults.opacityActive);
  const seconds = uniform(0);
  const crystal = color(new THREE.Color('#77dbf5').lerp(new THREE.Color(accent), 0.44));
  const violet = color('#9d83f7');
  const surface = Fn(() => {
    const p = positionLocal.xz;
    const distance = length(p.sub(feet));
    const reveal = smoothstep(0.60, 6.3, distance).oneMinus().mul(presence).toVar();
    const eye = normalize(cameraPosition.sub(positionWorld));
    const top = hexCell(p.div(0.83));
    // The lower dielectric interface sits 42 mm below the first. The apparent
    // offset depends on viewing angle and saturates at grazing incidence.
    const lower = hexCell(p.sub(eye.xz.mul(float(0.042).div(abs(eye.y).add(0.37)))).div(0.83));
    const aa = fwidth(top.depth).max(0.001);
    const rim = smoothstep(0, aa.add(0.016), top.depth).oneMinus();
    const bevel = exp(top.depth.mul(-10.5)).toVar();
    const strand = exp(abs(top.depth.sub(0.095)).div(aa.mul(0.5).add(0.013)).negate());
    const subrim = exp(lower.depth.mul(-24));
    // Opposite facets return different wavelengths. Running light sweeps along
    // the lattice as a continuous current, independently of the reveal footprint.
    const phase = p.x.mul(0.87).sub(p.y.mul(0.67)).add(seconds.mul(0.50))
      .add(sin(p.y.mul(0.61).add(seconds.mul(0.22))).mul(1.4));
    const current = sin(phase).mul(0.5).add(0.5);
    const sideLight = dot(top.normal, vec2(0.82, 0.57)).mul(0.5).add(0.5);
    const prism = mix(crystal, violet, sideLight.mul(0.52).add(current.mul(0.28)));
    const light = prism.mul(bevel.mul(sideLight.mul(0.80).add(0.33)))
      .add(crystal.mul(subrim.mul(0.54)))
      .add(vec3(0.79, 0.95, 1).mul(rim).mul(sideLight.mul(1.15).add(0.25)))
      .add(violet.mul(strand).mul(current).mul(0.43));
    // Short paired inlays mark each doorway. The flush outer lip defines the
    // walkable disc even when its interior is viewed at grazing incidence.
    const quadrant = abs(p);
    const along = max(quadrant.x, quadrant.y);
    const across = quadrant.x.min(quadrant.y);
    const inlay = smoothstep(0.01, fwidth(across).add(0.043), abs(across.sub(1.20))).oneMinus()
      .mul(smoothstep(gateRadius - 2, gateRadius - 1.45, along))
      .mul(smoothstep(gateRadius - 0.32, gateRadius, along).oneMinus());
    const radiusAtPixel = length(p);
    const lip = smoothstep(0.014, fwidth(radiusAtPixel).add(0.039), abs(radiusAtPixel.sub(edgeRadius - 0.085)))
      .oneMinus();
    const guide = max(inlay, lip.mul(0.72));
    const alpha = mix(idle, active, reveal).mul(
      bevel.mul(0.69).add(subrim.mul(0.18)).add(0.13).max(guide.mul(0.70)),
    );
    const emission = vec3(0.036, 0.083, 0.12).add(light.mul(reveal.mul(1.12).add(0.48)));
    return vec4(emission.add(crystal.mul(guide).mul(0.62)), alpha);
  })();
  material.colorNode = surface.rgb;
  material.opacityNode = surface.a;
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'Perihelion · birefringent honeycomb';
  mesh.position.y = 0.004;
  mesh.renderOrder = 1;
  return {
    mesh,
    update(player: THREE.Vector3 | null | undefined, dt: number) {
      followPlayer(state, player, dt);
      feet.value.set(state.x, state.z);
      presence.value = state.presence;
      seconds.value += dt;
    },
    setSettings(settings: WarpSettings) {
      idle.value = settings.opacityDefault;
      active.value = settings.opacityActive;
      mesh.visible = idle.value > 0 || active.value > 0;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
