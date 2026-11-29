import * as THREE from 'three/webgpu';
import {
  Fn, If, abs, blendOverlay, cameraPosition, clamp, cos, dFdx, dFdy, dot, exp, float, fwidth, length, max, min, mix,
  mx_noise_float, normalize, positionLocal, positionWorld, pow, reflect, smoothstep, sqrt, uniform,
  vec2, vec3, vec4, viewportTexture,
} from 'three/tsl';
import { warpDefaults, type WarpSettings } from '../../warpTuning';
import { starRadiance } from './deepSky';
import { followFeet, honeycomb, linear, OUTER_RADIUS, v3, type FieldState, type N } from './shared';

/** Cells are 0.72 m across the flats: about one stride, large enough to read as lenses. */
export const CELL_SIZE = 0.72;
/** The reveal field: fully charged within ~1 m of the feet, gone by 6.5 m. */
export const FIELD_RADIUS = 6.5;

export type FloorStyle = 'prism' | 'foam' | 'quiet-glow';

export interface ForcefieldFloor {
  mesh: THREE.Mesh;
  state: FieldState;
  update(feet: THREE.Vector3 | null | undefined, dt: number): void;
  setSettings(settings: Pick<WarpSettings, 'opacityDefault' | 'opacityActive'> & Partial<Pick<WarpSettings, 'flickerMin' | 'flickerMax' | 'flickerSpeed' | 'flickerScale' | 'reflectionOpacity' | 'reflectionBlend'>>): void;
  dispose(): void;
}

interface Shared {
  xz: N; feet: N; field: N; contact: N; time: N; flow: N; cell: ReturnType<typeof honeycomb>;
  flickerMin: N; flickerMax: N; flickerTime: N; flickerScale: N;
  aa: N; detail: N; view: N; ray: N; galaxy: N; glow: N; warm: N; accent: N;
}
/** `bend` is how far this surface deflects rays (horizontal, per unit of lensing). */
interface Shade { emission: N; coverage: N; bend: N; dispersion: number }

const tint = (hex: string): N => v3(new THREE.Vector3(...linear(hex).toArray()));

/** Glints and Fresnel sky reflection; the galaxy is the key light. */
function reflection(s: Shared, normal: N, f0: number) {
  const nDotV = max(dot(normal, s.view), 0);
  const fresnel = float(f0).add(float(1 - f0).mul(pow(float(1).sub(nDotV), 5)));
  const mirrored = reflect(s.view.negate(), normal).toVar();
  const toGalaxy = max(dot(mirrored, s.galaxy), 0);
  const glint = pow(toGalaxy, 16).mul(0.2).add(pow(toGalaxy, 240).mul(5));
  const sky = mix(vec3(0.004, 0.005, 0.01), vec3(0.05, 0.06, 0.09), smoothstep(-0.2, 0.7, mirrored.y));
  return { fresnel, nDotV, light: s.warm.mul(glint).add(sky).mul(fresnel) };
}

/**
 * PRISM: a slab of hexagonal glass lenses. Each tile rises from a fine seam into a
 * dome; where you stand the domes swell, so the starfield beneath is visibly lensed
 * through every cell, split into colour at the bevels and stirred by a slow shimmer.
 * Bevels catch the galaxy as glints, rims thicken toward the walls, and luminous veins
 * glow 0.9 m inside the slab with real parallax.
 */
