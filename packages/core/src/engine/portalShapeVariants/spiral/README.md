# Living spiral portal

Choose **Galaxy · Living spiral** under **K → Portal variation**.

**Galaxy layers** chooses one, two or three complete galaxies. Each galaxy has
its own full circumference of arms; **Arms per galaxy** independently chooses
2–8 arms. Layer spacing places the copies on real Z planes behind the original
threshold. Their angular speeds are 1, 0.67 and 0.41 times Portal speed, with
staggered orientations and slightly larger rear silhouettes. Moving sideways
changes their apparent relative positions, while the destination image stays
aligned through every opening.

The field in this folder describes a single galaxy, using variable-width swept
spiral curves and smooth unions. `engine/LayeredSpiralPortal.ts` builds the complete
copies, then packs their geometry and optional rims into the original aperture
and rim meshes. No extra destination render or material is needed. The portal's
walking threshold remains at the front plane, and each galaxy retains its core.

Arm length controls radial reach and angular extent. Thickness fattens the arms;
curl changes winding. Morphing drives independent bending and swelling along the
arms, while Portal wobble continues to affect the central opening. Blobby merging
softens the connections. For a quiet version, reduce length/curl and raise
thickness/merging. More layers can fill foreground gaps, so a single layer with
longer arms is the clearest starting point for judging an individual silhouette.

These are art-directed shapes, not an astrophysical simulation. Arms are sampled
into variable-radius spans and meshed on the shared 8.6 cm grid. Extremely thin
necks or slits can pass briefly through sub-grid widths. Depth stacks have higher
CPU cost than one plane. Spatial bins cull most curve segments during sampling,
and mesh bounds only scan drawn vertices. Live browser performance is unmeasured.

Validation includes actual offscreen Three WebGPU renders of one/three layers and
an oblique view; tests cover full galaxies at each Z plane, a clear walking core,
projection parallax, extreme slider combinations, control persistence and legacy
settings migration. Diagnostic renders use a striped stand-in for the destination,
not a live multiplayer room.
