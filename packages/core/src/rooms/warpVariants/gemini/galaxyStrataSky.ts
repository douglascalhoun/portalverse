import * as THREE from 'three/webgpu';
import {
  Fn, If, cameraPosition, cos, dot, exp, float, hash, instanceIndex, length, max, mix,
  normalWorldGeometry, normalize, pow, select, sin, smoothstep, texture, uv, varying, vec2, vec3,
} from 'three/tsl';
import { galaxyBasis, type GalaxyView } from '../../warpSky';
import type { GalaxyAtlasTextures } from './galaxyAtlas';
import { buildInfiniteStarfieldNode } from './starfield';
import {
  GEMINI_GALAXY_PALETTE, createOwnedSpriteQuadGeometry, hexColor, v3, type N,
} from './shared';

/** Grand angular scale (~72 degrees across major axis) for majestic overhead sweep. */
const STRATA_GALAXY_RADIUS = 0.68;

/**
 * Distinct angular speeds per stratum (radians per clock unit; clock is already multiplied
 * by the live galaxySpeed slider, default 6x). Combined with Keplerian inner shear, each
 * layer visibly glides across the others within seconds while staying stately at 6x.
 */
export const PRISM_STRATA_RATES = {
  outerHalo: 0.0022,
  coreArms: 0.0048,
  dustLanes: 0.0084,
  starburst: 0.0126,
  foregroundCloud: 0.0155,
} as const;

/** Rotates 2D galactic coordinates with smooth Keplerian inner differential shear. */
function rotateKepler(p: N, baseRate: number, innerShear: number, clock: N): N {
  const r = length(p);
  const angle = clock.mul(baseRate).mul(float(1.0).add(float(innerShear).div(r.add(0.34))));
  const c = cos(angle);
  const s = sin(angle);
  return vec2(p.x.mul(c).sub(p.y.mul(s)), p.x.mul(s).add(p.y.mul(c)));
}

/**
 * Intersects a parallax-shifted view ray with an inclined galactic stratum plane at virtual
 * distance `depth` along `basis.centre`, returning normalized disk coordinates `p` (|p| <= 1).
 */
function intersectStratum(
  rayOrigin: N,
  dir: N,
  centreNode: N,
  normalNode: N,
  uNode: N,
  vNode: N,
  depth: number,
  radiusScale = 1.0,
): N {
  const planeCenter = centreNode.mul(depth);
  const facing = max(dot(dir, normalNode), 0.035);
  const t = dot(planeCenter.sub(rayOrigin), normalNode).div(facing);
  const hit = rayOrigin.add(dir.mul(t)).sub(planeCenter);
  return vec2(dot(hit, uNode), dot(hit, vNode)).div(STRATA_GALAXY_RADIUS * depth * radiusScale);
}

/**
 * Builds the Variant 1 `backgroundNode`: crisp static infinite stars above and below, plus
 * a colossal 4-strata ray-parallax NGC 4536 spiral galaxy whose layers sit at staggered
 * depths (`D = 1.62, 1.05, 0.78, 0.62`), shift with `cameraPosition` as the player walks,
 * and rotate differentially with Beer-Lambert mahogany dust absorption over the warm core.
 */
