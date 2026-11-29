// Rain-slicked Midnight Tokyo Street, Zebra Crosswalk & Perpendicular Streetcar Boulevard:
// Drawn as 1 single 6-vertex quad at Y = 0 with physical `discard` cutouts for all 4 Tokyo Subway stairwells!
#include "./common"

struct SOut {
  @builtin(position) pos: vec4f,
  @location(0) wp: vec3f,
}

@vertex fn vsStreet(@builtin(vertex_index) vi: u32) -> SOut {
  let corners = array<vec2f, 6>(
    vec2f(-54.0, -54.0), vec2f(54.0, -54.0), vec2f(54.0, 54.0),
    vec2f(-54.0, -54.0), vec2f(54.0, 54.0), vec2f(-54.0, 54.0),
  );
  let xz = corners[vi];
  var o: SOut;
  o.wp = vec3f(xz.x, 0.0, xz.y);
  o.pos = clipAt(o.wp);
  return o;
}

fn inSubwayCutout(x: f32, z: f32) -> bool {
  // Exact match with MIDNIGHT_SUBWAY_OPENINGS in midnightLayout.ts!
  if (x >= -13.4 && x <= -7.6 && z >= 15.0 && z <= 17.8) { return true; }
  if (x >= 7.6 && x <= 13.4 && z >= 15.0 && z <= 17.8) { return true; }
  if (x >= -13.4 && x <= -7.6 && z >= -12.8 && z <= -10.0) { return true; }
  if (x >= 7.6 && x <= 13.4 && z >= -12.8 && z <= -10.0) { return true; }
  return false;
}

