# Warp junctions: starfield, galaxy and glow floor

The Jade, Amber and Violet junctions (`worlds/jp-warp-*`, shared code in
`packages/core/src/rooms/warpRoom.ts`, `warpSky.ts` and `warpFloor.ts`) are quiet
interludes between worlds. You walk in space with stars all around and below, and a
large spiral galaxy overhead. The floor stays faintly visible; a continuous field reveals the walkable honeycomb around your current position.

Only the visuals changed. Routing, the four doorways at ±12 m, the 14 m walkable disc,
level ground (`setTerrainHeight(() => 0)`) and the collider are as they were.

## Sources

- NASA, *Hubble Spies a Spectacular Starburst Galaxy* (8 Mar 2025). Credit: NASA, ESA,
  and J. Lee (STScI); processing: Gladys Kober (NASA/Catholic University of America).
  The caption describes "blue clusters of star formation and pink clumps of ionized
  hydrogen", "dark lanes of dust", a golden core, and a bar-like structure feeding
  star formation in a ring around the nucleus.
  <https://science.nasa.gov/missions/hubble/hubble-spies-a-spectacular-starburst-galaxy/>
- ESA/Hubble Picture of the Week *Starbursts in Virgo* (potw1715a, 10 Apr 2017),
  WFC3 V (555 nm) and I (814 nm). Credit: ESA/Hubble & NASA.
  <https://esahubble.org/images/potw1715a/>
- The composition reference JP supplied: a tilted, expansive spiral with a warm
  cream-peach core, dusty dark lanes, blue-white arms and sparse pink knots. I sampled
  its pixels for the palette: core cream to white; orange-brown dust around the
  core (≈`#b76e4d`); mauve-cream diffuse disk (≈`#907982`); arm clusters (≈`#6e7abd`);
  pink knots (≈`#bc6fa7`).
- Star tints follow Mitchell Charity's blackbody star colours (vendian.org,
  *What color are the stars?*): stars span blue-white to pale orange, and most look
  nearly white.
- Bruno Simon's Three.js Journey lessons *Shield* and *Galaxy* (local copies in
  `~/Downloads/12-shield-final` and `16-galaxy-final`). They are reference only. No
  code, textures or models were copied (the shield's `hexagons.png` and `anvil.glb`
  are not used).

### Colour, observed vs. by eye

Hubble pictures are composites: each filter is assigned a display colour. In the 2025
image, blue traces ultraviolet light from young clusters, and pink traces
Hα (ionised hydrogen around new stars). Seen by eye from nearby, the galaxy would look
dimmer and much less saturated. Our product follows the observational palette on
purpose. That is what "NGC 4536" looks like to people, and the brief asked for it.
Nothing in the room labels the colours as literal.

## What we took from the reference lessons

| Lesson | Principle | How it's used here |
| --- | --- | --- |
| Shield | Additive, depth-write-off energy surface; fresnel and distance masks; hex cells that step on through a per-cell threshold; slow per-cell phase shimmer | Floor material: an analytic hex grid (no texture), lit by distance from the player. Each cell reveals at its own hashed threshold, so the lit area ends in a soft cellular dissolve. A slow per-cell shimmer keeps it alive. |
| Galaxy | Spiral branches from an exponential angle, density falling with radius, additive light, gentle bloom | Not its hollow-ring sprites or rotating particles. We use a continuous surface-brightness model: a log spiral, an exponential disk and a Sérsic-like bulge, computed per pixel. |

## Chosen approach

### Sky = `scene.backgroundNode` (the whole sky, stars and galaxy)

Three's background mesh is a unit sphere centred on the camera and drawn at the far
plane. A shader that depends only on view direction is therefore at infinity:

- There is no dome, horizon or far-plane cut-off. The stars continue below the
  transparent floor, so the space feels endless in every direction.
- It looks right through portal previews, including their off-axis cameras, because
  each view draws the background with its own camera. There is no parallax, so the
  galaxy can't look like a nearby prop.
- It draws no geometry, takes no memory, and has nothing to load or dispose apart
  from clearing `backgroundNode`.

**Stars.** Three layers of a cube-sphere cell grid with one candidate star per cell:
fine (190 cells per face), medium (96) and bright-sparse (34).
- **Density:** each candidate is kept with probability ∝ the cell's solid angle, so
  cube corners don't bunch up.
- **Crispness:** stars are Gaussians measured in screen pixels (σ ≈ 0.55–1.1 px). The
  pixel's angular size comes from `dFdx/dFdy` of the direction, which stays
  continuous across cube faces. Every star is a sharp, antialiased point at any
  resolution.
