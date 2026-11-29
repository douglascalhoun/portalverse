// The bloom's first step: the scene's bright parts (a soft knee above ~1), at half size, into the bloom chain's mip 0;
// weft's MipChain blurs it down from there and post.wgsl sums the levels back.
#include "./common"
#include "weft/fullscreen"

@group(2) @binding(0) var sceneTex: texture_2d<f32>;

@fragment fn fs(i: FullscreenOut) -> @location(0) vec4f {
  // (this pass's pixel is half a scene pixel: four scene texels under it, read with one bilinear tap each corner)
  let size = vec2f(textureDimensions(sceneTex, 0));
  let c = i.pos.xy * 2.0;
  var s = vec3f(0.0);
  s += textureSampleLevel(sceneTex, samp_linear, (c + vec2f(-0.5, -0.5)) / size, 0.0).rgb;
  s += textureSampleLevel(sceneTex, samp_linear, (c + vec2f(0.5, -0.5)) / size, 0.0).rgb;
  s += textureSampleLevel(sceneTex, samp_linear, (c + vec2f(-0.5, 0.5)) / size, 0.0).rgb;
  s += textureSampleLevel(sceneTex, samp_linear, (c + vec2f(0.5, 0.5)) / size, 0.0).rgb;
  s *= 0.25;
  let l = luminance(s);
  let knee = 0.6;
  let thr = 0.9;
  let soft = clamp(l - thr + knee, 0.0, 2.0 * knee);
  let w = max(soft * soft / (4.0 * knee + 1e-4), l - thr) / max(l, 1e-4);
  return vec4f(min(s * w, vec3f(40.0)), 1.0);
}
