import * as THREE from 'three/webgpu';
import {
  Fn, TWO_PI, abs, cameraPosition, clamp, color, dot, exp, float, hash, length, max, min, mix,
  mx_noise_float, normalize, positionLocal, positionWorld, pow, sin, smoothstep, uniform,
  vec3, vec4,
} from 'three/tsl';
import { galaxyBasis, type GalaxyView } from '../../warpSky';
import { warpDefaults, type WarpSettings } from '../../warpTuning';
import type { GeminiFloorHandle } from './floorPrism';
import {
  GEMINI_FLOOR_MAX_RADIUS, GEMINI_GALAXY_PALETTE, aaLine, followPlayerStrict, hexColor,
  sampleHexLattice, v3, type GeminiPlayerFieldState, type N,
} from './shared';

/**
 * Variant 2 Floor — Woven Dual-Scale Hard-Light Forcefield.
 *
 * A bold architectural reinterpretation of the honeycomb forcefield:
 * large 0.76 m flat-top hex plates nested with fine 0.25 m interior micro-filigree along
 * their thick beveled skirts, dual-depth optical parallax conduits (-0.16 m and -0.34 m)
 * floating visibly below the walkable plane, flowing iridescent caustic energy veins along
 * the seams, and rich grazing Fresnel dispersion. Tracks the player instantaneously with
 * zero lag, zero circular ripples, zero whole-cell stepping, and strict r <= 14 m clipping.
 */
