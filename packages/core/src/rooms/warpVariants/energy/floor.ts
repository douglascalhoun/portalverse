import * as THREE from 'three/webgpu';
import {
  Fn, abs, cameraPosition, exp, float, fwidth, length, max, min, mix,
  mx_noise_float, positionLocal, positionWorld, pow, smoothstep, texture, uniform, vec3, vec4,
} from 'three/tsl';
import type { WarpSettings } from '../../warpTuning';
import { followFeet, honeycomb, type FieldState } from '../claude/shared';
import { EnergyFluid, FLOW_SIZE, FLOW_SPAN, FLOW_STEP } from './fluid';

/** Energy occupies the membrane and its frames; no glass reflection or refraction. */
export function createEnergyFloor(options: { radius: number; accent: string }) {
  const radius = Math.min(14, options.radius);
  const geometry = new THREE.CircleGeometry(radius, 192);
  geometry.rotateX(-Math.PI / 2);
  const state: FieldState = { x: 0, z: 0, presence: 0 };
  const fluid = new EnergyFluid();
  const makeTexture = () => {
    const map = new THREE.DataTexture(fluid.rgba.slice(), FLOW_SIZE, FLOW_SIZE, THREE.RGBAFormat);
    map.minFilter = map.magFilter = THREE.LinearFilter;
    map.generateMipmaps = false;
    map.needsUpdate = true;
    return map;
  };
  const before = makeTexture(), after = makeTexture();
  const beforeData = before.image.data as Uint8Array, afterData = after.image.data as Uint8Array;
  const blend = uniform(0), feet = uniform(new THREE.Vector2()), presence = uniform(0), time = uniform(0);
  const resting = uniform(.12), active = uniform(.65);
  const colour = new THREE.Color('#85deff').lerp(new THREE.Color(options.accent), .35);
  const energy = vec3(colour.r, colour.g, colour.b);
  const material = new THREE.MeshBasicNodeMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
  });
  material.name = 'Prism energy membrane';
  const surface = Fn(() => {
    const xz = positionLocal.xz.toVar();
    const uv = xz.div(FLOW_SPAN).add(.5);
    const flow = mix(texture(before, uv), texture(after, uv), blend).toVar();
    const velocity = flow.rg.sub(.5).mul(8).toVar();
    const charge = flow.b.add(flow.a).clamp(0, 1).toVar();
    const distance = length(xz.sub(feet));
    const wander = mx_noise_float(vec3(xz.mul(.34).add(velocity.mul(.3)), time.mul(.055)));
    // All historical simulation is bounded by the current feet. Charge reshapes the
    // reveal within this envelope; it cannot leave a glowing wake outside it.
    const envelope = smoothstep(7, 4.8, distance).mul(presence).toVar();
    const field = smoothstep(6.4, 1.1, distance.add(wander.mul(1.25)).sub(charge.mul(1.25)))
      .mul(envelope).toVar();
    const cell = honeycomb(xz, .72);
    const aa = max(fwidth(cell.edge), .001);
    const detail = smoothstep(.5, .16, aa);
    const wall = exp(cell.edge.max(0).div(-.19)).mul(detail).toVar();
    // Two luminous channels inside the broad frame, not an outline marching cell by cell.
    const channel = exp(pow(cell.edge.sub(.095).div(aa.add(.055)), 2).negate()).mul(detail);
    const seam = float(1).sub(smoothstep(.008, aa.add(.028), cell.edge)).mul(detail);
    const drift = xz.mul(.67).sub(velocity.mul(.75));
    const silk = mx_noise_float(vec3(drift, time.mul(.095))).toVar();
    const filament = pow(float(1).sub(abs(mx_noise_float(vec3(drift.mul(1.8), time.mul(-.13))))), 8);
    const current = smoothstep(.15, .88, charge.mul(.65).add(silk.mul(.45)).add(.3));
    const hue = mix(energy, vec3(.34, .25, .95), flow.a.mul(.6).add(silk.mul(.13)).clamp(0, .65));
    // Volumetric-looking plasma fill: smooth curtains of light, no specular glass highlights.
    const membrane = float(.085).add(silk.mul(.045)).add(filament.mul(.09))
      .mul(float(1).sub(wall.mul(.55)));
    const frame = wall.mul(.07).add(channel.mul(current.mul(.55).add(.035)))
      .add(seam.mul(.035));
    const ray = positionWorld.sub(cameraPosition).normalize();
    const reach = min(float(.9).div(max(ray.y.negate(), .15)), 4);
    const inside = xz.add(ray.xz.mul(reach));
    const vein = float(1).sub(abs(mx_noise_float(vec3(inside.mul(.5).add(velocity.mul(.12)), time.mul(.03)))));
    const under = pow(vein, 18).mul(.28).add(pow(vein, 5).mul(.025)).mul(field);
    const level = mix(resting, active, field).toVar();
    const power = level.mul(float(2).sub(level));
    const r = length(xz);
    const edge = float(1).sub(smoothstep(radius - .035, radius, r));
    const lip = exp(pow(r.sub(radius - .07).div(.045), 2).negate());
    const emission = hue.mul(membrane.mul(field.mul(.9).add(.2)))
      .add(hue.mul(frame).mul(field.mul(1.3).add(.15)))
      .add(energy.mul(under)).add(energy.mul(lip.mul(.28)))
      .mul(power).mul(edge);
    const opacity = float(.12).add(wall.mul(.48)).add(filament.mul(.07)).add(lip.mul(.22))
      .mul(level).mul(edge).clamp(0, 1);
    return vec4(emission, opacity);
  })();
  material.colorNode = surface.rgb;
  material.opacityNode = surface.a;
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = material.name;
  mesh.position.y = .004;
  mesh.renderOrder = 2;
  mesh.userData.glow = state;
  let accumulator = 0, disposed = false;
  return {
    mesh, state,
    update(player: THREE.Vector3 | null | undefined, dt: number) {
      if (disposed) return;
      const delta = Number.isFinite(dt) ? Math.max(0, Math.min(dt, .1)) : 0;
      const oldX = state.x, oldZ = state.z;
      followFeet(state, player, delta);
      feet.value.set(state.x, state.z);
      presence.value = state.presence;
      time.value += delta;
      if (!player || player.y > 5) return;
      accumulator += delta;
      // At most three small steps after a long frame. Texture interpolation removes
      // the 30 Hz stepping without tying CPU simulation cost to display refresh rate.
      while (accumulator >= FLOW_STEP) {
        beforeData.set(afterData);
        fluid.step(state.x, state.z, delta ? (state.x - oldX) / delta : 0, delta ? (state.z - oldZ) / delta : 0);
        afterData.set(fluid.rgba);
        before.needsUpdate = after.needsUpdate = true;
        accumulator -= FLOW_STEP;
      }
      blend.value = accumulator / FLOW_STEP;
    },
    setSettings(settings: Pick<WarpSettings, 'opacityDefault' | 'opacityActive'>) {
      resting.value = settings.opacityDefault;
      active.value = settings.opacityActive;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      geometry.dispose(); material.dispose(); before.dispose(); after.dispose();
      mesh.removeFromParent();
    },
  };
}
