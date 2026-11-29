import * as THREE from 'three/webgpu';
import {
  Fn, TWO_PI, abs, cameraPosition, clamp, color, dot, exp, float, hash, length, max, min, mix,
  mod, mx_noise_float, normalize, positionLocal, positionWorld, pow, sin, smoothstep, uniform,
  vec2, vec3, vec4,
} from 'three/tsl';
import { galaxyBasis, type GalaxyView } from '../../warpSky';
import { warpDefaults, type WarpSettings } from '../../warpTuning';
import {
  GEMINI_FLOOR_MAX_RADIUS, GEMINI_GALAXY_PALETTE, aaLine, followPlayerStrict, hexColor,
  sampleHexLattice, v3, type GeminiPlayerFieldState, type N,
} from './shared';

export interface GeminiFloorHandle {
  mesh: THREE.Mesh;
  state: GeminiPlayerFieldState;
  update(feet: THREE.Vector3 | null | undefined, dt: number): void;
  setSettings(settings: WarpSettings): void;
  dispose(): void;
}

/**
 * Variant 1 Floor — Optical-Prism Honeycomb Forcefield.
 *
 * Sculpted translucent hex lattice with thick graduated borders, crystalline clear centers,
 * analytical 3D bevel-normal lighting from both the overhead galaxy and the player, a recessed
 * ray-parallax sub-lattice for physical depth, and view-dependent Fresnel sheen inspired by
 * Bruno Simon's Shield lesson. Follows the player instantaneously with zero lag, no ripples,
 * no trails, and no discrete cell stepping. Strictly bounded to radius <= 14 m.
 */
