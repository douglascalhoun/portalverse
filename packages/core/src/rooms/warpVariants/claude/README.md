# Claude warp-junction designs

Two selectable designs for the warp junctions (`jp-warp-jade`, `-amber`, `-violet`), exported
from `index.ts` as `variants`:

| id | label | what is distinct |
| --- | --- | --- |
| `claude-prism` | Claude · Prism slab | Bevelled hexagonal glass lenses. Around you they swell into domes that refract the real starfield beneath, split colour at the bevels, catch the galaxy as glints, and show luminous veins 0.9 m inside the slab. |
| `claude-foam` | Claude · Iridescent foam | The honeycomb as soap foam: milky Plateau borders that bend the stars, and clear films with thin-film interference colours that shift with your viewing angle and swirl slowly. |

Both share the same sky: a real 3D spiral galaxy overhead and an infinite starfield.

## Files

- `index.ts`: the variant definitions and the factory (`root`, `backgroundNode`, `update`, `setSettings`, `dispose`).
- `galaxy.ts`: the layered 3D galaxy.
- `deepSky.ts`: the infinite background stars (`backgroundNode`) and a sparse shell of nearer stars.
- `floor.ts`: the forcefield floor, with the `prism` and `foam` shading styles.
- `shared.ts`: honeycomb maths, the far-plane projection, instanced sprites, field tracking.
- `claude.test.ts`: contract, bounds, cleanup, field and geometry tests.

## The galaxy: big, three-dimensional and alive

**It's a real object, not a picture on the sky.** The disk centre is 250 m away and its radius
is 190 m, tilted by each room's `GalaxyView`. Its near rim passes ~115 m away, high overhead.
Its far rim is ~420 m away. So walking moves it:

- a 14 m sideways step shifts the near rim ~7° and the far rim ~2°;
- the infinite stars don't move at all.

The perspective of the disk changes as you cross the room. Every galaxy vertex is projected
with its true x/y but has its depth pinned just inside the far plane (`farPlaneClip`). As a
result:

- every camera profile (far planes of 200–450 m) and every portal preview draws it whole;
- it always sits behind everything in the room;
- it has no collision and can't be picked.

**It's in layers.** Each layer has its own depth, thickness and speed:

| layer | what it is |
| --- | --- |
| disk light and dust | One disk-plane mesh. Smooth starlight, blue arm light and the inner and nuclear rings, plus dust. The dust dims everything drawn behind it, including the bulge. |
| bulge | An exact ellipsoid impostor. Its projected shape is recomputed for every camera, so it stays solid from any viewpoint. |
| gas fleece | 3,600 large, faint sprites that give the arms body. |
| old disk stars | 15,000 cream points in a thick disk. |
| young clusters | 30,000 blue-white points in clumps. |
| HII regions | 4,800 sprites. Only the crest of an arm lights them, so few show: sparse pink complexes. |
| bulge stars | 5,000 points in a flattened 3D swarm. |
| globular clusters | 110 faint points, scattered through the halo in depth. |

All of the sprites are generated in the vertex shader from `instanceIndex` and `hash`. There
are no CPU arrays and nothing to load.

**How it moves: a density wave, so differential motion is easy to see.**

- Stars and gas orbit on a flat rotation curve: the inner disk turns about 8× faster than the
  rim.
- The two-armed log-spiral pattern turns rigidly at its own, slower pattern speed.
- So material streams *through* the arms. Clusters and HII regions brighten as they cross an
  arm and fade downstream.
- The dust and gas texture is carried by the same shear (a two-phase flow noise). It shears but
  never smears.
- The arms can't wind up, however long the clock runs.

At the default 6×, the arm pattern turns ~26° per minute and the core whirls ~2°/s. The
supplied `clock` already includes the speed slider; nothing here multiplies it again.

**Palette (NGC 4536, as observed):**

- a cream-white nucleus and a peach bulge;
- a mauve-cream old disk;
- blue-white arms (`#7495ec` → `#cddcff`);
- sparse pink HII (`#f26fb3`, lilac `#d790f0`);
- brown dust lanes: reddened absorption, plus brown light scattered in front of the core.

The values were re-sampled from the composition reference and the sources listed in
`docs/warp-starfield-design.md`.

## The infinite sky

`createDeepSky` is the `backgroundNode`. It depends only on view direction, so it lies at
infinity. It contains:

- three magnitude layers of crisp stars on a cube-sphere cell grid, each a Gaussian sized in
  screen pixels, so they're sharp, antialiased and never shimmer;
- a faint home-galaxy band that runs under the floor;
- a scatter of tiny far galaxies for scale.

`createNearStars` adds 420 fixed stars 45–220 m away in every direction, below the floor too.
They slide quietly against the infinite stars as you walk. There's no fog, horizon or
enclosure.

## The floor: a refractive forcefield

One translucent disc that ends exactly at the 14 m circle, with a graduated lip there. The
reveal field is computed per fragment from the player's *current* feet (`followFeet`). It has:

- no smoothing or stored history, so it never lags;
- no rings;
- no per-cell stepping;
- presence that fades only in flight and in previews (`player === null`).

**Prism:**

- At rest it is calm, nearly flat glass: faint seams and one continuous reflection of the
  galaxy's core.
- Within ~6.5 m of the player each cell swells into a lens dome, and the cells' frost band
  widens: dense, milky rims and clear centres. The floor visibly thickens around you.
- Inside the field the shader re-renders the stars along each refracted ray, with a red/blue
  split at steep bevels and a slow shimmer. The starfield beneath is truly lensed through every
  cell; that is what makes it read as a field and not as a grid.
