// 100% GPU-Driven Midnight Rain Streaks (ZERO CPU particle loops! 1 single instanced draw call).
#include "./common"

struct RainOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
  @location(1) alpha: f32,
}

@vertex fn vsRain(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> RainOut {
  var out: RainOut;
  // Automatically hidden when underground or in background portal previews!
  if (G.timeRain.w < 0.5 || G.player.w > 0.5 || f32(ii) >= G.ripple.w) {
    out.pos = vec4f(0.0, 0.0, -2.0, 1.0);
    out.uv = vec2f(0.0);
    out.alpha = 0.0;
    return out;
  }

  let h1 = hash21(f32(ii) * 1.13 + 7.1);
  let h2 = hash21(f32(ii) * 3.71 + 19.3);
  let t = G.timeRain.x;
  let speed = 13.0 + h2.x * 5.5;
  let spanY = 20.0;

  // Rain box wraps seamlessly around the camera in XZ & Y
  let baseY = max(0.2, G.player.y - 3.0);
  let y = baseY + fract(h2.y - (t * speed) / spanY) * spanY;
  let rx = (fract(h1.x - frame.camPos.x / 34.0) - 0.5) * 34.0 + frame.camPos.x;
  let rz = (fract(h1.y - frame.camPos.z / 34.0) - 0.5) * 34.0 + frame.camPos.z;
  let center = vec3f(rx, y, rz);

  // Camera-facing slim vertical rain streak billboard with gentle wind slant
  let corners = array<vec2f, 6>(
    vec2f(-1.0, -1.0), vec2f(1.0, -1.0), vec2f(1.0, 1.0),
    vec2f(-1.0, -1.0), vec2f(1.0, 1.0), vec2f(-1.0, 1.0),
  );
  let q = corners[vi];
  let streakW = 0.011;
  let streakH = 0.44 + h2.x * 0.22;
  let slant = vec3f(-0.04, 1.0, 0.02);
  let wp = center + frame.camRight * (q.x * streakW) + slant * (q.y * streakH);

  let dist = length(center - frame.camPos);
  let fade = (1.0 - smoothstep(10.0, 22.0, dist)) * smoothstep(0.6, 2.2, dist) * smoothstep(0.05, 0.6, y);

  out.pos = clipAt(wp);
  out.uv = q * 0.5 + 0.5;
  out.alpha = fade * 0.34 * G.timeRain.y;
  return out;
}

@fragment fn fsRain(i: RainOut) -> @location(0) vec4f {
  let edgeX = 1.0 - abs(i.uv.x * 2.0 - 1.0);
  let edgeY = sin(i.uv.y * 3.14159265);
  let a = i.alpha * edgeX * edgeY;
  if (a < 0.005) { discard; }
  return vec4f(0.55, 0.78, 1.0, a);
}
