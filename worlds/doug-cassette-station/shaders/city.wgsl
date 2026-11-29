// Lonely Midnight Tokyo Architecture (static) & GPU-Animated Dynamic Entities (subway train,
// streetcar with Block 32 dissolve, spinning vinyl, 8 hidden cats with swishing tails,
// 3 live retro CRT screens, and Block 32 player polygon-glitch shell).
#include "./common"

@group(2) @binding(0) var<storage, read> cityVerts: array<f32>;
@group(2) @binding(1) var<storage, read> dynVerts: array<f32>;

struct COut {
  @builtin(position) pos: vec4f,
  @location(0) wp: vec3f,
  @location(1) n: vec3f,
  @location(2) col: vec3f,
  @location(3) @interpolate(flat) matId: u32,
  @location(4) @interpolate(flat) groupId: u32,
}

// =========================================================================
// 1. STATIC CITY ARCHITECTURE (10 floats / vertex)
// =========================================================================
@vertex fn vsCity(@builtin(vertex_index) vi: u32) -> COut {
  let o = vi * 10u;
  let wp = vec3f(cityVerts[o], cityVerts[o + 1u], cityVerts[o + 2u]);
  let n = vec3f(cityVerts[o + 3u], cityVerts[o + 4u], cityVerts[o + 5u]);
  let col = vec3f(cityVerts[o + 6u], cityVerts[o + 7u], cityVerts[o + 8u]);
  let matId = u32(cityVerts[o + 9u] + 0.5);

  var out: COut;
  out.wp = wp;
  out.n = n;
  out.col = col;
  out.matId = matId;
  out.groupId = 0u;
  out.pos = clipAt(wp);
  return out;
}

fn shadeCitySurface(i: COut) -> vec3f {
  let p = i.wp;
  let n = normalize(i.n);
  let v = normalize(frame.camPos - p);
  let t = G.timeRain.x;

  // Emissive HDR neon signs, lanterns, subway lights, glowing cat eyes & CRT bezels
  if (i.matId == 6u) {
    var glow = i.col;
    // Live animated retro CRT scanlines & attract-mode pulse on the 3 playable arcade screens!
    if (i.groupId >= 30u && i.groupId <= 32u) {
      let scan = 0.78 + 0.22 * sin(p.y * 140.0 - t * 9.0);
      let pulse = 0.85 + 0.25 * sin(t * 4.5 + f32(i.groupId) * 2.1);
      let bar = smoothstep(0.65, 0.98, sin(p.y * 18.0 + t * 3.2 + f32(i.groupId)));
      glow = glow * scan * pulse + vec3f(0.35, 0.45, 0.55) * bar;
    }
    return applyMidnightFog(glow, p);
  }

  var albedo = i.col;
  var rough = 0.82;
  var metal = 0.12;

  if (i.matId == 0u) {
    // Dark rain-soaked Tokyo concrete with subtle illuminated apartment window grid on tall towers!
    let streak = 0.86 + 0.14 * sin(p.x * 3.1 + p.z * 2.7 + sin(p.y * 0.8));
    albedo *= streak;
    rough = 0.68;
    if (abs(n.y) < 0.3 && p.y > 4.2 && p.y < 25.0) {
      let along = p.x * abs(n.z) + p.z * abs(n.x);
      let wx = fract(along * 0.48);
      let wy = fract(p.y * 0.34);
      let cell = vec2f(floor(along * 0.48), floor(p.y * 0.34));
      let rnd = hash12(cell + vec2f(floor(p.x * 0.1), floor(p.z * 0.1)));
      let inWin = step(0.24, wx) * step(wx, 0.76) * step(0.22, wy) * step(wy, 0.74);
      if (inWin > 0.5 && rnd > 0.78) {
        let winCol = select(vec3f(0.18, 0.75, 0.88), vec3f(1.15, 0.72, 0.24), rnd > 0.87);
        return applyMidnightFog(winCol * (0.55 + 0.45 * rnd), p);
      }
    }
  } else if (i.matId == 1u) {
    // Tokyo Subway Ceramic Tile with damp fluorescent specular & crisp tile joints
    let u = p.x * abs(n.z) + p.z * abs(n.x) + p.x * abs(n.y);
    let w = p.y * (1.0 - abs(n.y)) + p.z * abs(n.y);
    let gx = smoothstep(0.0, 0.05, fract(u * 1.8)) * (1.0 - smoothstep(0.95, 1.0, fract(u * 1.8)));
    let gy = smoothstep(0.0, 0.05, fract(w * 1.8)) * (1.0 - smoothstep(0.95, 1.0, fract(w * 1.8)));
    albedo *= 0.74 + 0.26 * gx * gy;
    rough = 0.36;
    metal = 0.22;
  } else if (i.matId == 2u) {
    // Brushed Dark Steel girders, trains & gates
    rough = 0.34;
    metal = 0.78;
  } else if (i.matId == 3u) {
    // Weathered Rust-Steel catwalks, torii arches & fire escapes
    rough = 0.62;
    metal = 0.56;
  } else if (i.matId == 4u) {
    // Warm cedar wood (Yoru Bar & Lo-Fi Rooftop Bar)
    let grain = 0.9 + 0.1 * sin(p.x * 14.0 + p.z * 11.0);
    albedo *= grain;
    rough = 0.48;
    metal = 0.08;
  } else if (i.matId == 5u) {
    // Dark reflective midnight prism glass
    rough = 0.16;
    metal = 0.72;
  }

  let lit = shadeMidnight(p, n, v, albedo, rough, metal);
  return applyMidnightFog(lit, p);
}

