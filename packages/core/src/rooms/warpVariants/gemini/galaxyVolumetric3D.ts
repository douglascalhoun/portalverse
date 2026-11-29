import * as THREE from 'three/webgpu';
import {
  Fn, cos, exp, float, hash, instanceIndex, length, mix, normalWorldGeometry, normalize,
  pow, select, sin, smoothstep, texture, uv, varying, vec2, vec3,
} from 'three/tsl';
import { galaxyBasis, type GalaxyView } from '../../warpSky';
import type { GalaxyAtlasTextures } from './galaxyAtlas';
import { buildInfiniteStarfieldNode } from './starfield';
import {
  GEMINI_GALAXY_PALETTE, createOwnedSpriteQuadGeometry, hexColor, v3, type N,
} from './shared';

/**
 * Distinct angular velocities per physically separated 3D galaxy deck (rad per clock unit;
 * `clock` is already speed-integrated by the parent at default 6x).
 */
export const AETHER_DECK_RATES = {
  outerHalo: 0.0024,
  coreArms: 0.0054,
  dustPlane: 0.0092,
  starburstDeck: 0.0132,
  vortexSprites: 0.0165,
} as const;

/**
 * Physical 3D deck distances & radii.
 * Sized so all vertices remain safely within `cameraFar = 200 m` (mobile-lite profile) from
 * anywhere on the 14 m disc, and stay well above eye height (`y > 17 m`) for all three
 * warp junction views.
 */
export const AETHER_DECK_LAYOUT = {
  outerHalo: { distance: 98, radius: 64, renderOrder: -6 },
  coreArms: { distance: 87, radius: 56, renderOrder: -5 },
  dustPlane: { distance: 76, radius: 48, renderOrder: -4 },
  starburstDeck: { distance: 67, radius: 41, renderOrder: -3 },
  vortexSprites: { distance: 78, radius: 48, thickness: 10.5, renderOrder: -2 },
} as const;

export interface VolumetricGalaxyRig {
  group: THREE.Group;
  backgroundNode: N;
  dispose(): void;
}

/** Rotates centered plane coordinates `p` (`-1..1`) with smooth Keplerian inner shear. */
function rotateDiskUV(p: N, rate: number, shear: number, clock: N): N {
  const r = length(p);
  const angle = clock.mul(rate).mul(float(1.0).add(float(shear).div(r.add(0.32))));
  const c = cos(angle);
  const s = sin(angle);
  return vec2(p.x.mul(c).sub(p.y.mul(s)), p.x.mul(s).add(p.y.mul(c)));
}

/** Builds a transform matrix placing a local XY plane onto the galaxy basis at `distance`. */
function orientGalaxyPlane(mesh: THREE.Mesh, view: GalaxyView, distance: number): void {
  const basis = galaxyBasis(view);
  mesh.position.copy(basis.centre).multiplyScalar(distance);
  // Local +X -> u, local +Y -> v, local +Z -> normal.
  const rot = new THREE.Matrix4().makeBasis(basis.u, basis.v, basis.normal);
  mesh.quaternion.setFromRotationMatrix(rot);
}

/**
 * Variant 2 Galaxy — Physically Stacked 5-Deck 3D Volumetric NGC 4536 Sculpture.
 *
 * Unlike Variant 1 (where the galaxy lives in `backgroundNode`), Variant 2 places the
 * entire multi-layered NGC 4536 galaxy in true 3D space inside `root` over a pure infinite
 * static starfield `backgroundNode`:
 *
 *  - Deck 0 (104 m): Deep sweeping outer flocculent spiral halo (AdditiveBlending)
 *  - Deck 1 ( 93 m): Blazing cream-peach barred starburst core & main spiral arms (Additive)
 *  - Deck 2 ( 82 m): Physical foreground mahogany dust canyon plane using exact WebGPU
 *                    CustomBlending (ZeroFactor, SrcColorFactor) Beer-Lambert reddening!
 *  - Deck 3 ( 73 m): Elevated blue-white OB clusters & vivid pink HII starburst nebulae
 *  - Deck 4 (70-98 m): 3,000-cloud 3D volumetric swirling luminous star-stream & nebula
 *                      Sprite swarm (Bruno 16-galaxy-final inspired GPU spiral architecture,
 *                      transformed into filled soft volumetric clouds with 3D thickness)
 *
 * Walking across the 28 m room creates dramatic real 3D stereo parallax across the 31 m
 * depth span between decks, while distinct angular rates + Keplerian shear make the cosmos
 * vividly alive at default speed 6x.
 */