function prism(s: Shared, quietGlow = false): Shade {
  const exact = s.cell.edge;
  const en = s.cell.soft;
  // Calm, nearly flat glass at rest; where the field is charged each cell swells into a
  // full lens dome (taller and wider), which is what bends the stars beneath.
  const bevel = mix(0.22, 1, s.field).toVar();
  const height = mix(0.012, 0.045, s.field);
  const t = clamp(en.div(bevel), 0, 1);
  const slope: N = t.mul(float(1).sub(t)).mul(6).div(bevel).mul(height).mul(2 / CELL_SIZE).mul(s.detail);
  const normal: N = normalize(vec3(s.cell.side.x.mul(slope), 1, s.cell.side.y.mul(slope)));
  const lit = reflection(s, normal, 0.045);
  const facing = dot(s.cell.side, normalize(vec2(s.galaxy.x, s.galaxy.z))).mul(s.detail);
  const seam = float(1).sub(smoothstep(0.018, s.aa.mul(1.5).add(0.018), exact));
  // Graduated frost: dense and milky at each wall, fading to a clear centre. The frost
  // band widens where the field is charged, so the floor visibly thickens around you.
  const band = exp(en.div(mix(0.11, 0.3, s.field).negate())).toVar();
  const frost = band.mul(mix(0.42, 0.85, s.field)).add(mix(0.025, 0.07, s.field)).toVar();
  const body = frost.mul(s.field.mul(0.26).add(s.contact.mul(0.1)).add(0.2)).mul(facing.mul(0.35).add(0.8));
  // Walls carry a slow current of light: a few bright, most at rest, all smooth.
  const current = smoothstep(0.62, 0.95, s.flow);
  let seamLight = seam.mul(s.field.mul(current).mul(1.5).add(0.05)).mul(s.detail);
  if (quietGlow) {
    // Adjustable, spatially varying flicker on the hex rims. No whole-cell
    // flashes, flowing packets or new movement effects in this Prism variation.
    const patternPosition = s.xz.div(s.flickerScale);
    const noise = mx_noise_float(vec3(patternPosition.mul(1.4), s.flickerTime.mul(.55))).mul(.75)
      .add(mx_noise_float(vec3(patternPosition.mul(3.5), s.flickerTime.mul(1.4))).mul(.25));
    const flicker = mix(s.flickerMin, s.flickerMax, smoothstep(-.35, .35, noise));
    const halo = exp(exact.max(0).div(-.065)).mul(.15);
    seamLight = seam.add(halo).mul(flicker).mul(s.field.mul(.25).add(.75)).mul(s.detail);
  }
  const deep = vec3(0).toVar();
  If(s.field.greaterThan(0.002), () => {
    // Interior layer: where this view ray meets a plane 0.9 m below the surface.
    const reach = min(float(0.9).div(max(s.ray.y.negate(), 0.15)), 4);
    const inside = s.xz.add(s.ray.xz.mul(reach));
    const vein = float(1).sub(abs(mx_noise_float(vec3(inside.mul(0.5), s.time.mul(0.03)))));
    const below = inside.sub(s.feet);
    const pool = exp(dot(below, below).div(-3)).mul(0.07);
    deep.assign(s.accent.mul(pow(vein, 18).mul(0.3).add(pow(vein, 5).mul(0.025)).mul(s.flow.mul(0.6).add(0.5))
      .add(pool)).mul(s.field));
  });
  const coverage = frost.mul(s.detail).add(float(0.16).mul(float(1).sub(s.detail)))
    .add(seam.mul(0.15).mul(s.detail)).add(s.contact.mul(0.04));
  const emission = s.glow.mul(body.mul(s.detail).add(float(0.05).mul(float(1).sub(s.detail))).add(seamLight))
    .add(quietGlow ? lit.light.mul(.035) : lit.light).add(deep.mul(float(1).sub(min(coverage, 1))));
  return { emission, coverage, bend: s.cell.side.mul(slope).mul(0.3), dispersion: 0.07 };
}

/**
 * FOAM: the honeycomb as a foam of soap films. Plateau borders (where films meet) are
 * thick, milky and bright on both flanks; the films are thin and clear, showing only
 * iridescent reflections whose colours shift with viewing angle and swirl slowly.
 * Near the player the borders swell, refract the stars, and the films grow vivid.
 */
function foam(s: Shared): Shade {
  const en = s.cell.edge;
  const width = mix(0.045, 0.14, s.field).toVar();
  const border = exp(en.div(width.negate())).toVar();
  const flank = exp(pow(en.sub(width.mul(0.85)).div(width.mul(0.4)), 2).negate());
  const core = float(1).sub(smoothstep(0, s.aa.mul(1.5).add(0.012), en));
  // Films bow gently.
  const dome: N = float(1).sub(s.cell.soft).mul(0.2).mul(s.detail);
  const normal: N = normalize(vec3(s.cell.side.x.mul(dome), 1, s.cell.side.y.mul(dome)));
  const lit = reflection(s, normal, 0.035);
  // Thin-film interference (nm): mostly a slow, large swirl (not per-cell rings), with
  // only a little thickening toward each border. The refracted path sets the colour,
  // so it shifts as you move your head.
  const swirl = mx_noise_float(vec3(s.xz.mul(0.22), s.time.mul(0.025)));
  const thickness = float(560).add(swirl.mul(mix(160, 260, s.field))).add(pow(float(1).sub(en), 3).mul(60));
  const sinI2 = float(1).sub(lit.nDotV.mul(lit.nDotV));
  const cosT = sqrt(float(1).sub(sinI2.div(1.77)));
  const path = thickness.mul(cosT).mul(2 * 1.33);
  const film = vec3(0.5).sub(cos(vec3(path.div(650), path.div(540), path.div(450)).mul(Math.PI * 2)).mul(0.5));
  const filmColour = mix(vec3(dot(film, vec3(0.33))), film, mix(0.45, 0.85, s.field));
  // A film only shows what it reflects: the galaxy and a little sky, plus a faint glow
  // when the field is charged.
  const sheen = filmColour.mul(lit.light.mul(3).add(lit.fresnel.mul(0.012)).add(s.field.mul(s.flow.mul(0.06).add(0.02))));
  const frost = border.mul(mix(0.4, 0.8, s.field)).add(mix(0.01, 0.035, s.field)).toVar();
  const current = smoothstep(0.62, 0.95, s.flow);
  const borderLight = flank.mul(0.4).add(core.mul(0.3))
    .mul(s.field.mul(current.mul(1.4).add(0.12)).add(s.contact.mul(0.08)).add(0.03));
  const body = frost.mul(s.field.mul(0.3).add(s.contact.mul(0.15)).add(0.18));
  const coverage = frost.mul(s.detail).add(float(0.14).mul(float(1).sub(s.detail))).add(core.mul(0.1).mul(s.detail));
  const emission = s.glow.mul(body.add(borderLight).mul(s.detail).add(float(0.045).mul(float(1).sub(s.detail))))
    .add(sheen.mul(float(1).sub(border.mul(0.7))))
    .add(lit.light.mul(border).mul(0.5));
  // Borders refract hard; films barely.
  const bend = s.cell.side.mul(border.mul(0.16).add(dome.mul(0.1)).mul(s.detail));
  return { emission, coverage, bend, dispersion: 0.18 };
}