- **Stability:** positions never move, so nothing twinkles or streaks.
- **Previews:** a layer fades out when its cells drop under ~3 px, so small portal
  previews show fewer stars, still crisp, never aliased.
- **Brightness:** steep magnitude curves give a dust of barely visible stars, a
  moderate number of clear ones and a handful of bright ones.

**Faint galactic band.** A soft great-circle band of our own galaxy, 90° from the
hero, so it never crosses it. It's noise-modulated with a thin dust line and boosts
faint-star density. It runs beneath the floor to make the space below feel deep.

**Galaxy.** The galaxy is a real inclined disk plane in direction space. Each view ray
is intersected with the plane to get disk coordinates, so the tilt and perspective
come from the geometry (inclination 60–67°, about 64° across).
- **Arms:** a two-armed log spiral (pitch ≈17°), domain-warped by noise, and fleecy
  in texture rather than dotted.
- **Bulge, disk and rings:** an exponential disk, a peach bulge with a bright nucleus,
  an inner pseudo-ring, and a circumnuclear star-forming ring.
- **Knots:** only a few individual knots. Blue-white clusters, and sparse pink HII
  regions placed with probability ∝ arm density.
- **Dust:** lanes sit on each arm's inner edge. Near the nucleus the dust is mottled,
  heaviest on the near side, where it silhouettes the bulge as in the Hubble image.
  Absorption is wavelength-dependent, `exp(-τ·(0.55, 0.8, 1.15))`, so lanes redden
  to brown instead of turning grey.
- **Slow differential motion:** luminous disk, dust and star clusters rotate at 0.0007, 0.0011 and 0.0015 radians/second (roughly 150, 95 and 70 minutes per turn). This is intentionally artistic time compression. The layers slide past one another, while the background stars and galaxy centre stay fixed. It suggests depth without turning the whole sky or making the galaxy a nearby object.

Each junction sees the same galaxy from a different direction (`WARP_GALAXY_VIEWS`).
The core sits 31–36° up, so it shows near the top of a level view along at least one
walking direction, and you look up to see the whole galaxy.

The galaxy's noise is guarded by an `If` on the disk footprint. Outside it, a pixel
costs three star lookups and three noise taps for the band. Inside it, it costs about
eight extra 3D noise taps plus a few hashes.

### Floor (`warpFloor.ts`)

One translucent 14 m disc, with no shading or hexagons beyond its outer guide circle.
The hexagons are static. A smooth **per-fragment** reveal field follows the current
player X/Z exactly; it never stores footsteps, sweeps from a previous position,
triggers whole cells, or draws expanding rings. Flight and preview transitions fade
only its presence. The resting floor remains visible at the chosen default opacity.

Three live treatments share the same continuous-field approach:

- **Soft glass** (default): a broad, quiet falloff around the player reveals the
  honeycomb and its clear centres without a bright circular boundary.
- **Silk veil**: low-frequency continuous noise gently shapes and animates the
  field. No per-cell noise thresholds or discrete activation.
- **Luminous edges**: emphasises polished honeycomb outlines while keeping the
  centres more transparent, using the same smooth spatial field.

Broad exponential bevel opacity and a finer luminous rim follow the graduated edges
in the supplied shield texture. **Default opacity** controls the surface outside the
field; **Active opacity** controls it near the player. Alpha is interpolated smoothly
between them, with clearer centres and denser edges in both regions. Setting both to
zero makes all floor shading invisible. Routing, ground height and collision are unchanged.

### Lighting

Hemisphere starlight plus a weak peach directional light from the galaxy's direction.
They are there only so avatars read. Fog is removed.

## Validation done

- Unit and integration tests (`warpRooms.test.ts`) check: routing and crossing
  geometry unchanged; no fog; a sky node set and cleared; a single translucent,
  non-depth-writing mesh; galaxy above the horizon; the glow following the active
  player, inert in previews, following without lag and fading while flying; and complete
  disposal.
- The node graphs were compiled to WGSL with three r187's `WGSLNodeBuilder` against a
  mock renderer. The WGSL was validated by naga through Deno's WebGPU on Metal, then
  rendered offscreen with the engine's ACES/sRGB output at 1280×720 to check stars,
  galaxy and floor. This one-off harness was not committed.
- Not done: an in-engine browser check, and frame timing on real hardware.

## Limitations

- The galaxy is procedural and stylised toward the reference: it has no bar, and the
  outer arm shapes are generic. Its outer rim still reads as a fairly defined ellipse.
  Its outer arms are shorter and less flocculent than NGC 4536's. Differential rotation is an artistic effect, not an astronomical simulation.
