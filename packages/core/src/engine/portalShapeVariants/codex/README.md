# Codex portal silhouettes

**Capillary drift** (`codex-capillary`) concentrates the motion in a single bud. Its tip rolls along the shoulder as its heavier end pulls away. The bud gets shorter and fuller during release. A broad swell persists on the doorway after the neck closes. At phase zero and default speed, the bud is free around 5 s and joined again at 11 s.

**Undertow fold** (`codex-undertow`) follows a longer arc. The two ends lift at different times. A fold can enclose a slit of the source room, open at one end, then separate into an independent crescent. At phase zero, compare 0 s (slit), 5 s (free ribbon), and 11 s (one tip joined).

## Geometry and motion

Each spine sweeps disks with continuously varying radii. For each span, sampling finds the point on its centreline that minimizes distance minus local radius. A polynomial smooth minimum joins the result to the main opening. One negative field supplies all destination windows, including the detached parts. The shared mesher handles the surface, rim and view coordinates.

Pose updates precompute the spine, span directions, radius slopes and bounding boxes. Sampling skips distant spans and saturates positive distances outside the blend band. Each instance evaluates the supplied clock directly, so revisiting a pose gives the same aperture. The animated base stays open and the field includes a 2.51 m radius disc throughout.

## References and limits

- Eggers and Dupont describe drop formation through the changing radius of a fluid column and the thinning of its neck. That informed the changing ratio of head width to neck width in Capillary drift. The model here choreographs both quantities and does not conserve fluid volume. [Drop Formation in a One-Dimensional Approximation of the Navier-Stokes Equation](https://arxiv.org/abs/physics/0110081)
- Bridson, Hourihan and Nordenstam describe procedural flow that can be evaluated directly in space and time. These silhouettes use that repeatability for active and preview portals. A small set of phased curves specifies the motion. [Curl-Noise for Procedural Fluid Flow](https://www.cs.ubc.ca/~rbridson/docs/bridson-siggraph2007-curlnoise.pdf)

The grid spacing is approximately 8.6 cm. Exactly when a thinning bridge or slit changes connectivity depends on how it intersects the grid. The fold's thin trailing lip occupies only a few cells at its narrowest point.

Four focused tests exercise separation and return, the walking core, base preservation and the outer envelope. Offscreen Metal renders at 0, 5, 11 and 16 s used the shared aperture mesh and a striped diagnostic destination material to inspect coverage. A warm local Node run over 300 poses measured median times of 0.18 ms for Capillary drift and 0.37 ms for Undertow fold per 113 × 113 field evaluation, including pose setup and using precomputed base distances. End-to-end browser frame time depends on the room and device.