export function createPrismStrataSkyNode(
  view: GalaxyView,
  clock: N,
  atlas: GalaxyAtlasTextures,
): N {
  const basis = galaxyBasis(view);
  const P = GEMINI_GALAXY_PALETTE;
  const centreNode = v3(basis.centre);
  const normalNode = v3(basis.normal);
  const uNode = v3(basis.u);
  const vNode = v3(basis.v);
  const minorNode = v3(basis.minor);

  return Fn(() => {
    const dir = normalize(normalWorldGeometry).toVar();
    const baseSky = buildInfiniteStarfieldNode(dir, view).toVar();

    // Soft-clamped camera translation yields unmistakable 3D walk-across parallax while
    // staying gracefully bounded for distant virtual portal cameras.
    const camDist = length(cameraPosition);
    const softCam = cameraPosition.div(camDist.div(24.0).add(1.0));
    const rayOrigin = softCam.div(78.0).toVar();

    const facing = dot(dir, normalNode);
    // Quick footprint test on the mid-plane before sampling any galaxy strata textures.
    const midP = intersectStratum(rayOrigin, dir, centreNode, normalNode, uNode, vNode, 1.04, 1.0).toVar();
    const midR = length(midP).toVar();

    const galaxyLight = vec3(0.0).toVar();
    const galaxyTrans = vec3(1.0).toVar();

    If(facing.greaterThan(0.025).and(midR.lessThan(1.32)), () => {
      // Stratum 0 (Deepest, slowest): sweeping outer flocculent halo & sapphire-mauve arms.
      const pHalo = intersectStratum(rayOrigin, dir, centreNode, normalNode, uNode, vNode, 1.65, 1.18);
      const rHalo = length(pHalo);
      const rotHalo = rotateKepler(pHalo, PRISM_STRATA_RATES.outerHalo, 0.22, clock);
      const uvHalo = rotHalo.mul(0.5).add(0.5);
      const haloSample = texture(atlas.diskTexture, uvHalo);
      const haloMask = smoothstep(1.02, 0.72, rHalo);
      const outerHaloLight = hexColor(P.armDeep)
        .mul(haloSample.r.mul(0.52))
        .add(hexColor(P.oldDisk).mul(haloSample.g.mul(0.22)))
        .mul(haloMask);

      // Stratum 1 (Mid-plane): blazing cream-peach starburst nucleus, tilted bar & main arms.
      const rotCore = rotateKepler(midP, PRISM_STRATA_RATES.coreArms, 0.46, clock);
      const uvCore = rotCore.mul(0.5).add(0.5);
      const coreSample = texture(atlas.diskTexture, uvCore);
      const coreMask = smoothstep(1.02, 0.76, midR);

      // Analytic sharp starburst nucleus + richly saturated warm peach-apricot bulge.
      const nucleus = exp(midR.div(-0.009)).mul(5.8).add(exp(midR.div(-0.032)).mul(1.45));
      const innerBulge = exp(midR.div(-0.10)).mul(0.55).add(coreSample.g.mul(0.85));
      const youngArms = coreSample.r.mul(smoothstep(0.06, 0.22, midR)).mul(0.95);

      const midPlaneLight = hexColor(P.nucleus).mul(nucleus)
        .add(hexColor(P.coreWarm).mul(innerBulge.mul(0.75)))
        .add(hexColor(P.bulge).mul(coreSample.g.mul(0.52)))
        .add(hexColor(P.armBright).mul(youngArms))
        .add(hexColor(P.armDeep).mul(coreSample.r.mul(0.32)))
        .add(hexColor(P.oldDisk).mul(coreSample.r.mul(0.16)))
        .mul(coreMask);

      // Stratum 2 (Foreground closer plane, brisker rotation): mahogany dark dust canyons &
      // curling core tendrils physically gliding across the warm starburst bulge and blue arms!
      const pDust = intersectStratum(rayOrigin, dir, centreNode, normalNode, uNode, vNode, 0.76, 1.0);
      const rDust = length(pDust);
      const rotDust = rotateKepler(pDust, PRISM_STRATA_RATES.dustLanes, 0.58, clock);
      const uvDust = rotDust.mul(0.5).add(0.5);
      const dustSample = texture(atlas.dustTexture, uvDust);
      const dustMask = smoothstep(1.0, 0.74, rDust);

      // Near side of the tilted disk silhouettes the peach bulge most dramatically (as in Hubble NGC 4536).
      const hitDust = rayOrigin
        .add(dir.mul(dot(centreNode.mul(0.76).sub(rayOrigin), normalNode).div(max(facing, 0.035))))
        .sub(centreNode.mul(0.76));
      const across = dot(hitDust, minorNode).div(STRATA_GALAXY_RADIUS * 0.76);
      const nearSide = smoothstep(-0.06, 0.14, across.mul(basis.nearSide));

      const grain = dustSample.a.mul(0.42).add(0.80);
      const tau = dustSample.r.mul(2.35)
        .add(dustSample.g.mul(2.65).mul(nearSide.mul(0.75).add(0.55)))
        .add(dustSample.b.mul(1.18))
        .mul(grain)
        .mul(dustMask)
        .toVar();

      // Wavelength-dependent Beer-Lambert extinction: blue absorbed ~3x faster than red -> rich brown!
      const transmit = exp(vec3(tau.mul(-0.42), tau.mul(-0.86), tau.mul(-1.44))).toVar();
      // Subtle warm forward-scattered dust rim glow around the blazing central furnace.
      const backlitDust = hexColor(P.dustRim)
        .mul(tau.mul(0.24).min(0.48))
        .mul(exp(rDust.div(-0.20)))
        .mul(dustMask);

      // Stratum 3 (Closest elevated plane, fastest drift): sparkling young blue-white OB clusters
      // & sparse vivid rose-pink HII starburst blossoms floating above the dust plane!
      const pKnots = intersectStratum(rayOrigin, dir, centreNode, normalNode, uNode, vNode, 0.60, 1.04);
      const rKnots = length(pKnots);
      const rotKnots = rotateKepler(pKnots, PRISM_STRATA_RATES.starburst, 0.36, clock);
      const uvKnots = rotKnots.mul(0.5).add(0.5);
      const knotSample = texture(atlas.diskTexture, uvKnots);
      const knotMask = smoothstep(1.0, 0.74, rKnots);

      const obLight = mix(hexColor(P.armBright), hexColor(P.obCluster), smoothstep(0.2, 0.8, knotSample.b))
        .mul(pow(knotSample.b, 1.3).mul(1.45));
      const hiiLight = mix(hexColor(P.hiiHalo), hexColor(P.hiiCore), smoothstep(0.25, 0.85, knotSample.a))
        .mul(pow(knotSample.a, 1.2).mul(2.25));
      const elevatedClusters = obLight.add(hiiLight).mul(knotMask);

      const occludedBase = outerHaloLight.add(midPlaneLight).mul(transmit).add(backlitDust);
      galaxyLight.assign(occludedBase.add(elevatedClusters.mul(transmit.sqrt().mul(0.50).add(0.50))));
      // Dust lanes subtly dim background stars behind the galaxy just like real dark nebulae.
      galaxyTrans.assign(mix(vec3(1.0), transmit, smoothstep(0.05, 0.35, tau).mul(0.78)));
    });

    const combined = baseSky.mul(galaxyTrans).add(galaxyLight);
    return combined.min(vec3(24.0));
  })();
}