export function createPrismForcefieldFloor(
  radius: number,
  gateRadius: number,
  accent: string,
  view: GalaxyView,
): GeminiFloorHandle {
  const surfaceRadius = Math.min(radius, GEMINI_FLOOR_MAX_RADIUS);
  const geometry = new THREE.CircleGeometry(surfaceRadius, 192);
  geometry.rotateX(-Math.PI / 2);

  const state: GeminiPlayerFieldState = { x: 0, z: 0, presence: 0, elapsed: 0 };
  const playerXZ = uniform(new THREE.Vector2(0, 0));
  const presence = uniform(0);
  const floorTime = uniform(0);
  const opacityDefault = uniform(warpDefaults.opacityDefault);
  const opacityActive = uniform(warpDefaults.opacityActive);

  // Rich jewel-toned optical-forcefield palette with thin-film chromatic shift (no stark white wireframe).
  const accentColor = new THREE.Color(accent);
  const deepGlass = new THREE.Color('#0c1e42').lerp(accentColor, 0.34);
  const midPrism = new THREE.Color('#2a78b8').lerp(accentColor, 0.62);
  const iridescence = new THREE.Color('#8e7dff').lerp(accentColor, 0.38);
  const specularPearl = new THREE.Color('#d8ecff').lerp(accentColor, 0.30);
  const subLatticeTint = new THREE.Color('#0f2d52').lerp(accentColor, 0.45);

  const galaxyLightDir = galaxyBasis(view).centre.clone().normalize();

  const material = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    side: THREE.DoubleSide,
    fog: false,
  });
  material.name = 'Gemini prism forcefield floor';

  const surface = Fn(() => {
    const xz = positionLocal.xz;
    const r = length(xz);
    const toPlayer = xz.sub(playerXZ);
    const playerDist = length(toPlayer);

    // Broad continuous reveal field anchored strictly at current player position (zero lag/rings/trails).
    // Low-frequency fBM smoothly breathes the outer edge while keeping underfoot grounded.
    const veilDrift = vec3(xz.mul(0.22), floorTime.mul(0.08));
    const veilMod = mx_noise_float(veilDrift)
      .mul(0.58)
      .add(mx_noise_float(veilDrift.mul(2.1)).mul(0.22))
      .mul(smoothstep(1.2, 4.4, playerDist));
    const broadField = float(1).sub(smoothstep(0.6, 6.6, playerDist.add(veilMod)));
    const coreUnderfoot = float(1).sub(smoothstep(0.35, 2.7, playerDist));
    const reveal = broadField.mul(presence).toVar();

    // Exact world-space view vector for thin-film Fresnel sheen & optical sub-surface parallax.
    const viewVec = normalize(cameraPosition.sub(positionWorld));
    const viewY = max(abs(viewVec.y), 0.14);
    const grazing = float(1).sub(abs(viewVec.y)).max(0.0);

    // Primary sculpted honeycomb membrane (0.56 m pointy-top hexes):
    // Plush graduated glass shoulders fading smoothly into clear curved optical-lens centers.
    const hex = sampleHexLattice(xz, 0.56, false);
    const edgeDist = hex.edgeDist;

    // Smooth pillowed optical-glass bevel profile (NO harsh bright wireframe outline!).
    const glassShoulder = exp(edgeDist.div(-0.165));
    const deepCushion = exp(edgeDist.div(-0.070));
    const innerLip = exp(pow(edgeDist.sub(0.068).div(0.026), 2.0).negate());
    // Delicate specular micro-groove along the cell seam instead of a heavy white grid line.
    const microSeam = aaLine(edgeDist, 0.008);

    // Smooth dome/meniscus curvature normal across the whole cell (strongest at beveled shoulders,
    // softly curved across the interior glass so light glides organically over every panel).
    const domeSlope = smoothstep(0.42, 0.0, edgeDist).mul(0.54).add(deepCushion.mul(0.28));
    const bevelN = normalize(vec3(hex.wallNormal.x.mul(domeSlope), float(1.0), hex.wallNormal.y.mul(domeSlope)));
    const nDotV = abs(dot(viewVec, bevelN)).max(0.0);
    const fresnel = pow(float(1).sub(nDotV), 2.1);

    // Thin-film iridescent phase driven by viewing angle + gentle flowing plasma interference.
    const plasmaCoord = vec3(xz.mul(0.30), floorTime.mul(0.11));
    const plasmaWarp = mx_noise_float(plasmaCoord);
    const plasmaSilk = mx_noise_float(plasmaCoord.mul(1.85).add(vec3(plasmaWarp.mul(1.1), plasmaWarp.mul(-0.9), floorTime.mul(0.06))))
      .mul(0.5)
      .add(0.5);
    const thinFilmPhase = sin(nDotV.mul(5.2).add(plasmaSilk.mul(2.4)).sub(floorTime.mul(0.45))).mul(0.5).add(0.5);

    // Overhead NGC 4536 warm-peach specular reflection gliding across the curved crystal facets
    // + soft radial energy illumination from the player's presence.
    const gDir = v3(galaxyLightDir);
    const halfGalaxy = normalize(gDir.add(viewVec));
    const galaxySpec = pow(max(dot(bevelN, halfGalaxy), 0.0), 22.0).mul(domeSlope.mul(1.5).add(0.22));

    const playerLightDir = normalize(vec3(toPlayer.x.negate(), float(1.45), toPlayer.y.negate()));
    const halfPlayer = normalize(playerLightDir.add(viewVec));
    const playerSpec = pow(max(dot(bevelN, halfPlayer), 0.0), 14.0).mul(reveal);
    const playerBevel = max(dot(bevelN, playerLightDir), 0.0).mul(glassShoulder).mul(reveal);

    // Recessed parallax optical chamber (-0.28 m below the membrane): shows deep structural
    // forcefield thickness as you walk and look down through the clear glass interiors.
    const parallaxShift = viewVec.xz.mul(float(0.28).div(max(viewY, 0.24)));
    const subXZ = xz.sub(parallaxShift);
    const subHex = sampleHexLattice(subXZ, 0.42, true);
    const subBevel = exp(subHex.edgeDist.div(-0.085)).mul(0.75).add(aaLine(subHex.edgeDist, 0.011).mul(0.32));
    const clearWindow = smoothstep(0.03, 0.19, edgeDist);
    const subLattice = subBevel.mul(clearWindow).mul(float(0.34).add(reveal.mul(0.66)));

    // Continuous smooth energy current & quiet per-cell glass shimmer (never binary cell stepping).
    const waveA = sin(dot(xz, vec2(0.42, 0.26)).sub(floorTime.mul(0.62)).add(plasmaWarp.mul(1.4))).mul(0.5).add(0.5);
    const waveB = sin(dot(xz, vec2(-0.28, 0.48)).add(floorTime.mul(0.46))).mul(0.5).add(0.5);
    const energyCurrent = pow(waveA.mul(waveB), 1.25).mul(0.52).add(0.48);

    const cellSeed = hex.cellCenter.x.add(64.0).mul(127.0).add(hex.cellCenter.y.add(64.0).mul(311.0));
    const cellBreath = sin(floorTime.mul(0.60).add(hash(cellSeed).mul(TWO_PI))).mul(0.09).add(0.95);

    // Sculpted 14 m containment rim (velvety forcefield edge wall + crisp outer seal, stops at r=14).
    const rimGlow = exp(abs(r.sub(surfaceRadius - 0.22)).div(-0.34)).mul(0.68);
    const outerSeal = aaLine(r.sub(surfaceRadius - 0.055), 0.024).mul(0.85)
      .add(aaLine(r.sub(surfaceRadius - 0.28), 0.010).mul(0.38));
    const centerRing = aaLine(r.sub(3.8), 0.011).mul(0.35);
    const inNorthSouth = smoothstep(gateRadius + 0.1, gateRadius - 1.1, abs(xz.y));
    const promenade = aaLine(abs(xz.x).sub(1.45), 0.010).mul(inNorthSouth).mul(0.28);
    const dashPhase = mod(abs(xz.x).sub(4.0), 1.6);
    const sideAxis = aaLine(xz.y, 0.018)
      .mul(smoothstep(1.02, 0.94, dashPhase))
      .mul(smoothstep(3.9, 4.2, abs(xz.x)))
      .mul(smoothstep(gateRadius - 0.3, gateRadius - 1.0, abs(xz.x)))
      .mul(0.24);
    const guides = rimGlow.add(outerSeal)
      .add(centerRing.add(promenade).add(sideAxis).mul(float(0.25).add(reveal.mul(0.55))));

    // Smooth translucent forcefield color: deep jewel glass -> luminous accent -> thin-film opal
    // -> crisp specular crest only on high peaks (avoids flat white wireframe clipping!).
    const bodySheen = glassShoulder.mul(0.68)
      .add(deepCushion.mul(0.42))
      .add(innerLip.mul(0.36))
      .add(plasmaSilk.mul(glassShoulder.mul(0.45).add(0.16)))
      .mul(energyCurrent)
      .mul(cellBreath);

    const fieldIntensity = bodySheen
      .mul(float(0.32).add(reveal.mul(0.76)).add(coreUnderfoot.mul(presence).mul(0.18)))
      .add(fresnel.mul(glassShoulder.mul(0.55).add(0.28)).mul(float(0.44).add(reveal.mul(0.58))))
      .add(playerBevel.mul(0.34));

    const ramp = clamp(fieldIntensity.mul(0.52), 0.0, 1.0);
    let glassCol: N = mix(color(deepGlass), color(midPrism), smoothstep(0.0, 0.55, ramp));
    glassCol = mix(glassCol, color(iridescence), thinFilmPhase.mul(fresnel.mul(0.55).add(0.22)).mul(0.55));
    glassCol = mix(glassCol, color(specularPearl), smoothstep(0.68, 1.0, ramp));

    const membraneLight = glassCol.mul(float(0.30).add(fieldIntensity.mul(0.68)));
    const seamSpec = color(specularPearl).mul(microSeam.mul(0.26).add(playerSpec.mul(0.42))).mul(float(0.28).add(reveal.mul(0.62)));
    const subLight = color(subLatticeTint).mul(subLattice.mul(0.75).add(subLattice.mul(reveal).mul(0.55)));
    const galaxyHighlight = hexColor(GEMINI_GALAXY_PALETTE.coreWarm).mul(galaxySpec).mul(float(0.34).add(reveal.mul(0.55)));
    const guideLight = mix(color(midPrism), color(specularPearl), 0.5).mul(min(guides, 1.0)).mul(float(0.38).add(reveal.mul(0.50)));

    const rgb = membraneLight.add(seamSpec).add(subLight).add(galaxyHighlight).add(guideLight);

    // Lush graduated forcefield opacity: plush frosted shoulders, translucent Fresnel sheen,
    // silky plasma veil across active underfoot region, and crystalline clear centers over the stars.
    const membraneAlphaProfile = clamp(
      glassShoulder.mul(0.64)
        .add(deepCushion.mul(0.22))
        .add(innerLip.mul(0.14))
        .add(microSeam.mul(0.10))
        .add(subLattice.mul(0.15))
        .add(plasmaSilk.mul(reveal.mul(0.16).add(0.04)))
        .add(fresnel.mul(0.24).mul(grazing.mul(0.75).add(0.25)))
        .add(0.06),
      0.0,
      1.0,
    );

    // Strictly honors both opacityDefault and opacityActive; setting both to 0 makes alpha === 0.
    const opacityLevel = mix(opacityDefault, opacityActive, reveal);
    const boundaryFade = float(1).sub(smoothstep(surfaceRadius - 0.03, surfaceRadius, r));
    const finalAlpha = clamp(
      opacityLevel.mul(clamp(membraneAlphaProfile.add(min(guides, 1.0).mul(0.42)), 0.0, 1.0)),
      0.0,
      1.0,
    ).mul(boundaryFade);

    return vec4(rgb, finalAlpha);
  })();

  material.colorNode = surface.rgb;
  material.opacityNode = surface.a;

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'Gemini prism forcefield floor';
  mesh.position.y = 0.004;
  mesh.renderOrder = 1;
  mesh.userData.glow = state;

  return {
    mesh,
    state,
    update(feet, dt) {
      followPlayerStrict(state, feet, dt);
      playerXZ.value.set(state.x, state.z);
      presence.value = state.presence;
      floorTime.value = state.elapsed;
    },
    setSettings(settings: WarpSettings) {
      opacityDefault.value = settings.opacityDefault;
      opacityActive.value = settings.opacityActive;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
