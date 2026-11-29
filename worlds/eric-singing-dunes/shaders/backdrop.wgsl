// The sky behind the dunes: drawn after them, only where nothing else is (its depth the far plane's), the sun's disc
// in it.
#include "./common"
#include "weft/fullscreen"

@fragment fn fsSky(i: FullscreenOut) -> @location(0) vec4f {
  let d = viewRay(i.uv);
  return vec4f(skyRadiance(d) + sunDisk(d), 1.0);
}