- There's no bloom in the engine. The core's glow is painted into the radiance, so
  the very brightest pixels clip to white under ACES.
- The sky's fragment cost is paid on every pixel in every view, portal windows
  included. It should be measured on low-end GPUs. If it's too slow, the galaxy could
  use cached textures for its independently moving layers.
- The hex floor uses `fwidth` antialiasing. At extreme grazing angles near the edge
  of the disc, hex lines can still alias slightly. They're faint there.

## How to assess realism

1. Put a render beside NASA's 2025 image at a similar scale. Check that the core is
   warm cream-white fading to peach, that the dust is brown and not grey, that the
   arms are blue-white with fleecy texture, and that pink appears only as sparse knots
   and near the nuclear ring.
2. Squint test. The galaxy should read as a continuous luminous surface, with dark
   lanes as the main structure. Individual dots shouldn't dominate.
3. Stars. On a 1080p view, count the clearly visible stars: aim for hundreds, not
   thousands. Most points should be single pixels, with no visible cube-face seams or
   corner clumping. Rotate slowly and check for no shimmer or crawling.
4. Previews. In a small portal window the stars thin out but stay points.
5. Floor. From a distance the room should look almost empty, with faint lines at
   most. The field should stay around the current player without a trail, expanding bands or cell stepping. Check all three dropdown treatments, verify the opacity endpoints and confirm that the floor ends at the outer circle.

## Local motion tuning

Open the Vite development client (`http://localhost:5173/?world=jp-warp-jade`).
The **Warp controls · K** panel is visible in warp rooms; K releases the pointer
and reopens it while walking. **Galaxy speed** ranges from 0 (paused) to 100×;
try 20× to inspect the separate layer motion. Default: 6×. Browser storage remembers
the development preferences across all three rooms. The same panel contains Floor effect, Default opacity and Active opacity controls. Changing speed integrates the
clock forward from its current value, without an orientation jump. The production
build has no panel or preference reads and uses the default speed.

## Independent model comparison

In the local development preview, **K → Model / design** switches the complete
floor-and-galaxy treatment. **Original** retains the earlier baseline and its three
floor styles. Independent designs have their own floor treatment; the shared
Default opacity, Active opacity and Galaxy speed controls still apply. Selection
is saved in this browser. Switching keeps the previous design visible while the
next prepares, then disposes the previous design's resources. These experimental
modules and the selector remain excluded from production.

- **Codex · Perihelion**: a double-interface, prismatic honeycomb and an optical-atlas
  galaxy with three independently moving depth planes. See
  `packages/core/src/rooms/warpVariants/codex/README.md` for methods and credits.

- **Gemini · Prism Strata**: sculpted, reflective crystal cells with a recessed
  counter-lattice; four projected galaxy layers and a foreground cluster veil.
- **Gemini · Aether Vortex**: a fuller flowing plasma membrane with woven detail;
  a galaxy built from physically separated luminous and absorbing layers.
  Both are documented in `packages/core/src/rooms/warpVariants/gemini/README.md`.

- **Claude · Prism slab**: frosted lens-like hexagons refract the stars underfoot,
  with galaxy reflections and internal luminous veins. A large 3D galaxy uses
  differential stellar motion through slower-moving spiral arms.
- **Claude · Iridescent foam**: the same 3D galaxy above thin, colourful soap-film
  cells that thicken around the player and shift colour with view angle.
  See `packages/core/src/rooms/warpVariants/claude/README.md` for methods and limits.

The five model entries are selectable alongside Original. All were inspected
through offscreen WebGPU renders; live in-engine/browser frame times and mobile
performance have not yet been verified. Claude's measured offscreen GPU timings
are specific to this Mac and do not establish portal-window or mobile budgets.


## Organic portal comparison controls

The development panel includes portal speed, wobble, variation and an outline
checkbox. `7bbfcc0` preserves the liked frameless organic opening; `2d5df75`
checkpoints the first orbiting windows. Defaults keep the liked single opening.

Orbiting and lava variations share one aperture mesh and destination material.
`portalMetaballs.ts` combines the main radial shape with animated capsules using a
smooth minimum, extracts closed contours from a bounded grid, handles holes, and
triangulates the result. Its rims use only those contours: connected pieces never
retain internal outline strokes. The lava modes vary size, stretch and distance
so connections form and break over time. They are procedural shapes, not a fluid
physics simulation. A local warm geometry-update benchmark was about 1.7 ms per
portal for the mixed mode; live browser performance remains to be measured.