/**
 * A translucent, walkable forcefield disc: geometry and shading end exactly at the
 * outer circle (14 m). Its broad reveal field is evaluated per fragment around the
 * player's current feet: no stored footsteps, no rings, no per-cell steps, no lag.
 * Inside the field the surface becomes refractive: the stars beneath are seen through
 * it, lensed by every cell, which is what makes it read as a field rather than a grid.
 */
export function createForcefieldFloor(options: {
  radius: number; gateRadius: number; accent: string; galaxyDir: THREE.Vector3; style: FloorStyle;
  galaxyReflection?: { sample(origin: N, ray: N): N };
}): ForcefieldFloor {
  const outer = Math.min(options.radius, OUTER_RADIUS);
  const gate = options.gateRadius;
  const geometry = new THREE.CircleGeometry(outer, 192);
  geometry.rotateX(-Math.PI / 2);
  const state: FieldState = { x: 0, z: 0, presence: 0 };
  const feet = uniform(new THREE.Vector2());
  const presence = uniform(0);
  const time = uniform(0);
  const flickerTime = uniform(0);
  const flickerScale = uniform(warpDefaults.flickerScale);
  const flickerMin = uniform(warpDefaults.flickerMin), flickerMax = uniform(warpDefaults.flickerMax);
  let flickerSpeed = warpDefaults.flickerSpeed;
  const resting = uniform(0.12);
  const active = uniform(0.65);
  const material = new THREE.MeshBasicNodeMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
    // Premultiplied light plus coverage: emission adds, coverage veils what lies beneath.
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
  });
  material.name = `Claude forcefield floor · ${options.style}`;
  const accentColour = new THREE.Color(options.accent);
  const glowColour = new THREE.Color('#d6e4ff').lerp(accentColour, 0.42);
  const deepColour = new THREE.Color('#bff3ff').lerp(accentColour, 0.6);
  const surface = Fn(() => {
    const xz = positionLocal.xz.toVar();
    const r = length(xz).toVar();
    const offset = xz.sub(feet);
    const distance = length(offset).toVar();
    // Broad, softly irregular reveal; the irregularity drifts slowly, it never steps.
    const wander = mx_noise_float(vec3(xz.mul(0.3), time.mul(0.045))).mul(0.85);
    const field = smoothstep(FIELD_RADIUS, 0.8, distance.add(wander)).mul(presence).toVar();
    const contact = exp(distance.mul(distance).div(-1.3)).mul(presence).toVar();
    const flowCoord = vec3(xz.mul(0.42).add(vec2(time.mul(0.06), time.mul(-0.04))), time.mul(0.05)).toVar();
    const flow = mx_noise_float(flowCoord).mul(0.5).add(0.5).toVar();
    const cell = honeycomb(xz, CELL_SIZE);
    const aa = max(fwidth(cell.edge), 1e-4).toVar();
    // Fade lattice detail into its average where cells shrink to a few pixels.
    const detail = smoothstep(0.5, 0.16, aa).toVar();
    const ray = positionWorld.sub(cameraPosition).normalize().toVar();
    const shared: Shared = {
      xz, feet, field, contact, time, flow, cell, aa, detail, ray, flickerTime, flickerMin, flickerMax, flickerScale,
      view: ray.negate(),
      galaxy: v3(options.galaxyDir.clone().normalize()),
      glow: tint(`#${glowColour.getHexString()}`),
      warm: tint('#ffcf9e'),
      accent: tint(`#${deepColour.getHexString()}`),
    };
    const shade = options.style === 'foam' ? foam(shared) : prism(shared, options.style === 'quiet-glow');
    // Original designs keep their frosted lanes; Quiet glow uses an even floor.
    const ax = abs(xz.x), az = abs(xz.y);
    const laneNS = smoothstep(1.55, 0.85, ax).mul(smoothstep(gate + 1.2, gate + 0.4, az));
    const laneEW = smoothstep(1.55, 0.85, az).mul(smoothstep(gate + 1.2, gate + 0.4, ax));
    const lane = options.style === 'quiet-glow' ? float(0) : max(laneNS, laneEW).toVar();
    const nearGate = min(length(vec2(ax, az.sub(gate))), length(vec2(ax.sub(gate), az)));
    const threshold = options.style === 'quiet-glow' ? float(0) : exp(nearGate.mul(nearGate).div(-1.6));
    // A graduated lip marks the end of the walkable disc.
    const lip = smoothstep(outer - 0.9, outer - 0.04, r);
    const lipLine = exp(pow(r.sub(outer - 0.07).div(0.035), 2).negate());
    const edge = float(1).sub(smoothstep(outer - 0.03, outer, r));
    const level = mix(resting, active, field).toVar();
    // Light falls off more gently than coverage, so a faint floor still reads as glass.
    const glowLevel = level.mul(float(2).sub(level));
    const coverage = clamp(shade.coverage.add(lane.mul(0.08)).add(threshold.mul(0.06)).add(lip.mul(0.22))
      .add(lipLine.mul(0.4)), 0, 1).mul(level).toVar();
    const emission = shade.emission.mul(lane.mul(0.4).add(1))
      .add(shared.glow.mul(lane.mul(0.045).add(threshold.mul(0.2)).add(lipLine.mul(0.9)).add(lip.mul(0.06))))
      .mul(glowLevel).toVar();
    // Refraction: re-render the stars along each bent ray (colour split at steep
    // bevels) and let that lensed sky replace the straight view inside the field.
    const lens = smoothstep(0.05, 0.6, field).mul(min(level.mul(2.2), 1)).toVar();
    If(lens.greaterThan(0.001), () => {
      const drift = vec2(mx_noise_float(flowCoord.mul(1.7).add(11.3)), mx_noise_float(flowCoord.mul(1.7).add(37.1)))
        .mul(field.mul(0.018));
      const bend = shade.bend.mul(field.mul(0.75).add(0.25)).add(drift);
      const bent = (k: number) => normalize(ray.add(vec3(bend.x, 0, bend.y).mul(k)));
      const red = bent(1 - shade.dispersion).toVar();
      const blue = bent(1 + shade.dispersion).toVar();
      const pixel = (d: N) => max(max(length(dFdx(d)), length(dFdy(d))), 1e-6);
      const a = starRadiance(red, pixel(red));
      const b = starRadiance(blue, pixel(blue));
      const lensed = vec3(a.x, a.y.add(b.y).mul(0.5), b.z).mul(1.7);
      emission.addAssign(lensed.mul(lens).mul(float(1).sub(coverage)));
      coverage.assign(coverage.add(lens.mul(float(1).sub(coverage))));
    });
    return vec4(emission.mul(edge), coverage.mul(edge));
  })();
  material.colorNode = surface.rgb;
  material.opacityNode = surface.a;
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = material.name;
  mesh.position.y = 0.004;
  mesh.renderOrder = 2;
  mesh.userData.glow = state;
  const reflectionOpacity = uniform(warpDefaults.reflectionOpacity);
  let reflectionBlend = -1;
  let reflectionMaterial: THREE.MeshBasicNodeMaterial | undefined;
  let reflectionSurface: N;
  let overlaySurface: N;
  let subtractSurface: N;
  // Overlay and clamped subtraction need the actual backdrop; other shaders skip this copy.
  // the galaxy photograph itself remains a single capture in every mode.
  const backdropTextures = new Set<THREE.Texture>();
  if (options.galaxyReflection) {
    reflectionMaterial = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, fog: false,
      side: THREE.FrontSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
    reflectionMaterial.name = 'Galaxy photograph reflection';
    const reflectedSurface = Fn(() => {
      const ray = positionWorld.sub(cameraPosition).normalize();
      // Reflect across the stable horizontal surface, with only a gentle broad bend.
      const normal = normalize(vec3(
        mx_noise_float(vec3(positionWorld.xz.mul(.18), time.mul(.018))).mul(.002), 1,
        mx_noise_float(vec3(positionWorld.xz.mul(.18).add(19), time.mul(.018))).mul(.002)));
      const photo = options.galaxyReflection!.sample(positionWorld, reflect(ray, normal)).toVar();
      const radialFade = float(1).sub(smoothstep(outer - 2.5, outer - .1, length(positionLocal.xz)));
      const enabled = smoothstep(0, .005, max(resting, active));
      const opacity = reflectionOpacity.mul(radialFade).mul(enabled);
      // Luminance-keyed coverage prevents Normal mode from painting a black image rectangle.
      const ink = smoothstep(.001, .045, max(max(photo.r, photo.g), photo.b));
      return vec4(photo.mul(opacity), opacity.mul(ink));
    })();
    reflectionSurface = reflectedSurface;
    reflectionMaterial.colorNode = reflectedSurface.rgb;
    reflectionMaterial.opacityNode = reflectedSurface.a;
    const reflection = new THREE.Mesh(geometry, reflectionMaterial);
    reflection.name = 'Galaxy photograph reflection';
    reflection.position.y = .001;
    reflection.renderOrder = 3;
    reflection.raycast = () => {};
    mesh.add(reflection);
  }
  return {
    mesh, state,
    update(player, dt) {
      followFeet(state, player, dt);
      feet.value.set(state.x, state.z);
      presence.value = state.presence;
      if (Number.isFinite(dt) && dt > 0) {
        time.value += dt;
        flickerTime.value += dt * flickerSpeed;
      }
    },
    setSettings(settings) {
      reflectionOpacity.value = settings.reflectionOpacity ?? warpDefaults.reflectionOpacity;
      const blend = settings.reflectionBlend ?? warpDefaults.reflectionBlend;
      if (reflectionMaterial && blend !== reflectionBlend) {
        reflectionBlend = blend;
        reflectionMaterial.blendEquation = blend === 4 ? THREE.ReverseSubtractEquation : THREE.AddEquation;
        reflectionMaterial.blendSrc = blend === 5 ? THREE.DstColorFactor : THREE.OneFactor;
        reflectionMaterial.blendDst = blend === 1 ? THREE.OneMinusSrcColorFactor
          : blend === 2 || blend === 3 || blend === 5 ? THREE.OneMinusSrcAlphaFactor : THREE.OneFactor;
        reflectionMaterial.blendEquationAlpha = THREE.AddEquation;
        reflectionMaterial.blendSrcAlpha = THREE.OneFactor;
        reflectionMaterial.blendDstAlpha = THREE.OneMinusSrcAlphaFactor;
        if ((blend === 3 || blend === 4) && !overlaySurface) {
          const backdrop = viewportTexture();
          backdropTextures.add(backdrop.value);
          const getTexture = backdrop.getTextureForReference.bind(backdrop);
          backdrop.getTextureForReference = reference => {
            const texture = getTexture(reference);
            backdropTextures.add(texture);
            return texture;
          };
          // Standard Overlay: multiply dark backdrop channels, screen light ones.
          // Apply opacity after the blend, preserving the soft photograph boundary.
          const source = clamp(reflectionSurface.rgb.div(max(reflectionSurface.a, .00001)), 0, 1);
          overlaySurface = blendOverlay(backdrop.rgb, source).mul(reflectionSurface.a);
          // HDR targets permit negatives; clamp the amount removed so tone mapping
          // cannot turn negative subtraction results back into bright pixels.
          subtractSurface = min(reflectionSurface.rgb, max(backdrop.rgb, 0));
        }
        reflectionMaterial.colorNode = blend === 3 ? overlaySurface
          : blend === 4 ? subtractSurface
          : blend === 5 ? min(reflectionSurface.rgb, reflectionSurface.a) : reflectionSurface.rgb;
        reflectionMaterial.needsUpdate = true;
      }
      resting.value = settings.opacityDefault;
      active.value = settings.opacityActive;
      flickerMin.value = settings.flickerMin ?? warpDefaults.flickerMin;
      flickerMax.value = settings.flickerMax ?? warpDefaults.flickerMax;
      flickerSpeed = settings.flickerSpeed ?? warpDefaults.flickerSpeed;
      flickerScale.value = settings.flickerScale ?? warpDefaults.flickerScale;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      reflectionMaterial?.dispose();
      for (const texture of backdropTextures) texture.dispose();
      mesh.removeFromParent();
    },
  };
}
