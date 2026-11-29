# Gemini Warp Room Variants

Two substantively distinct WebGPU + TSL warp-junction designs under `packages/core/src/rooms/warpVariants/gemini/`, exporting `variants: WarpVariantDefinition[]` from `index.ts`.

## Designs

### 1. `gemini-prism-strata` — **Gemini · Prism Strata**
- **Floor (`floorPrism.ts`)**: Sculpted optical-prism honeycomb forcefield (`0.56 m` pointy-top hex lattice, strictly bounded to `r <= 14 m`). Plush graduated crystal-glass shoulders fade smoothly into clear optical-lens centers so infinite stars shine clearly underfoot. Continuous C∞ dome/bevel normals catch directional warm-peach specular reflections from the overhead NGC 4536 core, player-centered specular gleams, and view-angle thin-film Fresnel iridescence — avoiding harsh wireframe outlines. A recessed ray-parallax chamber (`-0.28 m` virtual depth inside a single draw call) gives the forcefield physical thickness as you move. Follows the player instantaneously with zero lag, no circular ripples, no discrete whole-cell stepping, and no trailing footstep history.
- **Galaxy (`galaxyStrataSky.ts` + `galaxyAtlas.ts` + `starfield.ts`)**: Crisp static infinite starfield (four solid-angle-corrected cube-sphere magnitude tiers with subtle optical cross-glint on the rarest hero stars, plus a faint orthogonal galactic dust band beneath the floor) paired with a colossal (~72°) 4-strata ray-parallax NGC 4536 spiral in `backgroundNode`. Each stratum intersects a staggered virtual depth plane (`D = 1.65, 1.04, 0.76, 0.60`) driven by `cameraPosition` for smooth 3D walk-across parallax and distinct Keplerian differential rotation speeds (`0.0022` to `0.0126 rad/clock`). Foreground mahogany dust canyons apply wavelength-dependent Beer-Lambert extinction (`exp(-tau * (0.42, 0.86, 1.44))`) across the cream-peach barred starburst core and blue-white spiral arms. A 900-cloud 3D foreground OB/HII sparkle veil in `root` adds real 3D foreground depth.

### 2. `gemini-aether-vortex` — **Gemini · Aether Vortex**
- **Floor (`floorAether.ts`)**: Liquid-plasma dual-scale hard-light forcefield (`r <= 14 m`) combining `0.82 m` flat-top optical-meniscus hex cells with nested `0.27 m` woven micro-filigree tucked into velvety cushioned borders, dual-depth meniscus-refracted optical parallax conduits (`-0.18 m` and `-0.38 m`), continuous domain-warped iridescent plasma silk and flux veins, and grazing thin-film chromatic dispersion. Strict zero-lag organic reveal centered on the current player with no rings, cell stepping, or trails.
- **Galaxy (`galaxyVolumetric3D.ts`)**: Over a pure static infinite starfield `backgroundNode`, the entire NGC 4536 spiral is built as five physically separated 3D translucent decks in `root` spanning `D = 98 m` down to `67 m` (circular decks, all safely inside `cameraFar = 200 m` and strictly above `y = 14 m`):
  1. Deep sweeping outer flocculent spiral halo (`98 m`, `AdditiveBlending`)
  2. Warm barred cream-peach starburst core & luminous primary arms (`87 m`, `AdditiveBlending`)
  3. Physical foreground mahogany dust absorption deck (`76 m`, `CustomBlending` `ZeroFactor / SrcColorFactor` multiplicative Beer-Lambert reddening physically 11 m in front of the core!)
  4. Elevated blue-white OB clusters & sparse rose-magenta HII starburst blossoms (`67 m`, `AdditiveBlending`)
  5. 3,000-cloud 3D volumetric swirling luminous star-stream & gossamer nebula `Sprite` swarm (`±10.5 m` disk thickness) with Keplerian differential motion driven directly by the shared speed-integrated `clock`.

## Shared Procedural Atlas & Performance
- `galaxyAtlas.ts` synthesizes two deterministic `512 × 512` RGBA8 NGC 4536 strata maps (flocculent barred spiral arms, warm starburst ring, ~1,850 fine clustered OB star associations, ~145 sparse jewel-like rose-pink HII knots, ridged concave mahogany dust canyons, and tight curling central core tendrils) asynchronously in 32-row strips yielding via `breathe()`.
- The raw `Uint8Array` buffers are cached once at module level; each mount wraps them in fresh per-instance `THREE.DataTexture`s and disposes all geometries, materials, and textures cleanly on `dispose()`.
- Both variants honor `opacityDefault` and `opacityActive` strictly without reciprocal alpha cancellation (`0` + `0` hides the floor completely).

## Validation & Limitations
- **Verified offline**: Zero TypeScript errors across `warpVariants/gemini/`; 8/8 Vitest unit/contract checks pass (`geminiVariants.test.ts`); all 18 compiled WGSL vertex/fragment modules pass Deno WebGPU/naga validation with 0 errors; 1280×720 ACES Filmic offscreen WebGPU renders were visually inspected for both galaxies (t=0 vs t=12s at 6× differential motion, walk parallax), starfield blackbody fidelity, floor active/resting/steep/grazing states, and true `0/0` opacity shutdown.
- **Not verified in-browser**: Live in-engine Portalverse browser rendering, portal-window frame timing on low-end GPUs, and live slider interaction remain for parent integration testing.

## Reference Attribution
- **Bruno Simon — Three.js Journey *Shield* lesson** (`12-shield-final/src/Shield.js`, `hexagons.png`): Inspired the view-angle Fresnel energy sheen, dual-hue `colorA -> colorB` energy temperature ramp, graduated thick-edge / clear-center hexagonal relief, and smooth continuous per-cell harmonic breathing. Re-implemented analytically in pure TSL without copying lesson assets or dependencies.
- **Bruno Simon — Three.js Journey *Galaxy* lesson** (`16-galaxy-final/src/script.js`): Inspired the GPU instanced `SpriteNodeMaterial` spiral-branch distribution (`instanceIndex`, deterministic hashes, radial spiral flow), elevated here into filled soft Gaussian luminous star clouds and HII nebulae with volumetric disk thickness instead of hollow rings.
- **NASA/ESA Hubble NGC 4536 composites** (NASA 2025 release & ESA/Hubble `potw1715a`) and **Mitchell Charity's blackbody star colours**: Informed the observational starburst palette (cream-white nucleus, apricot-peach bulge/bar, burnt-sienna/mahogany dust lanes, blue-white flocculent arms, sparse rose-pink HII regions, and blackbody star tints).
