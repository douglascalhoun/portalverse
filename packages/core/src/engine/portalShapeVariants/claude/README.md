# Claude portal silhouettes: galaxy whirlpool family

Two `PortalShapeDefinition`s for the warp-room organic portal. Each is one signed field sampled by the shared mesher (113² grid over ±4.8 m; negative = open window). There is real merging and detaching geometry, and nothing distorts the destination texture.

| ID | Label | What it does |
| --- | --- | --- |
| `claude-galaxy-whirlpool` | Claude · Galaxy whirlpool | A broad round opening that turns slowly. One major and one minor trailing shoulder (not opposite each other, so it never reads as a bar or pinwheel). Each shoulder's tapered arm normally lies along the rim. In about 80% of 22 s cycles, one arm peels off tail-first and leaves a crescent-shaped slit. It floats free as a tapered crescent window, falls behind its shoulder, then zips back on root-first. |
| `claude-tidal-tail` | Claude · Tidal tail | One long trailing arm and a faint counter-arm. In about 85% of 28 s cycles the arm peels, then zips home *without its tail*. The tail is left out as a smaller crescent window (pinched off by differential rotation), drifts back, then zips onto the rim head-first. |

At wobble 0 both are exactly the round base opening. Wobble scales the shoulders, arm thickness and gaps, linearly to 100% and more softly up to 250%. Speed acts through `seconds`. The pattern turns clockwise in the portal's local frame, so it is mirrored when seen from behind.

## How the field is built (`whirlpoolField.ts`)

```
field = min( r − 2.5,  smin( smin(base, shoulders), arms… ) )
```

- **Base retained.** `baseDistance` goes straight into the unions, and a smooth union never raises a value, so `field ≤ baseDistance` everywhere: the whole existing opening always stays open. `r − 2.5` keeps the core disk open.
- **Shoulders** are a polar envelope `r − R(ψ)` with ψ = angle in the rotating pattern frame + `shear·(r − 2.8)`. The shear makes outer parts lag (trailing). `R` is a 1024-entry table of skewed Gaussian lobes, gentle on the leading side and steep on the trailing side. The radial offset is divided by its gradient length so blend widths stay in metres, and the lean `shear·dR/dψ` is capped at 0.62 so a shoulder can never overhang itself.
- **Arms** are bands `|r − rc(θ)| − w(θ)` tabulated at 65 points along their arc, with rounded 8.5 cm tips. Each arm's inner edge is placed relative to the body radius under it (base, shoulders and their blend bulge), so the slit width is controlled. While attached, the arm sits inside the rim with part of its width showing.
- **Peel lifecycle.** A front moves tail→root (lift), the arm floats, and then a second front moves root→tail (zip). The attached part is always a *prefix* of the arc, so the slit is always open at the tail and can never enclose a hole. Lag builds during the lift and returns during the zip. The tidal-tail fragment keeps the peak lag, which is what separates it.
- **Blending** uses one normalised circular smooth union (k = 0.16 body, 0.14 arms). It is rigid, so bands further than about 3.4k away are skipped *exactly*. The tidal-tail fragment uses a hard union while it coincides with the lifted arm, so it can't thicken the arm inwards and pinch the slit.
- **Hot path:** a few multiplies, one `sqrt`, a polynomial atan2, two table lerps and up to three blends per sample. Core and far-field samples return early.

## Sources and how they were used