@fragment fn fsStreet(i: SOut) -> @location(0) vec4f {
  let wp = i.wp;
  if (inSubwayCutout(wp.x, wp.z)) { discard; }

  let p = wp.xz;
  let ax = abs(wp.x);
  let az = abs(wp.z);
  let t = G.timeRain.x;
  let rain = G.timeRain.y;

  // East-West perpendicular asphalt boulevard (|z| <= 5.8) vs N-S wet tiled pedestrian promenade
  let onRoad = 1.0 - smoothstep(5.6, 6.05, az);
  let tileUV = fract(p * 0.92);
  let mortar = smoothstep(0.0, 0.048, tileUV.x) * (1.0 - smoothstep(0.952, 1.0, tileUV.x))
             * smoothstep(0.0, 0.048, tileUV.y) * (1.0 - smoothstep(0.952, 1.0, tileUV.y));
  let tileHash = hash12(floor(p * 0.92));

  let roadBase = vec3f(0.015, 0.018, 0.026);
  let pedBase = (vec3f(0.026, 0.03, 0.042) + vec3f(tileHash * 0.018)) * (0.68 + mortar * 0.32);
  var col = mix(pedBase, roadBase, onRoad);

  // Worn rain-darkened Zebra Crosswalk carrying the North-South portal avenue
  let cwX = 1.0 - smoothstep(3.4, 3.75, ax);
  let cwZ = 1.0 - smoothstep(4.8, 5.3, az);
  let cwStripe = smoothstep(0.28, 0.36, fract(wp.z * 0.85)) * (1.0 - smoothstep(0.74, 0.82, fract(wp.z * 0.85)));
  col = mix(col, vec3f(0.24, 0.26, 0.30), cwX * cwZ * cwStripe * 0.58);

  // Dashed amber road center divider along Z = +2.0
  let outsideCw = smoothstep(3.8, 4.6, ax);
  let centerDash = (1.0 - smoothstep(0.05, 0.11, abs(wp.z - 2.0))) * smoothstep(0.32, 0.38, fract(wp.x * 0.35)) * outsideCw;
  col = mix(col, vec3f(0.55, 0.34, 0.08), centerDash * 0.62);

  // Glowing cyan sunken streetcar rails running East-West along Z = -3.2
  let railA = 1.0 - smoothstep(0.03, 0.085, abs(wp.z + 3.85));
  let railB = 1.0 - smoothstep(0.03, 0.085, abs(wp.z + 2.55));
  col += vec3f(0.14, 0.72, 0.92) * max(railA, railB) * 0.65;

  // Yellow curb tactile safety strip along Z = ±6.15
  let curb = 1.0 - smoothstep(0.08, 0.18, abs(az - 6.15));
  col = mix(col, vec3f(0.58, 0.42, 0.08), curb * 0.55);

  // Wet rain puddles & anisotropic neon reflection shimmer
  let puddleWave = sin(p.x * 0.34 + sin(p.y * 0.28) * 1.15) * cos(p.y * 0.31 - p.x * 0.19);
  let puddle = smoothstep(-0.08, 0.42, puddleWave) * mix(0.55, 1.0, rain);
  let vDir = normalize(frame.camPos - wp);
  let fresnel = pow(1.0 - sat(vDir.y), 2.1);
  let shimmer = sin(p.x * 3.4 + p.y * 1.6 + t * 0.85) * 0.16 + 0.84;

  // Localized Tokyo alley neon reflections pooled on the wet asphalt
  let nwGlow = vec3f(1.05, 0.38, 0.16) * (1.0 - smoothstep(2.0, 16.0, length(p - vec2f(-8.5, -10.5))));
  let neGlow = vec3f(0.12, 0.95, 0.92) * (1.0 - smoothstep(2.0, 16.0, length(p - vec2f(8.5, -10.5))));
  let swGlow = vec3f(0.95, 0.22, 0.62) * (1.0 - smoothstep(2.0, 16.0, length(p - vec2f(-10.5, 11.2))));
  let seGlow = vec3f(0.95, 0.72, 0.22) * (1.0 - smoothstep(2.0, 16.0, length(p - vec2f(9.5, 11.2))));
  let refl = (vec3f(0.06, 0.09, 0.18) + nwGlow * 0.55 + neGlow * 0.52 + swGlow * 0.5 + seGlow * 0.48) * shimmer;
  col += refl * mix(0.16, 0.78, puddle) * (0.28 + 0.72 * fresnel);

  // Moving streetcar headlight pool on the wet boulevard
  if (G.trolley.y > 0.5) {
    let vd = length(p - vec2f(G.trolley.x, -3.2));
    let pool = (1.0 - smoothstep(0.8, 6.8, vd)) * onRoad * G.trolley.z;
    col += vec3f(0.68, 0.88, 1.05) * pool * mix(0.28, 0.65, puddle);
  }

  // Animated falling raindrop micro-ripples in puddles
  let dropCell = fract(p * 1.45);
  let dropSeed = hash12(floor(p * 1.45));
  let dropPhase = fract(t * 1.08 + dropSeed);
  let dropDist = length(dropCell - vec2f(0.5));
  let dropRing = (1.0 - smoothstep(0.0, 0.062, abs(dropDist - dropPhase * 0.42))) * (1.0 - dropPhase) * puddle * rain;
  col += vec3f(0.32, 0.55, 0.72) * dropRing * 0.42;

  // Expanding player footstep puddle splash ring
  let rDist = length(p - G.ripple.xy);
  let rAge = G.ripple.z;
  let wave = rAge * 2.6;
  let stepRing = (1.0 - smoothstep(0.0, 0.38, abs(rDist - wave)))
               * (1.0 - smoothstep(0.15, 2.2, rAge))
               * (sin((rDist - wave) * 18.0) * 0.5 + 0.5);
  col += vec3f(0.26, 0.82, 0.96) * stepRing * 0.55;

  // Soft player footstep aura
  let pDist = length(p - G.player.xz);
  let pMask = select(0.0, 1.0, abs(G.player.y) < 1.2);
  col += vec3f(0.12, 0.32, 0.42) * (1.0 - smoothstep(0.3, 2.4, pDist)) * pMask * 0.22;

  return vec4f(applyMidnightFog(col, wp), 1.0);
}
