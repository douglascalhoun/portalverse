// Shared Midnight Tokyo Weft uniforms, lighting, wet rain PBR helpers & midnight fog.
#include "weft/frame"

struct Globals {
  // x: room elapsed time (s), y: rain intensity (0..1), z: static sky reveal (0..1), w: active mode (1 active / 0 preview)
  timeRain: vec4f,
  // xyz: player feet position (m), w: underground flag (1 when player in subway, 0 above ground)
  player: vec4f,
  // x: streetcar X (m), y: visible (0/1), z: solidOpacity (0..1), w: wireOpacity (0..1)
  trolley: vec4f,
  // x: subway train X (m), y: visible (0/1), z: doorOpen (0..1), w: unused
  subway: vec4f,
  // xy: footstep puddle ripple origin XZ, z: ripple age (s), w: rain count (active streaks)
  ripple: vec4f,
  // x: Block 32 dematerialize factor (0..1), y: demat flash (0..1), z: fog density, w: unused
  glitch: vec4f,
}
@group(1) @binding(0) var<uniform> G: Globals;

fn sat(x: f32) -> f32 { return clamp(x, 0.0, 1.0); }

fn hash12(p: vec2f) -> f32 {
  var p3 = fract(vec3f(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

fn hash21(n: f32) -> vec2f {
  let p = fract(vec2f(n * 0.1031, n * 0.1030) + vec2f(0.31, 0.73));
  let q = p + dot(p, p.yx + 33.33);
  return fract((q.xx + q.yx) * q.xy);
}

// Point-light contribution with smooth inverse-square rolloff (zero shadow-map overhead!)
fn pointLight(p: vec3f, n: vec3f, v: vec3f, lp: vec3f, lcol: vec3f, radius: f32, specPow: f32, specAmt: f32) -> vec3f {
  let toL = lp - p;
  let d2 = dot(toL, toL);
  if (d2 > radius * radius) { return vec3f(0.0); }
  let d = sqrt(d2) + 1e-4;
  let L = toL / d;
  let att = sat(1.0 - d / radius);
  let falloff = att * att / (1.0 + d2 * 0.045);
  let ndl = max(dot(n, L), 0.0);
  let h = normalize(L + v);
  let spec = pow(max(dot(n, h), 0.0), specPow) * specAmt;
  return lcol * falloff * (ndl + spec);
}

// Evaluates Tokyo Midnight ambient + moon key + localized neon/bar/subway/rooftop lighting
fn shadeMidnight(p: vec3f, n: vec3f, v: vec3f, albedo: vec3f, rough: f32, metal: f32) -> vec3f {
  let inSub = select(0.0, 1.0, p.y < -0.5);
  // Cool indigo midnight sky ambient above ground; damp slate-teal fluorescent fill underground
  let skyCol = mix(vec3f(0.08, 0.13, 0.24), vec3f(0.08, 0.12, 0.17), inSub);
  let grdCol = mix(vec3f(0.045, 0.032, 0.042), vec3f(0.04, 0.045, 0.06), inSub);
  let hemi = mix(grdCol, skyCol, n.y * 0.5 + 0.5);

  let moonDir = normalize(vec3f(-0.38, 0.82, 0.42));
  let moonNdl = max(dot(n, moonDir), 0.0) * (1.0 - inSub * 0.92);
  let hMoon = normalize(moonDir + v);
  let specPow = mix(64.0, 8.0, rough);
  let specAmt = mix(0.65, 0.12, rough) * (0.4 + 0.6 * metal);
  let moonSpec = pow(max(dot(n, hMoon), 0.0), specPow) * specAmt * (1.0 - inSub * 0.95);

  var light = hemi + vec3f(0.18, 0.27, 0.44) * moonNdl;
  var specLight = vec3f(0.25, 0.36, 0.58) * moonSpec;

  // Localized Tokyo Midnight Neon & Bar Lights (analytic, zero dynamic shadow cost!)
  if (p.y < -0.2) {
    // B1F Tokyo Subway: cool platform fluorescent + warm Yoru Bar amber + Cassette 88 cyan + moving train glow
    light += pointLight(p, n, v, vec3f(0.0, -1.0, -13.0), vec3f(0.55, 0.85, 1.15), 24.0, specPow, specAmt);
    light += pointLight(p, n, v, vec3f(-12.2, -1.5, 4.1), vec3f(1.25, 0.72, 0.22), 18.0, specPow, specAmt);
    light += pointLight(p, n, v, vec3f(-12.5, -1.5, -4.8), vec3f(0.18, 0.95, 1.1), 16.0, specPow, specAmt);
    light += pointLight(p, n, v, vec3f(12.2, -1.6, 5.4), vec3f(1.0, 0.32, 0.62), 16.0, specPow, specAmt);
    if (G.subway.y > 0.5) {
      light += pointLight(p, n, v, vec3f(G.subway.x, -2.2, -16.8), vec3f(1.15, 0.78, 0.35), 20.0, specPow, specAmt);
    }
  } else if (p.y > 10.2) {
    // 4F Lo-Fi Midnight Rooftop Bar warm paper lanterns & amber glow
    light += pointLight(p, n, v, vec3f(4.2, 16.0, -13.1), vec3f(1.35, 0.82, 0.26), 22.0, specPow, specAmt);
    light += pointLight(p, n, v, vec3f(13.0, 14.8, -13.6), vec3f(1.1, 0.75, 0.25), 11.0, specPow, specAmt);
  } else {
    // Street & 2F/3F Rain Alleys: crosswalk sodium amber, NW/NE cyan & pink neon bounce, moving streetcar glow
    light += pointLight(p, n, v, vec3f(0.0, 5.8, 0.0), vec3f(0.85, 0.54, 0.28), 26.0, specPow, specAmt);
    light += pointLight(p, n, v, vec3f(-11.0, 2.8, 11.2), vec3f(0.18, 0.88, 1.05), 14.0, specPow, specAmt);
    light += pointLight(p, n, v, vec3f(11.0, 4.0, -11.5), vec3f(1.05, 0.26, 0.55), 18.0, specPow, specAmt);
    if (G.trolley.y > 0.5) {
      light += pointLight(p, n, v, vec3f(G.trolley.x, 1.8, -3.2), vec3f(0.85, 0.95, 1.1) * G.trolley.z, 15.0, specPow, specAmt);
    }
  }

  // Wet midnight Fresnel rim sheen on rain-dampened surfaces
  let fresnel = pow(1.0 - sat(dot(n, v)), 3.0);
  let wetSheen = mix(vec3f(0.07, 0.14, 0.22), vec3f(0.16, 0.12, 0.18), sat(p.y * 0.08)) * fresnel * (1.0 - rough * 0.65);

  return albedo * light + specLight + wetSheen;
}

// Exponential midnight rain & subway mist fog
fn applyMidnightFog(col: vec3f, p: vec3f) -> vec3f {
  let d = length(frame.camPos - p);
  let inSub = select(0.0, 1.0, frame.camPos.y < -1.0);
  let fogCol = mix(vec3f(0.014, 0.02, 0.042), vec3f(0.022, 0.032, 0.055), inSub);
  let dens = select(G.glitch.z, G.glitch.z * 0.72, inSub > 0.5);
  let f = 1.0 - exp(-d * d * dens * dens);
  return mix(col, fogCol, sat(f));
}