- **Lin, C. C. & Shu, F. H. (1964), *On the spiral structure of disk galaxies*, ApJ 140, 646.** Spiral arms as a density *wave*: the pattern rotates rigidly at a pattern speed, so it never winds up the way material arms would. → The shoulders are a rigid rotating pattern with a fixed trailing shear, so the swirl stays readable indefinitely instead of winding into many thin arms. https://articles.adsabs.harvard.edu/pdf/1964ApJ...140..646L
- **Toomre, A. & Toomre, J. (1972), *Galactic Bridges and Tails*, ApJ 178, 623.** Tails and bridges are tidal relics drawn out of a rotating disk; long curved tails, counter-arms. → Arms peel off and lag their shoulders (differential rotation), the tidal-tail variant sheds its tail, and its faint second shoulder plays the counter-arm. https://ui.adsabs.harvard.edu/abs/1972ApJ...178..623T/abstract
- **Quilez, I., *Smooth minimum*** (iquilezles.org/articles/smin). Uses the normalised *circular approximation* (degree-4 polynomial in the CD family): k is the maximum thickening in metres, the blend is rigid (exactly `min` beyond reach, which makes the band skip exact) and conservative. Its fillet is close to a true circular arc, which looks cleaner than the quadratic's at the necks.
- **Quilez, I., *2D distance functions*** (iquilezles.org/articles/distfunctions2d). `sdArc` and `sdRing` informed the annular band with endpoint caps; the arms generalise it to varying radius and width along the arc.
- **Quilez, I., *Domain warping*** (iquilezles.org/articles/warp). The shoulder shear is a gentle domain warp `f(p + h(p))`. Warping breaks the unit-gradient property, which is why the envelope distance is divided by its gradient length.
- **Bridson, R., Hourihan, J., Nordenstam, M. (2007), *Curl-Noise for Procedural Fluid Flow*, SIGGRAPH sketch.** Read for a flow-driven variant and deliberately not used directly. Advecting the silhouette through a divergence-free (curl-of-ψ) velocity field preserves area nicely. But a continuous flow map preserves topology, so it can never detach or re-merge a piece (it only thins filaments until they alias on the grid), and it costs several field evaluations per sample. Detaching and merging here come from smooth unions instead. What carried over is the paper's view of rotation as a stream function, with rigid rotation near the core and smooth fall-off. That is the same idea as the rigid pattern plus radial shear. https://www.cs.ubc.ca/~rbridson/docs/bridson-siggraph2007-curlnoise.pdf
- **Abramowitz & Stegun 4.4.49** for the arctangent polynomial (measured max error 1.15e-5 rad).

## Checks

- `claudeShapes.test.ts` (7 tests). The core disk stays open; `field ≤ baseDistance`; positive on and beyond the ±4.65 m square for wobble 0–2.5; deterministic with no hidden state; exactly the base at wobble 0. Over 0–120 s on the mesher's own grid: both 1 and 2 islands occur, zero enclosed holes, no island under 40 nodes. No grid node changes sign unless it is within 6 cm of the contour, across peel-cycle boundaries too.
- Offscreen silhouette renders through the mesher's grid with bilinear sign, sampled across time, phase and wobble. Topology scans: 12,000 poses per variant (wobble 0.1, 0.25, 0.5, 1, 1.4, 1.75, 2.1 and 2.5; five phases each; every 0.5 s over 150 s).
  - Every contour stays within ±4.37 m (whirlpool) or ±4.46 m (tidal tail).
  - At most 2 islands; the smallest detached island is ≥ 90 grid nodes (no specks).
  - Enclosed holes: whirlpool 1 pose, tidal tail 3 poses. Each is a single grid node, and all four occur only at 175–210% wobble.
- Timing (Node 20, Apple silicon, warm). Field `update` is about 0.15 ms; 13k samples take 0.7–1.1 ms. A whole mesher pose (field, contour and triangulation through `PortalMetaballs`) is 1.81 ms (whirlpool) or 1.85 ms (tidal tail), against 2.34 ms for the existing `lava-mixed`. At most 2 contours and about 910 contour vertices.

## Limitations

- **Pinholes at high wobble.** Where a slit tapers shut near an arm's root, a single grid node can be left positive for one pose: a hole about 4 cm wide. Seen only at 175–210% wobble, on 4 of 24,000 scanned poses.
- **Mesh resolution.** The mesher's 8.6 cm grid sets the finest feature. Arm tips are therefore rounded at 8.5 cm, and slits open from zero width through a brief sub-grid stage.
- **No floor handling** (by request). Shoulders and arms rotate through the region below the floor like anywhere else. Clipping or showing that region is the parent's choice.
- **Not an exact distance field.** Bands use radial distance and shoulders a gradient-normalised radial offset, so blend widths are approximate where arms curve sharply.
- **Visual QA is offscreen only.** It covered the silhouettes on the real mesher grid, not the live WebGPU portal material, the outline rim or the browser.
