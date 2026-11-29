# Gemini Organic Portal Shape Variants

Two distinct, deterministic 2D implicit-field portal silhouettes built for the 112x112 marching-triangles portal mesher (`extent = +-4.8 m`, cell step `~0.0857 m`). Both options retain the full base doorway opening, guarantee a solid central disk of radius `>= 2.5 m` even at `wobble = 2.5`, keep all zero contours strictly inside `+-4.65 m`, apply no Y-axis floor clipping, and share zero code with `portalMetaballs.ts` to avoid circular catalog imports.

## Exported Variants

| ID | Label | Mathematical Paradigm | Visual Character |
| --- | --- | --- | --- |
| `gemini-curl-eddies` | **Gemini · Curl eddies** | Bridson boundary-ramped curl-noise + counter-rotating regularized Gaussian eddies advecting a sweeping Hermite-capped crescent and 3 streamline-curved comma teardrops, blended with IQ $C^2$ cubic `smin`. | Coherent, sculptural liquid droplets and a sweeping curved crescent that glide, stretch catenoid necks, bridge, and calve smoothly around the doorway. |
| `gemini-tidal-coalescence` | **Gemini · Tidal coalescence** | Capsule-free IQ two-stage nested rotational domain warp over a $C^\infty$ softplus polar tidal wave potential (Chebyshev harmonic evaluation, zero `atan2` in hot loop), blended with wide $C^2$ cubic `smin`. | Painterly ink-in-water / mercury tides: broad unbroken curved sweeps, dramatic dark channels, momentary enclosed crescent lagoons, and smooth detached curved waves. |

## Primary Sources