/**
 * Adds a lightweight 3D elevated volumetric OB-cluster & HII nebula sparkle swarm in `root`
 * hovering along the galaxy plane (`D ≈ 86 m`, strictly `y > 20 m`, `dist < 160 m < cameraFar`)
 * for crisp foreground parallax depth on top of the 4-strata parallax sky.
 */
export function createForegroundClusterVeil(
  view: GalaxyView,
  clock: N,
): { sprite: THREE.Sprite; dispose(): void } {
  const basis = galaxyBasis(view);
  const P = GEMINI_GALAXY_PALETTE;
  const count = 900;

  const geometry = createOwnedSpriteQuadGeometry();
  const material = new THREE.SpriteNodeMaterial({
    transparent: true,
    depthTest: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  material.name = 'Gemini prism foreground starburst veil';

  const vColor = varying(vec3(1, 1, 1), 'v_geminiPrismCloudCol');
  const vAlpha = varying(float(1), 'v_geminiPrismCloudAlpha');

  const centerPos = basis.centre.clone().multiplyScalar(86);
  const diskRadius = 48;
  const diskThickness = 7.5;

  const cNode = v3(centerPos);
  const uNode = v3(basis.u);
  const vNode = v3(basis.v);
  const nNode = v3(basis.normal);

  material.positionNode = Fn(() => {
    const id = instanceIndex.toFloat();
    const h0 = hash(id.mul(13.7).add(1.1));
    const h1 = hash(id.mul(29.3).add(7.4));
    const h2 = hash(id.mul(47.1).add(19.2));
    const h3 = hash(id.mul(71.9).add(43.8));
    const h4 = hash(id.mul(97.3).add(61.5));

    // Radial distribution along the 2 grand-design arms + inner circumnuclear starburst ring.
    const isRing = h4.lessThan(0.14);
    const armR = pow(h0, 0.78).mul(0.84).add(0.10);
    const rNorm = select(isRing, float(0.075).add(h0.sub(0.5).mul(0.045)), armR);

    const armIdx = instanceIndex.mod(2).toFloat();
    const baseSpiral = armIdx.mul(Math.PI)
      .add(rNorm.add(0.032).log().mul(3.05))
      .add(h1.sub(0.5).mul(0.72));

    // Smooth Keplerian drift matching the strata winding direction, driven directly by `clock`.
    const drift = clock.mul(PRISM_STRATA_RATES.foregroundCloud).mul(float(1.0).add(float(0.45).div(rNorm.add(0.32))));
    const theta = baseSpiral.sub(drift);

    const radialJitter = h2.sub(0.5).mul(0.14).mul(rNorm);
    const rr = rNorm.add(radialJitter).mul(diskRadius);
    const localX = cos(theta).mul(rr);
    const localY = sin(theta).mul(rr);
    // Volumetric height spread perpendicular to the inclined galactic disk.
    const heightZ = h3.sub(0.5).mul(2.0).mul(diskThickness).mul(float(1.15).sub(rNorm.mul(0.55)));

    // Palette: mostly soft blue-white OB clusters, sparse rose-pink HII knots, warm core glow.
    const isPink = h4.greaterThan(0.84);
    const isWarm = rNorm.lessThan(0.19);
    const col = select(
      isWarm,
      mix(hexColor(P.coreWarm), hexColor(P.hiiCore), select(isPink, float(0.72), float(0.12))),
      select(isPink, hexColor(P.hiiCore), mix(hexColor(P.armBright), hexColor(P.obCluster), h2)),
    );
    vColor.assign(col);
    const fade = smoothstep(0.98, 0.58, rNorm).mul(h1.mul(0.55).add(0.38));
    vAlpha.assign(fade.mul(select(isPink, float(0.40), float(0.24))));

    return cNode
      .add(uNode.mul(localX))
      .add(vNode.mul(localY))
      .add(nNode.mul(heightZ));
  })();

  material.scaleNode = Fn(() => {
    const id = instanceIndex.toFloat();
    const s = pow(hash(id.mul(53.1).add(11.3)), 2.0).mul(1.05).add(0.28);
    return vec2(s, s);
  })();

  material.colorNode = Fn(() => {
    // Filled soft Gaussian cloud glow (never hollow rings).
    const d = length(uv().sub(0.5)).mul(2.0);
    const soft = exp(d.mul(d).mul(-3.8)).mul(smoothstep(1.0, 0.32, d));
    const hotCore = exp(d.mul(d).mul(-16.0)).mul(0.65);
    return vColor.mul(soft.add(hotCore)).mul(vAlpha);
  })();
  material.opacityNode = float(1.0);

  const sprite = new THREE.Sprite(material);
  sprite.geometry = geometry;
  sprite.count = count;
  sprite.name = 'Gemini prism foreground starburst veil';
  sprite.frustumCulled = false;
  sprite.renderOrder = -2;
  sprite.raycast = () => {};

  return {
    sprite,
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
