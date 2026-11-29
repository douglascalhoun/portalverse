# Flowing whirlpool

This is a separate option from the committed **Living spiral**. It evaluates
continuous logarithmic spiral bands rather than sweeping discrete capsule chains.

The starting curve is `theta = cot(pitch) * ln(r / r0)`. Equivalently,
`r = r0 * exp(theta * tan(pitch))`; pitch is the angle between the spiral tangent
and the tangent of a circle. The periodic angular field distributes the chosen
number of arms around the opening. Rounded radial support tapers their ends.

This is a simplified graphic outline, not an astrophysical simulation. Primary
research motivating the initial spiral parameterization:

- Roelof Bottema, *Simulations of normal spiral galaxies* (2003), section on
  spiral structure and logarithmic functionality:
  <https://academic.oup.com/mnras/article/344/2/358/1121150>
- Caltech/NED's *Spiral Structure* reference describes logarithmic spirals and
  cautions that real arms depart from ideal curves:
  <https://ned.ipac.caltech.edu/level5/STRUCTURE/spst.html>

## Evolution

The pattern rotates slowly, but rotation is only one component. Smooth 3D value
noise advances through time; traveling radial shear changes the local winding,
noise modulates band width and reach, and breakup can erase/rejoin portions of
the arms. These effects change the silhouette even after its rotation is removed.
The focused test explicitly de-rotates samples and checks this distinction.

Controls are pitch, arm count, reach, thickness, evolution and breakup. Common
Portal speed controls the clock; Portal wobble affects the preserved central
opening. Evolution zero gives the ideal steady rotating curve. All controls are
saved independently and included in JSON exports. Layer controls from Living
spiral are hidden because this option is one continuously evolving field.

## Mesh quality and limits

Two bounded secant refinements locate each contour intersection more accurately
than simple grid interpolation. This reduces drift at curved tips without
changing earlier comparison designs. The mesh still uses the shared 8.6 cm grid;
very thin necks or islands can cross its resolution limit during breakup. High
width with many tightly pitched arms can merge into a nearly continuous disc.
The full base opening stays traversable at every time and setting.

Offscreen Three WebGPU inspection covers multiple times, tight/loose pitch,
outline on/off, and evolution strength. These renders use a diagnostic destination
material, not a live room; in-browser performance remains unmeasured.