export function createVolumetric3DGalaxy(
  view: GalaxyView,
  clock: N,
  atlas: GalaxyAtlasTextures,
): VolumetricGalaxyRig {
  const basis = galaxyBasis(view);
  const P = GEMINI_GALAXY_PALETTE;
  const group = new THREE.Group();
  group.name = 'Gemini aether 3D volumetric galaxy';

  const disposables: Array<{ dispose(): void }> = [];

  // Pure static crisp infinite starfield in backgroundNode (zero galaxy work at infinity).
  const backgroundNode = Fn(() => {
    const dir = normalize(normalWorldGeometry).toVar();
    return buildInfiniteStarfieldNode(dir, view).min(vec3(24.0));
  })();

  const makeDeck = (
    name: string,
    layout: { distance: number; radius: number; renderOrder: number },
    material: THREE.MeshBasicNodeMaterial,
  ): THREE.Mesh => {
    // Circular deck eliminates wasted corner overdraw and keeps every vertex strictly inside cameraFar.
    const geometry = new THREE.CircleGeometry(layout.radius, 64);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    orientGalaxyPlane(mesh, view, layout.distance);
    mesh.renderOrder = layout.renderOrder;
    mesh.raycast = () => {};
    group.add(mesh);
    disposables.push(geometry, material);
    return mesh;
  };

  // --- Deck 0: Deep Outer Spiral Halo (104 m, slowest drift) ---
  {
    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthTest: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      fog: false,
    });
    mat.name = 'Gemini aether deck 0 outer halo';
    mat.colorNode = Fn(() => {
      const p = uv().mul(2.0).sub(1.0);
      const r = length(p);
      const rot = rotateDiskUV(p, AETHER_DECK_RATES.outerHalo, 0.24, clock);
      const sample = texture(atlas.diskTexture, rot.mul(0.5).add(0.5));
      const mask = smoothstep(0.98, 0.62, r);
      const halo = hexColor(P.armDeep).mul(sample.r.mul(0.56))
        .add(hexColor(P.oldDisk).mul(sample.g.mul(0.22)))
        .add(hexColor(P.armBright).mul(sample.b.mul(0.18)));
      return halo.mul(mask);
    })();
    mat.opacityNode = float(1.0);
    makeDeck('Gemini aether deck 0 outer halo', AETHER_DECK_LAYOUT.outerHalo, mat);
  }

  // --- Deck 1: Starburst Bar, Cream-Peach Bulge & Primary Spiral Arms (87 m) ---
  {
    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthTest: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      fog: false,
    });
    mat.name = 'Gemini aether deck 1 core arms';
    mat.colorNode = Fn(() => {
      const p = uv().mul(2.0).sub(1.0);
      const r = length(p);
      const rot = rotateDiskUV(p, AETHER_DECK_RATES.coreArms, 0.48, clock);
      const sample = texture(atlas.diskTexture, rot.mul(0.5).add(0.5));
      const mask = smoothstep(0.98, 0.68, r);

      const nucleus = exp(r.div(-0.010)).mul(5.8).add(exp(r.div(-0.034)).mul(1.55));
      const bulge = exp(r.div(-0.10)).mul(0.56).add(sample.g.mul(0.88));
      const arms = sample.r.mul(smoothstep(0.05, 0.20, r)).mul(0.92);

      return hexColor(P.nucleus).mul(nucleus)
        .add(hexColor(P.coreWarm).mul(bulge.mul(0.78)))
        .add(hexColor(P.bulge).mul(sample.g.mul(0.50)))
        .add(hexColor(P.armBright).mul(arms))
        .add(hexColor(P.armDeep).mul(sample.r.mul(0.32)))
        .add(hexColor(P.oldDisk).mul(sample.r.mul(0.16)))
        .mul(mask);
    })();
    mat.opacityNode = float(1.0);
    makeDeck('Gemini aether deck 1 core arms', AETHER_DECK_LAYOUT.coreArms, mat);
  }

  // --- Deck 2: Physical Foreground Mahogany Dust Absorption Plane (76 m) ---
  // Uses exact Beer-Lambert multiplicative blending (`dst * transmittance`) so clear space is
  // `(1, 1, 1)` (zero edge artifacts) while dense filaments absorb blue 3x faster than red!
  {
    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthTest: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.ZeroFactor,
      blendDst: THREE.SrcColorFactor,
      blendEquationAlpha: THREE.AddEquation,
      blendSrcAlpha: THREE.ZeroFactor,
      blendDstAlpha: THREE.OneFactor,
      side: THREE.DoubleSide,
      fog: false,
    });
    mat.name = 'Gemini aether deck 2 mahogany dust';

    // Project minor axis into disk (u, v) plane to emphasize near-side bulge silhouetting.
    const minorU = basis.minor.dot(basis.u) * basis.nearSide;
    const minorV = basis.minor.dot(basis.v) * basis.nearSide;

    mat.colorNode = Fn(() => {
      const p = uv().mul(2.0).sub(1.0);
      const r = length(p);
      const rot = rotateDiskUV(p, AETHER_DECK_RATES.dustPlane, 0.62, clock);
      const sample = texture(atlas.dustTexture, rot.mul(0.5).add(0.5));
      const mask = smoothstep(0.96, 0.62, r);

      const across = p.x.mul(minorU).add(p.y.mul(minorV));
      const nearSide = smoothstep(-0.08, 0.16, across);
      const grain = sample.a.mul(0.45).add(0.80);

      const tau = sample.r.mul(2.45)
        .add(sample.g.mul(2.75).mul(nearSide.mul(0.75).add(0.55)))
        .add(sample.b.mul(1.22))
        .mul(grain)
        .mul(mask);

      return exp(vec3(tau.mul(-0.42), tau.mul(-0.88), tau.mul(-1.46)));
    })();
    mat.opacityNode = float(1.0);
    makeDeck('Gemini aether deck 2 mahogany dust', AETHER_DECK_LAYOUT.dustPlane, mat);
  }

  // --- Deck 3: Elevated Young OB-Star Clouds & Rose-Pink HII Blossoms (67 m) ---
  {
    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthTest: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      fog: false,
    });
    mat.name = 'Gemini aether deck 3 starburst knots';
    mat.colorNode = Fn(() => {
      const p = uv().mul(2.0).sub(1.0);
      const r = length(p);
      const rot = rotateDiskUV(p, AETHER_DECK_RATES.starburstDeck, 0.40, clock);
      const sample = texture(atlas.diskTexture, rot.mul(0.5).add(0.5));
      const mask = smoothstep(0.96, 0.64, r);

      const obClusters = mix(hexColor(P.armBright), hexColor(P.obCluster), smoothstep(0.2, 0.8, sample.b))
        .mul(pow(sample.b, 1.35).mul(1.15));
      const hiiNebulae = mix(hexColor(P.hiiHalo), hexColor(P.hiiCore), smoothstep(0.22, 0.82, sample.a))
        .mul(pow(sample.a, 1.2).mul(2.05));
      // Warm backlit dust-core glow subtly lifts the circumnuclear ring above the dust plane.
      const ringGlow = hexColor(P.dustRim).mul(exp(pow(r.sub(0.075).div(0.036), 2.0).negate())).mul(0.24);

      return obClusters.add(hiiNebulae).add(ringGlow).mul(mask);
    })();
    mat.opacityNode = float(1.0);
    makeDeck('Gemini aether deck 3 starburst knots', AETHER_DECK_LAYOUT.starburstDeck, mat);
  }

  // --- Deck 4: 3D Volumetric Swirling Luminous Star-Stream & Nebula Cloud Swarm ---
  // Inspired by Bruno Simon's 16-galaxy-final GPU instanced SpriteNodeMaterial, elevated into
  // shimmering resolved 3D star-cluster points & ultra-soft gossamer nebula wisps in full 3D depth.
  {
    const count = 3000;
    const spriteGeometry = createOwnedSpriteQuadGeometry();
    const spriteMaterial = new THREE.SpriteNodeMaterial({
      transparent: true,
      depthTest: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    spriteMaterial.name = 'Gemini aether 3D volumetric star streams';

    const vCol = varying(vec3(1, 1, 1), 'v_geminiAetherCol');
    const vIntensity = varying(float(1), 'v_geminiAetherInt');
    const vSoftness = varying(float(1), 'v_geminiAetherSoft');

    const centerPos = basis.centre.clone().multiplyScalar(AETHER_DECK_LAYOUT.vortexSprites.distance);
    const cNode = v3(centerPos);
    const uNode = v3(basis.u);
    const vNode = v3(basis.v);
    const nNode = v3(basis.normal);

    spriteMaterial.positionNode = Fn(() => {
      const id = instanceIndex.toFloat();
      const h0 = hash(id.mul(17.3).add(3.1));
      const h1 = hash(id.mul(31.7).add(11.9));
      const h2 = hash(id.mul(59.1).add(23.4));
      const h3 = hash(id.mul(83.9).add(41.7));
      const h4 = hash(id.mul(109.3).add(73.2));
      const h5 = hash(id.mul(137.1).add(91.6));

      // Two population roles: soft volumetric arm/nebula puffs vs crisp bright OB/HII sparkles.
      const isNebulaPuff = h5.lessThan(0.30);
      const isRing = h4.lessThan(0.14);

      const armR = pow(h0, 0.80).mul(0.86).add(0.08);
      const rNorm = select(isRing, float(0.072).add(h0.sub(0.5).mul(0.048)), armR);

      // Two dominant logarithmic arms + subtle secondary spurs matching the atlas pitch (3.05).
      const branchIdx = instanceIndex.mod(4).toFloat();
      const isMainBranch = branchIdx.lessThan(2.0);
      const branchOffset = select(
        isMainBranch,
        branchIdx.mul(Math.PI),
        branchIdx.sub(2.0).mul(Math.PI).add(1.48),
      );
      const spreadScale = select(isMainBranch, float(0.68), float(0.95));
      const baseAngle = branchOffset
        .add(rNorm.add(0.032).log().mul(3.05))
        .add(h1.sub(0.5).mul(spreadScale));

      // Distinct brisk Keplerian angular velocity driven directly by integrated `clock`.
      const layerSpeed = select(isNebulaPuff, float(0.0112), float(AETHER_DECK_RATES.vortexSprites));
      const shear = float(1.0).add(float(0.55).div(rNorm.add(0.28)));
      const theta = baseAngle.sub(clock.mul(layerSpeed).mul(shear));

      const radialJitter = h2.sub(0.5).mul(0.16).mul(rNorm);
      const rr = rNorm.add(radialJitter).mul(AETHER_DECK_LAYOUT.vortexSprites.radius);
      const localX = cos(theta).mul(rr);
      const localY = sin(theta).mul(rr);

      // Full 3D vertical thickness perpendicular to the tilted galactic plane (+-11 m).
      const thickness = AETHER_DECK_LAYOUT.vortexSprites.thickness;
      const heightSpread = h3.sub(0.5).mul(2.0).mul(thickness).mul(float(1.18).sub(rNorm.mul(0.52)));

      // Observational NGC 4536 color assignment: warm peach core, blue-white OB arms, sparse pink HII.
      const isPink = h4.greaterThan(0.84);
      const isCore = rNorm.lessThan(0.21);
      const col = select(
        isCore,
        mix(hexColor(P.coreWarm), hexColor(P.hiiCore), select(isPink, float(0.65), float(0.10))),
        select(
          isPink,
          mix(hexColor(P.hiiHalo), hexColor(P.hiiCore), h2),
          mix(hexColor(P.armDeep), hexColor(P.obCluster), h2.mul(0.65).add(select(isNebulaPuff, float(0.0), float(0.35)))),
        ),
      );
      vCol.assign(col);

      const radialFade = smoothstep(0.98, 0.56, rNorm);
      const baseAlpha = select(isNebulaPuff, float(0.026), select(isPink, float(0.42), float(0.28)));
      vIntensity.assign(radialFade.mul(baseAlpha).mul(h1.mul(0.55).add(0.45)));
      vSoftness.assign(select(isNebulaPuff, float(0.0), float(1.0)));

      return cNode
        .add(uNode.mul(localX))
        .add(vNode.mul(localY))
        .add(nNode.mul(heightSpread));
    })();

    spriteMaterial.scaleNode = Fn(() => {
      const id = instanceIndex.toFloat();
      const isNebulaPuff = hash(id.mul(137.1).add(91.6)).lessThan(0.30);
      const r = hash(id.mul(67.3).add(5.7));
      const s = select(
        isNebulaPuff,
        r.mul(3.4).add(2.4),
        pow(r, 2.2).mul(0.95).add(0.26),
      );
      return vec2(s, s);
    })();

    spriteMaterial.colorNode = Fn(() => {
      // Filled volumetric Gaussian clouds & star clusters — never hollow rings.
      const d = length(uv().sub(0.5)).mul(2.0);
      const edgeMask = smoothstep(1.0, 0.18, d);
      const puffGlow = exp(d.mul(d).mul(-2.4)).mul(edgeMask);
      const clusterGlow = exp(d.mul(d).mul(-4.4)).mul(edgeMask)
        .add(exp(d.mul(d).mul(-18.0)).mul(0.85));
      const shape = mix(puffGlow, clusterGlow, vSoftness);
      return vCol.mul(shape).mul(vIntensity);
    })();
    spriteMaterial.opacityNode = float(1.0);

    const sprite = new THREE.Sprite(spriteMaterial);
    sprite.geometry = spriteGeometry;
    sprite.count = count;
    sprite.name = 'Gemini aether 3D volumetric star streams';
    sprite.frustumCulled = false;
    sprite.renderOrder = AETHER_DECK_LAYOUT.vortexSprites.renderOrder;
    sprite.raycast = () => {};
    group.add(sprite);
    disposables.push(spriteGeometry, spriteMaterial);
  }

  return {
    group,
    backgroundNode,
    dispose() {
      for (const item of disposables) item.dispose();
      disposables.length = 0;
    },
  };
}