- A slow current of light runs through only some of the walls.
- Veins of light glow 0.9 m inside the slab, with real view parallax.

**Foam:**

- Thin Plateau borders swell near you and refract hard.
- The films show only what they reflect, tinted by thin-film interference:
  - the thickness swirls slowly at large scale (no concentric rings per cell);
  - the colour depends on the refracted path, so it shifts with your head.

**Passage:** a quiet frosted cross joins the four doorways at ±12 m, with a soft threshold
pool under each door.

**Opacity:**

- `opacityDefault` scales the resting surface and `opacityActive` scales the charged field.
- Light, coverage and lensing are all multiplied by the interpolated level.
- With both at 0 the floor is pixel-identical to no floor (checked offscreen).
- `floorEffect` is ignored.

## References and attribution

The user authorised borrowing from Bruno Simon's Three.js Journey lessons *12 Shield* and
*16 Galaxy*. Only ideas and techniques were taken. No lesson code is copied verbatim, and none
of their assets (`hexagons.png`, `anvil.glb`, `floor-color.jpg`) or dependencies are used or
redistributed.

- **Shield** (`src/Shield.js`, `static/hexagons.png`):
  - hexagon cells with a graduated, edge-heavy fill (the texture's red channel);
  - the Fresnel term `pow(1 - |N·V|, 5)`;
  - additive energy colour;
  - the "junction" idea of extra glow where something touches the field (here: the player's
    contact).

  The texture is replaced by analytic, crease-free honeycomb maths.
- **Galaxy** (`src/script.js`):
  - instanced GPU particles whose whole state comes from `instanceIndex` and `hash`;
  - branch winding computed in the shader;
  - additive blending;
  - uniform random directions on a sphere (used here for halo globulars).

  Its hollow ring sprites, single rotating cloud and bloom aren't used.
- Star colours follow Mitchell Charity, *What color are the stars?*
- The galaxy palette follows the NASA (2025) and ESA/Hubble potw1715a images of NGC 4536, as
  cited in `docs/warp-starfield-design.md`.

## Validation (what was actually done)

- **Types and tests:** `tsc --noEmit` is clean for the whole project, and
  `vitest run packages/core/src/rooms/warpVariants/claude` passes 12 tests.
- **Offscreen renders.** These used the real three r187 `WebGPURenderer` under Deno's WebGPU
  (Metal), drawing the actual variant scene graph with ACES 1.05 and sRGB output, as the engine
  does. The harness is temporary and not committed. Results:
  - the pipelines compile;
  - with both opacities 0, the floor gives 0 differing pixels compared with no floor;
  - a parallax pair taken 24 m apart and a time pair taken 60 s apart at 6× were inspected.
- **Measured GPU time,** steady state, 1280×720, Apple-silicon GPU:

  | view | time |
  | --- | --- |
  | whole scene, looking at the galaxy | ≈ 2.0 ms |
  | looking down at a floor-filled frame | ≈ 2.7 ms (floor ≈ 1.1 ms) |
  | background alone | ≈ 0.8 ms |

- **Not done:** an in-engine browser check, timing on mobile GPUs, or a live portal-preview
  check.

## Known limitations

- **Cost on mobile.** The floor's refraction re-evaluates two star layers per fragment inside
  the field, and roughly 58k sprite instances run through the vertex shader in every view,
  portal previews included. Both are untested on mobile. Halving the cluster and old-disk
  counts is the first lever if needed.
- **Draws and shader builds.** There are 11 draws per view and 10 node materials to build
  when a design is chosen. Selecting a design takes a moment to compile.
- **Dust ordering.** The dust is one plane drawn after the stars, so it also dims stars that
  are slightly in front of the mid-plane.
- **Bright core.** There's no bloom; the core's glow is painted in.
- **Partly hidden near stars.** The refracted floor shows only the infinite stars, so the few
  near stars below the floor vanish inside the charged field.
- **Foam colour.** Its saturation is a matter of taste; it's tuned to stay translucent, but it
  is the bolder of the two designs.

## Prism · Quiet glow variation

`claude-quiet-glow` keeps Prism slab's geometry, refraction, bevels, underfloor wisps
and galaxy. It reduces reflected pane light to 3.5% of the original to suppress the
round galaxy highlights, and substitutes low-amplitude, spatially varying outline
flicker for Prism's original seam lighting. No fluid simulation is used here.
Selecting it explicitly in the comparison panel loads JP's preferred 1% default
opacity, 3% active opacity and 16× galaxy speed, with flicker brightness 29–117%,
speed 0.7× and pattern scale 4.9×. Subsequent slider edits persist
normally. Original Prism and Foam remain unchanged. Offscreen renders at these
settings were compared with original Prism; shared variant contract tests and the
preset-control test pass.


Quiet glow's panel also exposes **Flicker min brightness**, **Flicker max brightness**
(0–500%) and **Flicker speed** (0–8×). Global fallbacks are 5%, 150%, and 1×; selecting Quiet glow applies its saved preset. Equal brightness
endpoints give steady outline emission; both zero disable that emission. Speed zero
freezes the pattern, and an integrated clock avoids jumps when changing speed. These
controls are saved locally and hidden for other designs. Floor opacity still scales
the final light, so zero opacity remains fully invisible.


**Flicker pattern scale** (0.1–10×) changes the spatial size of the two overlapping
smooth noise layers: larger values produce broader patches, without changing their
temporal speed. Quiet glow omits the original lighter cross-shaped portal lanes and
doorway floor highlights; portal positions, collision and routing are unchanged.