1. **Bridson, R., Houriham, J., & Nordenstam, M. (2007).** *Curl-Noise for Procedural Fluid Flow.* ACM Transactions on Graphics (SIGGRAPH 2007), 26(3). [PDF](https://www.cs.ubc.ca/~rbridson/docs/bridson-siggraph2007-curlnoise.pdf)
   - Used in `curlEddies.ts`: 2D incompressible flow via the analytic curl of a scalar streamfunction $\mathbf{u} = (\partial \tilde{\psi}/\partial y, -\partial \tilde{\psi}/\partial x)$, with $\tilde{\psi} = W(r)\psi$ modulated by Bridson's $C^2$ quintic ramp $\text{ramp}(u) = \frac{15}{8}u - \frac{10}{8}u^3 + \frac{3}{8}u^5$ (remapped to $[0,1]$ as $s^3(10 - 15s + 6s^2)$ with analytic derivative $30s^2(1-s)^2$). Multiplying $\psi$ by $W(r)$ *before* taking the curl keeps $\nabla \cdot \mathbf{u} \equiv 0$ everywhere and turns boundary flow smoothly tangential.
2. **Quilez, I.** *Smooth Minimum.* [iquilezles.org/articles/smin/](https://iquilezles.org/articles/smin/)
   - Used in `sdfHelpers.ts`: $C^2$ cubic polynomial smooth minimum $\text{smin}(a, b, k) = \min(a, b) - h^3 / (6k^2)$ with $h = \max(k - |a - b|, 0)$ and its dual smooth maximum. Unlike quadratic `smin` ($C^1$), the cubic polynomial maintains continuous curvature across $|a - b| = k$, yielding broad, liquid shoulders and predictable bridge onset at surface gap $G = k / 3$.
3. **Quilez, I.** *Domain Warping.* [iquilezles.org/articles/warp/](https://iquilezles.org/articles/warp/)
   - Used in `tidalCoalescence.ts`: two-stage nested domain deformation $\mathbf{q} = \mathbf{p} - \alpha_1 \mathbf{u}_1(\mathbf{p}) - \alpha_2 \mathbf{u}_2(\mathbf{p} - \mathbf{u}_1(\mathbf{p}))$ built from low-frequency divergence-free rotational wave pairs so space folds into calm laminar S-curves without high-frequency breakup.
4. **Quilez, I.** *2D Distance Functions.* [iquilezles.org/articles/distfunctions2d/](https://iquilezles.org/articles/distfunctions2d/)
   - Analytic circular-arc distance extended in `sdfHelpers.ts` (`sampleTaperedArc`) with Hermite-flat cubic spiral and skew profiles ($s(u) = \frac{3}{2}u - \frac{1}{2}u^3$) and a quartic belly ($(1 - u^2)^2$), ensuring zero radial/thickness slope at both ends ($u = \pm 1$) for exact $C^1$ tangency across both rounded caps.

## Design Rationale

- **Avoiding rudimentary silhouettes:**
  - *No segmented capsule chains:* Curved eddies use single closed-form primitives (`sampleTaperedArc`) or continuous polar wave fields (`tidalCoalescence.ts`), completely removing caterpillar scalloping and jagged needle tips.
  - *No equally spaced round blobs or boxy stubs:* Bodies have unequal scales, staggered anti-phase radial cycles, and streamline-curved spines so approaching drops melt into sweeping wave crests instead of poking out like ears.
  - *No boundary-shear slicing:* In `curlEddies.ts`, the radial window $W(r)$ holds a flat plateau ($W = 1, W' = 0$) across the entire active eddy halo $r \in [2.75, 4.10]\,\text{m}$, preventing the tangential boundary-layer term $W'(r)\psi$ from shearing across droplet or crescent caps.
  - *No straight-oval artifacts in Variant 2:* Replacing discrete ellipses with a softplus polar tidal norm $\sqrt{(|\mathbf{q}| - r_{\text{ring}}(\theta))^2 + (s \cdot \text{softplus}(\tau - M(\theta)))^2} - w$ guarantees every emerging or dissolving curved wave naturally terminates in a plump rounded liquid cap.
- **Core retention & strict outer containment:**
  - Both variants combine the input `baseDistance` via `coreBase = sminCubic(baseDistance, r - 2.51, 0.12)` and union all exterior liquid features via `sminCubic(coreBase, ..., k) <= coreBase <= baseDistance`, strictly retaining both the entire base opening and a solid `r <= 2.5 m` disk even at `wobble = 2.5` (where `organicPortalRadius` troughs dip to `2.22 m`).
  - A dual outer cushion `smaxCubic(d, r - 4.56, 0.26)` guarantees all zero contours stay strictly inside `+-4.65 m` across arbitrary `(seconds, phase, wobble)`.
- **Hot-path efficiency (~12,769 samples/pose):**
  - All pose-dependent geometry, trig constants, vortex centers, and culling bounds are cached once in `update()`.
  - Points outside `r >= 4.63 m` or deep inside the retained base opening (`baseDistance < -0.25`, at least 3 grid cells from any possible zero crossing) return immediately without evaluating warps or shapes.
  - `tidalCoalescence.ts` evaluates all 5 azimuthal harmonics ($n = 1, 2, 3$) using Chebyshev/multiple-angle algebra from $(q_x / q_r, q_y / q_r)$ with zero `atan2` calls in `sample()`.

## Measured Timing (Local Warm Benchmark, 60 Poses on 112x112 Grid)

| Variant | `update + 12,769 samples` | Full `PortalMetaballs.update()` (incl. marching + Earcut) | Peak Contour Vertices (Capacity 8,192) |
| --- | --- | --- | --- |
| `gemini-curl-eddies` | **~1.30 ms** (~102 ns/sample) | **~2.47 ms** | 1,000 |
| `gemini-tidal-coalescence` | **~1.41 ms** (~111 ns/sample) | **~2.61 ms** | 1,140 |

## Visual & Technical Limitations

- **Grid resolution floor (`STEP ≈ 0.0857 m`):** Feature widths are deliberately tuned `>= 0.35 m` so contours stay smooth, but during the brief (~0.2–0.4 s) instant of a neck pinch-off or a dissolving tidal tip crossing zero, a narrow waist momentarily spans 1–2 grid cells before cleanly parting.
- **High-wobble saturation:** To preserve diffeomorphic (non-folding) domain warps and stay cleanly within `+-4.65 m`, curl/domain-warp gain softly saturates via `wobble / (1 + c * wobble)` above `wobble = 1`. Motion and curvature still increase noticeably up to `2.5`, but without chaotic fold-over.
- **Outer cushion flattening under extreme settings:** At `wobble = 2.5`, if a simultaneous outward base-radius crest and an eddy lobe coincide near `r = 4.35–4.56 m`, the `smaxCubic` containment cushion gently arcs the outermost tip along the `4.56 m` boundary rather than allowing it to clip the `+-4.8 m` grid.
- **CPU-bound per-portal scaling:** Like all CPU-marched variants, frame cost scales linearly with the number of visible organic portals updated simultaneously. No live browser FPS profiling was performed in this offline pass.