The outline checkbox hides the main and satellite rims together. All pieces show
the same correctly aligned destination view, but only the main doorway accepts
walking crossings. The original single-opening mode uses its previous geometry.
Tests compare triangulated coverage to the field, check boundary-only rims,
merging/separation, controls/persistence, material ownership and crossing behavior.

The ground-plane anchor, field clipping and satellite fade have now been removed:
openings can continue below world Y=0, seen through the translucent floor. Walking
still uses the same level floor and main-doorway crossing rules.

`engine/portalShapeVariants/types.ts` defines isolated, per-portal procedural fields
for the three model studies. Each field caches its animated pose, then supplies
signed samples to the shared contour extractor. The catalog feeds the development
selector and descriptions; switching disposes the outgoing field while keeping
the engine-owned live destination material. The studies cannot add extra portal
cameras or distort destination texture coordinates.

The first integrated studies are Codex's **Capillary drift** and **Undertow fold**.
Their variable-radius swept membranes concentrate the motion into one budding
mass or one peeling crescent, respectively. See
`packages/core/src/engine/portalShapeVariants/codex/README.md` for research,
offscreen inspection and timing limits. Their diagnostic renders verify the
silhouette; live destination rendering and browser frame times remain unmeasured.

Gemini's **Curl eddies** adds a crescent and unequal droplets with curl-based
deformation; **Tidal coalescence** uses nested deformation of a continuous tidal
field for broader waves and channels. Their sources and limits are in
`packages/core/src/engine/portalShapeVariants/gemini/README.md`. Warm local full
geometry updates measured about 2.5–2.6 ms per portal in the agent's benchmark;
multiple visible portals multiply this CPU cost. Both have been inspected as
offscreen silhouettes and through the shared WebGPU diagnostic window material.

Claude's **Galaxy whirlpool** and **Tidal tail** are also integrated; their broad
shoulders and peeling crescents remain independent comparison options. The parent
inspected both through the shared offscreen WebGPU aperture material.

## Complete galaxy layers

**Galaxy · Living spiral** is a separate configurable option. Galaxy layers means
1–3 complete full-circumference silhouettes at different depths, not arm bands.
Arms per galaxy independently sets 2–8 arms on every silhouette. The front is at
the existing portal plane; successive copies sit behind it by Layer spacing and
rotate at 67% and 41% of the front layer's speed. The same aperture mesh holds all
copies, so the live destination remains aligned through overlapping openings.

Arm length, thickness, curl, morphing and blobby merging range from soft swollen
openings to explicit spiral galaxies. The saved controls do not modify the
overhead galaxy or floor. The full layered shape and its optional rims have 3D
bounds, using the preview renderer's existing 3D-aperture path. Tests verify each
depth plane contains a whole galaxy, the walking core remains open, setting and
clock changes reach all layers, and translated views produce depth parallax.

## Portal settings exports

**Galaxy · Lumpy spiral** is a saved screenshot preset in
`packages/core/src/rooms/portalPresets/galaxy-lumpy.json`, including JP's description
of its uneven, occasionally tearing appearance. It uses the Living spiral renderer
but retains independent settings in the dropdown.

The development controls keep each entry's latest parameters in
`portalverse.portal.presets.v1`. **Portal JSON** shows the current entry live;
**Copy current JSON** copies it, and **Export all portals JSON** downloads a
versioned collection of every dropdown entry, including IDs, labels, descriptions
and portal-only parameters. Floor and overhead-galaxy settings are excluded.
**Restore portal preset** returns the selected entry to its shipped values.

## Evolving fields after the liked spiral checkpoint

`74639f1` preserves Living spiral and all earlier comparisons. The subsequent
**Galaxy · Flowing whirlpool** uses logarithmic spiral bands, with a pitch control
and continuously changing winding, width and reach. Shape evolution and breakup
operate independently of the overall rotation. A test removes that rotation and
checks that the silhouette still changes. Mathematical references and rendering
limits are in `engine/portalShapeVariants/flow/README.md`.

The Garden study inspected the actual `garden-portfolio` text and page-reveal
source. **Noise · Bloom** and **Noise · Dissolve** adapt its smoothed noise and
threshold concept into portal fields; no fluid solver is involved. Blob scale,
noise speed, amount, coverage and distortion control the masks. Both keep the
walking opening intact while surrounding pieces grow, appear and rejoin.

Only each variant's relevant controls appear. Living spiral's layer controls are
hidden on Flowing whirlpool and the noise options; layer spacing also hides at
one layer. All new parameters remain in per-option browser storage and JSON
exports. New analytic fields can refine edge crossings against the actual field,
reducing interpolation error at sharp curves. The meshing grid still imposes a
limit on extremely thin tips and transient pinches.
