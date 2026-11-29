# Perihelion

The forcefield has a clear centre and a bevel along each honeycomb edge. A second optical interface appears 42 mm beneath the first. Looking across the floor separates the blue and violet returns, and opposing bevel facets catch different amounts of light. A continuous 6.3 m field follows the player. The geometry ends at the 14 m walk radius.

The galaxy uses one seeded 1024 × 1024 optical atlas. A worker paints an asymmetric pair of spiral arms, shorter spurs, turbulent extinction filaments, blue stellar associations and their pink emission clouds. Immutable pixels are cached across mounts. Each instance owns its GPU texture. A cooperative fallback paints the same data in small batches when workers are unavailable.

The three celestial projections lie at virtual depths of 195, 103 and 68 m. At the default speed their angular rates are 2.75°, 4.64° and 7.56° per second. A stationary population stays embedded in the moving luminous arms, so they retain texture while the nearer clouds and clusters overtake them. Astronomical distances and orbital periods are compressed for the crossing.

## References

Bruno Simon's Three.js Journey shield example (lesson 12, `Shield.js` and `hexagons.png`) informed the separate edge/fill response and animated emissive variation. His galaxy example (lesson 16, `script.js`) informed the placement of clustered light along spiral branches with local scatter. The NGC 4536 composition supplied with the challenge guided the warm central light, brown absorption, blue associations and pink H II colours. All atlas pixels and shader code here are procedural and original.
