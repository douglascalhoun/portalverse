// Neuromancer / Lonely Midnight Tokyo Neon Dead-Channel Static Sky Dome (fullscreen, depthCompare: 'equal')!
#include "./common"
#include "weft/fullscreen"

@fragment fn fsSky(i: FullscreenOut) -> @location(0) vec4f {
  let dir = viewRay(i.uv);
  let elev = clamp(dir.y, 0.0, 1.0);
  let t = G.timeRain.x;
  let rain = G.timeRain.y;
  let reveal = G.timeRain.z;

  let skyUV = dir.xz / max(elev + 0.28, 0.28);
  let snapTime = floor(t * 24.0);
  let cell = floor(skyUV * 310.0);
  let snowA = fract(sin(dot(cell + vec2f(snapTime * 1.7, snapTime * 3.1), vec2f(127.1, 311.7))) * 43758.5453);
  let snowB = fract(sin(dot(cell * 0.5 + vec2f(snapTime * 0.9, snapTime * 2.3), vec2f(269.5, 183.3))) * 21345.12);
  let scanBand = sin(elev * 320.0 - t * 18.0) * 0.14 + 0.86;
  let trackingBar = smoothstep(0.92, 1.0, sin(elev * 9.0 - t * 0.55) * 0.5 + 0.5);

  let grain = mix(snowA, snowB, 0.42) * scanBand;
  let staticSky = vec3f(
    grain * 0.24 + trackingBar * 0.09,
    grain * 0.28 + trackingBar * 0.14,
    grain * 0.36 + trackingBar * 0.20,
  );

  // Subtle golden midnight stars peeking through the dead-channel static
  let starGrid = skyUV * 18.0;
  let starCell = floor(starGrid);
  let starLocal = fract(starGrid) - vec2f(0.5);
  let starHash = hash12(starCell);
  let starOff = vec2f(hash12(starCell + 13.7), hash12(starCell + 41.3)) * 0.6 - 0.3;
  let starDist = length(starLocal - starOff);
  let starTwinkle = sin(t * 3.4 + starHash * 31.4) * 0.35 + 0.65;
  let starPin = (1.0 - smoothstep(0.012, 0.085, starDist))
              * smoothstep(0.76, 0.98, starHash)
              * starTwinkle
              * smoothstep(0.14, 0.52, elev);
  let staticWithStars = staticSky + vec3f(1.2, 0.95, 0.48) * starPin * reveal;

  // Low drifting neon-underlit midnight rain clouds & smog veils
  let drift1 = skyUV + vec2f(t * 0.024, t * 0.012);
  let drift2 = skyUV * 1.85 + vec2f(-t * 0.018, t * 0.02);
  let wisp1 = sin(drift1.x * 1.8 + sin(drift1.y * 1.5) * 1.1) * cos(drift1.y * 1.6 - drift1.x * 0.6);
  let wisp2 = sin(drift2.x * 2.5 - drift2.y * 2.1 + 0.9) * 0.52;
  let cloudField = wisp1 + wisp2;

  let cloudThresh = mix(-0.05, -0.52, rain);
  let cloudMask = smoothstep(cloudThresh, cloudThresh + 0.95, cloudField) * smoothstep(0.02, 0.22, elev);

  let nightCloud = vec3f(0.014, 0.020, 0.042);
  let neonUnderGlow = mix(vec3f(0.14, 0.045, 0.085), vec3f(0.04, 0.14, 0.18), sin(dir.x * 2.2) * 0.5 + 0.5);
  let cloudCol = mix(nightCloud, neonUnderGlow, (1.0 - smoothstep(0.05, 0.46, elev)) * 0.72);

  let horizonCol = vec3f(0.036, 0.022, 0.048);
  let horizonFog = 1.0 - smoothstep(0.0, 0.28, elev);

  let cloudOp = clamp(cloudMask * mix(0.68, 0.92, rain) * (1.0 - reveal * 0.24), 0.22, 0.92);
  var col = mix(staticWithStars, cloudCol, cloudOp);
  col = mix(col, horizonCol, horizonFog * 0.92);

  return vec4f(col, 1.0);
}
