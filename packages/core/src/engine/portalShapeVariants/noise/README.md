# Garden-inspired noise apertures

Two separate catalog entries share the existing destination material, camera and
portal mesher. Their negative scalar field is a real opening, including detached
islands and below-floor pieces. They never rotate a fixed silhouette.

- `noise-bloom` / **Noise · Bloom**: a radial distance front is displaced by broad
  evolving noise. Swollen shoulders bud, merge, detach, then disappear.
- `noise-dissolve` / **Noise · Dissolve**: noise thresholds an annular membrane.
  It produces more independent islands and gaps than Bloom, particularly with
  smaller scale and amount around 1–1.2.

## Actual reference and credit

The implementation was informed by reading JP's **garden-portfolio** source,
read-only, at `/Users/jpw/code/garden-portfolio`:

- `src/features/text/noisyReveal.ts:2–26`: `NOISY_REVEAL_GLSL` hashes lattice
  corners, cubic-interpolates their scalar values, then offsets a distance by
  `(1.0 - n) * 1.01`. A progress-controlled threshold with `smoothstep` reveals
  or erases the resulting smoky mask.
- `src/features/text/UnseenLiquidTitlePlane.tsx:154–162`: the text mask uses a
  radial distance from UV origin `(-0.5, -0.5)` with aspect correction. It samples
  `noise(uv * 30.5 + vec2(time * 0.08, -time * 0.05))`. Lines 178–190 separately
  displace the lettering and color it from a velocity texture; that fluid
  texture is **not** the reveal-mask algorithm.
- `src/app/html/SelectedWorkCanvasScene.tsx:67–74`: the page/honeycomb logo wipe
  uses the same noise helper with directional vertical travel (`travel * 4.0`)
  and inverted reveal coverage. Direction determines which edge erases first.
- `src/app/html/hexGridTransition.ts`: page-transition progress and timing.

No GLSL, external asset, or fluid solver is imported. This is a new CPU field
implementation adapting the reference's **noise-perturbed distance threshold**.
Unlike the reference's translated 2D noise, its lattice has a third time axis:
values genuinely change, so components appear and disappear in place. Two
similarly sized, differently oriented lattices avoid obvious square alignment;
two slower fields warp their coordinates. Integer hashing replaces the shader's
sine hash, and quintic interpolation gives smoother lattice-cell crossings.

## Controls

All controls merge `portalExperimentDefaults` with the live partial pose.

| Control | Effect |
| --- | --- |
| Noise scale .3–3 | Larger values mean larger spatial cells and broader pieces. The smallest main lattice cell is .815 m; there is no fine noise octave. |
| Noise speed 0–3 | Integrated local noise clock. Zero freezes the current noise slice; resuming does not jump to wall-clock time. The engine's global portal clock is applied first. |
| Noise amount 0–1.5 | Interpolates from an inner disk to the noisy field and increases blending. Zero returns the supplied base field exactly. |
| Noise coverage 0–1 | Lowers the reveal threshold: higher values expose more surrounding membrane. |
| Noise warp 0–1 | Bends noise cells by two independent broad evolving fields; it does not rotate them. |

`phase` seeds each portal's noise slice. Noise speed controls this added field;
the engine still owns animation of its supplied base opening. The two are united
last, so no choice of noise controls can close an existing passage. Independent
instances own independent grids and clocks. Seeking backward resets the local
clock deterministically to the supplied time and current speed.

## Sampling and limits

`update()` caches the noise in an 81 × 81 Float32 grid (26,244 bytes per instance).
`sample()` does four grid reads, interpolation, radial bias and smooth field
operations, with no allocations, trigonometry or noise evaluation. Unchanged
noise parameters/time reuse the grid; changing only amount/coverage is immediate
and requires no rebuild. A smooth radial intersection caps the added field at
radius 4.56 m, inside the mesher's ±4.8 m domain and required ±4.65 m margin.
The entire supplied base field is then smoothly united, without floor clipping.
The definition opts into the shared mesher's contour refinement.

This is a procedural reveal mask, not volume-conserving fluid physics. High
coverage and amount can fill almost the whole bounded disk. Topological births
and deaths inherently pass through sub-cell features: at minimum scale, some
short-lived pinches/tips still resolve abruptly on the 112² mesher. No small
noise octave or persistent fine speckle is intentionally added. The broader
scale values are the most polished settings. The original engine opening still
defines traversal; detached pieces remain visual windows.

## Validation (2026-11-28)

- `pnpm exec vitest run packages/core/src/engine/portalShapeVariants/noise/noise.test.ts`
  covers full supplied-opening retention, safe-disk/outer bounds across extreme
  controls, exact zero amount, no floor clipping, zero-speed pause/resume,
  global-clock pause, defaults/partial settings, instance isolation, deterministic
  seeking, changing component count/area, live controls and nonfinite settings.
- `pnpm exec tsc --noEmit` passes.
- Inspected independent silhouettes at eight times from 0–14 seconds, then real
  offscreen Three WebGPU renders using the existing portal material at front and
  oblique views, outlines off/on, minimum/maximum scale, and maximum amount /
  coverage / warp. Default forms are broad and smooth; tiny-scale topology
  transitions retain the mesher limitation described above.
- Local Node warm benchmark, one field plus 12,769 samples, 100 warm-up frames,
  approximately 400 measured frames: Bloom **1.83 ms median / 2.57 ms p95**;
  Dissolve **1.76 ms / 2.16 ms**. Noise-grid update alone was about **1.3 ms**.
- Complete `PortalMetaballs.update()` including refined contour extraction and
  triangulation, defaults, 100 warm-up frames and 349 measured frames:
  Bloom **2.80 ms median / 3.65 ms p95**; Dissolve **3.07 ms / 4.13 ms**.
  These are local CPU measurements, not browser frame-rate claims.

Temporary QA artifacts were written outside the repository in
`/private/tmp/noise-portal-qa/` (silhouette capture and benchmarks) and
`/private/tmp/energy-warp/noise-*.png` (real offscreen portal renders).