export function createAetherForcefieldFloor(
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

  // Liquid-plasma / iridescent hard-light forcefield palette (rich jewel tones + chromatic flow).
  const accentColor = new THREE.Color(accent);
  const deepMembrane = new THREE.Color('#091834').lerp(accentColor, 0.28);
  const midAether = new THREE.Color('#1f6fa8').lerp(accentColor, 0.64);
  const plasmaIridesce = new THREE.Color('#a476ff').lerp(accentColor, 0.36);
  const causticGold = new THREE.Color('#ffd3a8').lerp(accentColor, 0.38);
  const pearlSheen = new THREE.Color('#dff2ff').lerp(accentColor, 0.24);
  const deepConduitTint = new THREE.Color('#14355e').lerp(accentColor, 0.48);

  const galaxyLightDir = galaxyBasis(view).centre.clone().normalize();

  const material = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    side: THREE.DoubleSide,
    fog: false,
  });
  material.name = 'Gemini aether forcefield floor';

  const surface = Fn(() => {
    const xz = positionLocal.xz;
    const r = length(xz);
    const toPlayer = xz.sub(playerXZ);
    const playerDist = length(toPlayer);

    // Broad organic continuous reveal field anchored strictly at current player position (zero lag).
    const fieldCoord = vec3(xz.mul(0.24), floorTime.mul(0.10));
    const organicWarp = mx_noise_float(fieldCoord)
      .mul(0.78)
      .add(mx_noise_float(fieldCoord.mul(2.2).add(vec3(3.1, -2.4, 0.0))).mul(0.26))
      .mul(smoothstep(1.1, 4.8, playerDist));
    const broadReveal = float(1).sub(smoothstep(0.65, 7.0, playerDist.add(organicWarp)));
    const closeAura = float(1).sub(smoothstep(0.30, 3.0, playerDist));
    const reveal = broadReveal.mul(presence).toVar();

    // True world view vector for grazing Fresnel dispersion & dual-depth optical parallax.
    const viewVec = normalize(cameraPosition.sub(positionWorld));
    const viewY = max(abs(viewVec.y), 0.14);
    const grazing = float(1).sub(abs(viewVec.y)).max(0.0);

    // Sculpted large flat-top hex energy cells (0.82 m) with velvety translucent cushion borders
    // and curved optical-meniscus interiors — NO stark bright wireframe grid!
    const majorHex = sampleHexLattice(xz, 0.82, true);
    const majorEdge = majorHex.edgeDist;
    const velvetShoulder = exp(majorEdge.div(-0.185));
    const outerCushion = exp(majorEdge.div(-0.075));
    const meniscusRidge = exp(pow(majorEdge.sub(0.085).div(0.030), 2.0).negate());
    const hairlineSeam = aaLine(majorEdge, 0.008);

    // Continuous domain-warped liquid-plasma silk flowing smoothly across the entire membrane
    // (silky magnetic flux bands + iridescent energy caustics, never rings or cell steps!).
    const flowCoord = vec3(xz.mul(0.32), floorTime.mul(0.14));
    const warpA = mx_noise_float(flowCoord);
    const warpB = mx_noise_float(flowCoord.mul(1.65).add(vec3(warpA.mul(1.5), warpA.mul(-1.2), floorTime.mul(0.08))));
    const silkField = warpB.mul(0.5).add(0.5);
    const fluxRibbon = pow(float(1).sub(abs(warpB)).max(0.0), 3.0);
    const fineCurrent = pow(
      float(1).sub(abs(mx_noise_float(flowCoord.mul(3.1).add(vec3(warpB.mul(1.8), warpA.mul(-1.4), floorTime.mul(0.12)))))).max(0.0),
      3.8,
    );

    // Subtle interior woven micro-filigree tucked gently into the velvety shoulder (accented by flux).
    const microHex = sampleHexLattice(xz, 0.2733, false);
    const microWeave = exp(microHex.edgeDist.div(-0.060)).mul(0.65);
    const skirtZone = smoothstep(0.32, 0.05, majorEdge).mul(smoothstep(0.015, 0.07, majorEdge));
    const filigree = microWeave.mul(skirtZone).mul(silkField.mul(0.65).add(0.35));

    // Dual-depth recessed parallax energy conduits (-0.18 m and -0.38 m below the membrane)
    // slightly warped by the curved meniscus lens for tangible 3D forcefield depth!
    const lensRefract = majorHex.wallNormal.mul(velvetShoulder.mul(0.06));
    const invViewY = float(1.0).div(max(viewY, 0.25));
    const subXZ1 = xz.sub(viewVec.xz.mul(invViewY.mul(0.18))).add(lensRefract);
    const subHex1 = sampleHexLattice(subXZ1, 0.82, true);
    const subRim1 = exp(subHex1.edgeDist.div(-0.095)).mul(0.78);

    const subXZ2 = xz.sub(viewVec.xz.mul(invViewY.mul(0.38))).add(lensRefract.mul(1.5));
    const subHex2 = sampleHexLattice(subXZ2, 0.56, false);
    const subRim2 = exp(subHex2.edgeDist.div(-0.075)).mul(0.58);

    const centerAperture = smoothstep(0.04, 0.20, majorEdge);
    const depthConduits = subRim1.mul(0.58).add(subRim2.mul(0.45))
      .mul(centerAperture)
      .mul(float(0.32).add(reveal.mul(0.68)));

    // Gentle per-cell harmonic breath (smooth 8% luminance ebb, zero quantized switching).
    const plateKey = majorHex.cellCenter.x.add(64.0).mul(91.0).add(majorHex.cellCenter.y.add(64.0).mul(263.0));
    const plateBreath = sin(floorTime.mul(0.52).add(hash(plateKey).mul(TWO_PI))).mul(0.08).add(0.96);

    // Curved meniscus 3D normal perturbed softly by flowing plasma waves -> liquid-glass sheen!
    const waveGradX = mx_noise_float(flowCoord.mul(2.4).add(vec3(0.15, 0.0, 0.0))).sub(warpB);
    const waveGradZ = mx_noise_float(flowCoord.mul(2.4).add(vec3(0.0, 0.15, 0.0))).sub(warpB);
    const slope = smoothstep(0.45, 0.0, majorEdge).mul(0.56).add(outerCushion.mul(0.24));
    const bevelN = normalize(vec3(
      majorHex.wallNormal.x.mul(slope).add(waveGradX.mul(0.16)),
      float(1.0),
      majorHex.wallNormal.y.mul(slope).add(waveGradZ.mul(0.16)),
    ));
    const nDotV = abs(dot(viewVec, bevelN)).max(0.0);
    const fresnel = pow(float(1).sub(nDotV), 2.0);

    // Thin-film iridescent dispersion shifting smoothly with view angle & plasma silk!
    const iridShift = sin(nDotV.mul(5.8).add(silkField.mul(3.2)).sub(floorTime.mul(0.55))).mul(0.5).add(0.5);

    // Overhead galaxy warm reflection + player-centered meniscus specular gleam.
    const gDir = v3(galaxyLightDir);
    const halfG = normalize(gDir.add(viewVec));
    const galaxyGlint = pow(max(dot(bevelN, halfG), 0.0), 18.0).mul(slope.mul(1.45).add(0.22));

    const pLightDir = normalize(vec3(toPlayer.x.negate(), float(1.35), toPlayer.y.negate()));
    const halfP = normalize(pLightDir.add(viewVec));
    const playerSpec = pow(max(dot(bevelN, halfP), 0.0), 12.0).mul(reveal);
    const playerRim = max(dot(bevelN, pLightDir), 0.0).mul(velvetShoulder).mul(reveal);

    // Sculpted containment halo right inside radius 14 + ultra-subtle cardinal threshold dashes.
    const outerContainment = exp(abs(r.sub(surfaceRadius - 0.24)).div(-0.38)).mul(0.72)
      .add(aaLine(r.sub(surfaceRadius - 0.055), 0.025).mul(0.82))
      .add(aaLine(r.sub(surfaceRadius - 0.34), 0.010).mul(0.36));
    const hubRing = aaLine(r.sub(4.2), 0.010).mul(0.26);
    const dashX = sin(abs(xz.x).mul(3.4)).mul(0.5).add(0.5);
    const dashZ = sin(abs(xz.y).mul(3.4)).mul(0.5).add(0.5);
    const axisX = aaLine(xz.y, 0.013)
      .mul(smoothstep(0.50, 0.76, dashX))
      .mul(smoothstep(5.6, 6.4, abs(xz.x)))
      .mul(smoothstep(gateRadius - 0.3, gateRadius - 1.2, abs(xz.x)))
      .mul(0.20);
    const axisZ = aaLine(xz.x, 0.013)
      .mul(smoothstep(0.50, 0.76, dashZ))
      .mul(smoothstep(5.6, 6.4, abs(xz.y)))
      .mul(smoothstep(gateRadius - 0.3, gateRadius - 1.2, abs(xz.y)))
      .mul(0.20);
    const guides = outerContainment.add(hubRing.add(axisX).add(axisZ).mul(float(0.24).add(reveal.mul(0.48))));

    // Smooth energy synthesis: liquid plasma silk + velvety hex cushions + iridescent caustics
    // (NO stark white wireframe outlines!).
    const bodyEnergy = velvetShoulder.mul(0.62)
      .add(outerCushion.mul(0.36))
      .add(meniscusRidge.mul(0.38))
      .add(filigree.mul(0.34))
      .add(silkField.mul(0.22))
      .mul(plateBreath);

    const causticVeins = fluxRibbon.mul(velvetShoulder.mul(0.68).add(0.28))
      .add(fineCurrent.mul(velvetShoulder.mul(0.60).add(filigree.mul(0.50))));

    const strength = bodyEnergy
      .mul(float(0.24).add(reveal.mul(0.54)).add(closeAura.mul(presence).mul(0.12)))
      .add(causticVeins.mul(float(0.32).add(reveal.mul(0.56))))
      .add(fresnel.mul(velvetShoulder.mul(0.45).add(0.24)).mul(float(0.38).add(reveal.mul(0.44))))
      .add(playerRim.mul(0.24));

    const tRamp = clamp(strength.mul(0.52), 0.0, 1.0);
    let col: N = mix(color(deepMembrane), color(midAether), smoothstep(0.0, 0.54, tRamp));
    col = mix(col, color(plasmaIridesce), iridShift.mul(fresnel.mul(0.65).add(0.28)).mul(0.68));
    col = mix(col, color(pearlSheen), smoothstep(0.76, 1.0, tRamp));

    const rgb = col.mul(float(0.26).add(strength.mul(0.54)))
      .add(mix(color(plasmaIridesce), color(causticGold), iridShift).mul(causticVeins).mul(float(0.28).add(reveal.mul(0.54))))
      .add(color(pearlSheen).mul(hairlineSeam.mul(0.16).add(playerSpec.mul(0.34))).mul(float(0.22).add(reveal.mul(0.48))))
      .add(color(deepConduitTint).mul(depthConduits).mul(float(0.70).add(reveal.mul(0.52))))
      .add(hexColor(GEMINI_GALAXY_PALETTE.coreWarm).mul(galaxyGlint).mul(float(0.32).add(reveal.mul(0.48))))
      .add(mix(color(midAether), color(pearlSheen), 0.45).mul(min(guides, 1.0)).mul(float(0.32).add(reveal.mul(0.42))));

    // Smooth translucent forcefield opacity: plush frosted cushions & flowing plasma veil,
    // grazing Fresnel solidity, and clear star-revealing meniscus centers.
    const cellAlphaProfile = clamp(
      velvetShoulder.mul(0.62)
        .add(outerCushion.mul(0.20))
        .add(meniscusRidge.mul(0.14))
        .add(hairlineSeam.mul(0.08))
        .add(filigree.mul(0.18))
        .add(causticVeins.mul(0.18))
        .add(depthConduits.mul(0.18))
        .add(fresnel.mul(0.26).mul(grazing.mul(0.75).add(0.25)))
        .add(0.055),
      0.0,
      1.0,
    );

    const opacityLevel = mix(opacityDefault, opacityActive, reveal);
    const boundaryFade = float(1).sub(smoothstep(surfaceRadius - 0.03, surfaceRadius, r));
    const finalAlpha = clamp(
      opacityLevel.mul(clamp(cellAlphaProfile.add(min(guides, 1.0).mul(0.44)), 0.0, 1.0)),
      0.0,
      1.0,
    ).mul(boundaryFade);

    return vec4(rgb, finalAlpha);
  })();

  material.colorNode = surface.rgb;
  material.opacityNode = surface.a;

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'Gemini aether forcefield floor';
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