@fragment fn fsCity(i: COut) -> @location(0) vec4f {
  return vec4f(shadeCitySurface(i), 1.0);
}

// =========================================================================
// 2. DYNAMIC GPU-ANIMATED ENTITIES (11 floats / vertex)
// =========================================================================
@vertex fn vsDynamic(@builtin(vertex_index) vi: u32) -> COut {
  let o = vi * 11u;
  var wp = vec3f(dynVerts[o], dynVerts[o + 1u], dynVerts[o + 2u]);
  var n = vec3f(dynVerts[o + 3u], dynVerts[o + 4u], dynVerts[o + 5u]);
  let col = vec3f(dynVerts[o + 6u], dynVerts[o + 7u], dynVerts[o + 8u]);
  let matId = u32(dynVerts[o + 9u] + 0.5);
  let gid = u32(dynVerts[o + 10u] + 0.5);
  let t = G.timeRain.x;

  var hidden = false;

  if (gid == 1u) {
    // 3-Car Tokyo Underground Subway Train sliding smoothly East -> West
    if (G.subway.y < 0.5) { hidden = true; }
    wp.x += G.subway.x;
  } else if (gid == 2u) {
    // Street-Level Electro-Streetcar sliding smoothly East -> West along Z = -3.2
    if (G.trolley.y < 0.5) { hidden = true; }
    wp.x += G.trolley.x;
  } else if (gid == 3u) {
    // Spinning Lo-Fi Rooftop Bar Vinyl Record at (1.2, 14.3, -14.3)
    let a = t * 1.45;
    let c = cos(a);
    let s = sin(a);
    let rx = wp.x * c + wp.z * s;
    let rz = -wp.x * s + wp.z * c;
    wp = vec3f(rx + 1.2, wp.y + 14.3, rz - 14.3);
    n = vec3f(n.x * c + n.z * s, n.y, -n.x * s + n.z * c);
  } else if (gid >= 20u && gid <= 27u) {
    // Subtle swishing tails on all 8 hidden midnight cats!
    let phase = f32(gid - 20u) * 1.3;
    let sway = sin(t * 2.1 + phase) * 0.085;
    wp.x += sway;
    wp.z += cos(t * 1.7 + phase) * 0.04;
  } else if (gid == 40u) {
    // Block 32 Player Polygon-Glitch Shell (only shown when dematerializing near |X| > 26!)
    let eff = max(G.glitch.x, G.glitch.y);
    if (eff < 0.03 || G.timeRain.w < 0.5) {
      hidden = true;
    } else {
      let a = t * 1.8;
      let c = cos(a);
      let s = sin(a);
      let rx = wp.x * c + wp.z * s;
      let rz = -wp.x * s + wp.z * c;
      let j = sin(t * 42.0) * 0.07 * eff;
      wp = vec3f(rx, wp.y, rz) * (0.75 + 0.35 * eff) + G.player.xyz + vec3f(j, 1.25, -j);
    }
  }

  var out: COut;
  out.wp = wp;
  out.n = n;
  out.col = col;
  out.matId = matId;
  out.groupId = gid;
  out.pos = select(clipAt(wp), vec4f(0.0, 0.0, -2.0, 1.0), hidden);
  return out;
}

@fragment fn fsDynamic(i: COut) -> @location(0) vec4f {
  // Streetcar Block 32 polygon-wireframe dissolve near |X| > 25!
  if (i.groupId == 2u) {
    let solidOp = G.trolley.z;
    let wireOp = G.trolley.w;
    if (solidOp < 0.99) {
      let gx = abs(fract(i.wp.x * 2.2) - 0.5);
      let gy = abs(fract(i.wp.y * 2.2) - 0.5);
      let gz = abs(fract(i.wp.z * 2.2) - 0.5);
      let edge = step(0.42, max(gx, max(gy, gz)));
      let dither = hash12(floor(i.pos.xy * 0.5));
      if (edge > 0.5 && wireOp > 0.05) {
        return vec4f(applyMidnightFog(vec3f(0.18, 1.45, 1.65) * (0.6 + wireOp), i.wp), 1.0);
      }
      if (dither > solidOp) { discard; }
    }
  }
  return vec4f(shadeCitySurface(i), 1.0);
}
