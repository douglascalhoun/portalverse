# Prism · Energy field

An option alongside the five preserved contenders. Uses Claude Prism's existing
3D galaxy, infinite stars and quieter subsurface wisps. Soft plasma panes and faint
energy inside hex frames replace glass reflection and refraction.

## Interaction

A 64×64 CPU fluid solver runs at 30 Hz. The pool starts with a smooth distribution
of two charge dyes. There are no orbiting sources or footstep dye emissions.
Walking pushes nearby velocity; neighbouring momentum is smoothed for viscosity,
eight Jacobi pressure iterations project the flow, and it advects the existing dye.
Drag settles the disturbance after stopping. Idle forcing is barely perceptible.

The shader displays the interpolated dye directly inside the frame channels. No
scrolling noise, bright travelling streaks or phase-reset animation drives the frames.
Two linear-filtered RGBA8 textures smooth the 30 Hz updates. This is a continuous
2D pool viewed through the frames; the solver does not treat hex walls as obstacles.

A softly irregular reveal remains bounded within 7 m of the current player position.
Old fluid cannot light a trail beyond it. Presence fades on entering/leaving but the
field centre never trails behind feet. Previews and high flight skip simulation;
long frames run at most three steps. Arrival and teleport do not inject impulses.
Both opacity controls scale coverage and emission. Geometry ends at 14 m and all
textures, geometry and material are owned and disposed by each instance.

## Sources and reuse

- Claude's preserved `../claude/` variant: galaxy, sky, honeycomb, tracking helper
  and underfloor wisp construction.
- [WebGL Fluid Simulation](https://fluidsimulation.net/): requested fluid reference.
  No site code or assets copied.
- Local `garden-portfolio/src/features/text/UnseenLiquidTitlePlane.tsx`: reference
  for velocity advection, divergence, pressure iteration and gradient subtraction.
  New CPU solver here; its GLSL/render-target code is not copied.
- Bruno Simon's Shield/Galaxy lessons informed the original Prism design; see its
  README for attribution. No additional third-party assets.

## Validation

Tests cover settled initial charge, walking displacement, motion settling, arrival
and teleport, active-only/bounded stepping, tracking, radius and resource disposal.
Offscreen Three WebGPU renders cover idle, a simulated walk and zero opacity versus
hidden floor. Browser walking feel and low-end GPU performance still need live review.
This remains a development-only experiment.
