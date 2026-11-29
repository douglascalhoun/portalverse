# Prism · Energy field

A new option alongside the five preserved contenders. Uses Claude Prism's existing
3D galaxy, infinite stars and subsurface wisps. Removes glass refraction and reflected
highlights: panes are translucent, self-lit plasma, and two softly graduated channels
inside each hex frame carry flowing charge.

## Interaction

A 64×64 CPU stable-fluid solver advects velocity, performs eight Jacobi pressure
iterations, projects velocity and advects two dissipating charge dyes at 30 Hz.
Broad dye sources circulate around the player, including while idle; walking stirs
momentum rather than painting footprints. Dye and velocity modulate frame currents,
colour, plasma texture and the reveal shape. Noise supplies finer-than-grid detail.
Two linear-filtered RGBA8 textures interpolate the previous/current states each frame.

The reveal is smoothly irregular, computed per fragment, and bounded within 7 m of
the current player position. Old dye cannot light a trail beyond that envelope.
Presence fades on entering/leaving, but the field centre never trails behind feet.
Previews and high flight skip simulation; long frames run at most three steps.
Both opacity controls scale coverage and emitted light. Geometry and shading end at
14 m. Every texture, geometry and material is per-instance and disposed once.

## Sources and reuse

- Claude's preserved `../claude/` variant: galaxy, deep sky, analytic honeycomb,
  tracking helper and underfloor wisp construction.
- [WebGL Fluid Simulation](https://fluidsimulation.net/): requested visual reference
  for continuous flowing energy. No site code or assets copied.
- Local `garden-portfolio/src/features/text/UnseenLiquidTitlePlane.tsx`: reference
  for velocity advection, divergence, pressure iteration and gradient subtraction.
  New CPU solver implemented here; its GLSL/render-target code is not copied.
- Bruno Simon's Shield/Galaxy lessons informed the original Prism design; see its
  README for attribution. No additional third-party assets.

## Validation and limits

Unit coverage checks stationary charge, response to movement, clear boundaries,
active-only/bounded stepping, exact player tracking, radius and disposal. Offscreen
renders use Three's real WebGPU renderer with engine tone mapping, including active,
rest, motion and zero-opacity comparisons. The local solver benchmark measured about 0.30 ms per step (30 steps/second);
this is not a low-end hardware guarantee. A 1280×720 offscreen active-floor view
measured about 2.2 ms per render over 30 warmed renders. Setting both opacity
sliders to zero produced a pixel-identical image to hiding the floor.
Browser performance and the subjective feel of walking are still for live review. This is a development-only experiment.
