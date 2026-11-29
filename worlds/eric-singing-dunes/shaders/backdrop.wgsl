// The sky behind the dunes: drawn after them, only where nothing else is (its depth the far plane's), with high clouds,
// solar glare, daytime moon and the sun's disc.
#include "./common"
#include "weft/fullscreen"

@fragment fn fsSky(i: FullscreenOut) -> @location(0) vec4f {
  let d = viewRay(i.uv);
  return vec4f(skyBackdrop(d) + sunDisk(d), 1.0);
}
