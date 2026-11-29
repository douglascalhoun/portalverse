// The multisampled scene's depth into the layer's own (one sample a pixel): the nearest of a pixel's samples, so a
// player or a portal in front of a dune's edge is hidden by the dune only where the dune really is.
#include "weft/fullscreen"

@group(1) @binding(0) var msDepth: texture_depth_multisampled_2d;

struct DepthOut { @builtin(frag_depth) d: f32 }

@fragment fn fsDepth(i: FullscreenOut) -> DepthOut {
  let c = vec2i(i.pos.xy);
  var d = 0.0;
  for (var s = 0; s < 4; s++) { d = max(d, textureLoad(msDepth, c, s)); }
  return DepthOut(d);
}
