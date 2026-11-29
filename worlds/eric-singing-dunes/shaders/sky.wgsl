// The desert's sky and air (included by common.wgsl, after the globals): what every draw asks of them —
//   skyRadiance(dir)    the sky's light from a direction (no sun disc), linear and scene-referred
//   sunDisk(dir)        the sun's disc, limb-darkened, added where the eye sees it
//   skyAmbient(n)       the sky's and the sand's bounced light on a surface facing n
//   aerial(col, wp)     a colour at world point wp seen through the air from the eye: the dust's extinction and its
//                       glow toward the sun, thickened near the ground by the blowing sand
// The far terrain fades into exactly skyRadiance of its direction, so the land meets the sky with no seam.

const SKY_ZENITH = vec3f(0.105, 0.24, 0.56);
const SKY_HORIZON = vec3f(0.86, 0.74, 0.6);
const SKY_DUST = vec3f(1.0, 0.72, 0.46);

fn hgPhase(mu: f32, g: f32) -> f32 {
  let g2 = g * g;
  return (1.0 - g2) / (12.566371 * pow(max(1.0 + g2 - 2.0 * g * mu, 1e-4), 1.5));
}

fn skyRadiance(d0: vec3f) -> vec3f {
  let d = normalize(vec3f(d0.x, max(d0.y, -0.02), d0.z));
  let L = G.sunDir.xyz;
  let mu = dot(d, L);
  let up = max(d.y, 0.0);
  // the gradient: deep blue overhead, a pale warm dusty band at the horizon (thicker the dustier the air)
  let dust = sat(G.windT.w + 0.25);
  let horizonBand = pow(1.0 - up, mix(5.0, 3.0, dust));
  var c = mix(SKY_ZENITH * (0.85 + 0.3 * up), SKY_HORIZON, horizonBand);
  // the sun's side of the sky warmer, the far side bluer (the Rayleigh's cos² lobe)
  c *= 1.0 + 0.18 * mu * mu;
  c = mix(c, c * vec3f(1.08, 0.97, 0.88), sat(mu * 0.5 + 0.5) * horizonBand);
  // the aureole round the sun: forward scattering off the dust, wide and narrow
  let sun = G.sunColor.rgb;
  c += sun * SKY_DUST * (hgPhase(mu, 0.76) * 0.05 + hgPhase(mu, 0.95) * 0.012) * (0.6 + dust);
  // low sun: the horizon under it glows gold
  let lowSun = 1.0 - sat(L.y * 3.0);
  c += sun * vec3f(0.35, 0.18, 0.06) * pow(sat(mu), 6.0) * horizonBand * lowSun;
  return c;
}

fn sunDisk(d: vec3f) -> vec3f {
  let mu = dot(normalize(d), G.sunDir.xyz);
  let r = G.sunDir.w;
  let x = sqrt(max(1.0 - mu * mu, 0.0)) / r; // radial distance in sun radii
  if (x > 1.2) { return vec3f(0.0); }
  let limb = sqrt(max(1.0 - min(x, 1.0) * min(x, 1.0), 0.0));
  let darkening = vec3f(0.4, 0.5, 0.6) + vec3f(0.6, 0.5, 0.4) * limb;
  let edge = 1.0 - smoothstep(0.92, 1.04, x);
  return G.sunColor.rgb * darkening * edge * 1400.0 * select(1.0, 0.0, mu < 0.0);
}

fn skyAmbient(n: vec3f) -> vec3f {
  // the sky dome's light, bluer from above, the sun's side warmer; and the sand's own bounce from below
  let up = n.y * 0.5 + 0.5;
  let skyUp = G.skyFill.rgb;
  let skySide = mix(SKY_HORIZON * 0.55, skyUp, 0.5);
  let sky = mix(skySide, skyUp, up);
  let bounce = G.sunColor.rgb * vec3f(0.55, 0.4, 0.26) * 0.12 * sat(G.sunDir.y * 2.0 + 0.2);
  let towardSun = sat(dot(n.xz, normalize(G.sunDir.xz + vec2f(1e-5))) * 0.5 + 0.5);
  return sky * (0.85 + 0.3 * towardSun) * up + bounce * (1.0 - up);
}

// the air between the eye and wp
fn aerial(col: vec3f, wp: vec3f) -> vec3f {
  let eye = frame.camPos;
  let ray = wp - eye;
  let dist = length(ray);
  let d = ray / max(dist, 1e-4);
  // the dust thins with height (a 900 m scale height); integrated along the ray
  let H = 900.0;
  let dy = d.y;
  let h0 = max(eye.y, -50.0);
  var optical = 0.0;
  if (abs(dy) < 1e-3) { optical = exp(-h0 / H) * dist; }
  else { optical = H * (exp(-h0 / H) - exp(-(h0 + dy * dist) / H)) / dy; }
  let dens = G.skyFill.w;
  // the blowing sand: a dense layer a few metres deep, only when the wind's lifting it
  let blow = G.windT.y;
  let lowLayer = blow * 0.004 * min(dist, 900.0) * exp(-max(min(eye.y, wp.y) - G.eye.w, 0.0) / 4.0);
  let tau = dens * optical + lowLayer + G.windT.w * 0.00035 * dist;
  let T = exp(-tau * vec3f(0.82, 0.92, 1.08));
  let far = skyRadiance(vec3f(d.x, max(d.y, 0.0) * 0.6, d.z));
  let mu = dot(d, G.sunDir.xyz);
  let glow = G.sunColor.rgb * SKY_DUST * hgPhase(mu, 0.7) * 0.25 * (1.0 + 2.0 * blow);
  // (past 12 km, all the way to the sky: the mesh ends at ~16 km and must not be seen to)
  let edge = smoothstep(11000.0, 15500.0, dist);
  let inscatter = mix(far + glow * 0.3, far, edge);
  return mix(col * T + inscatter * (1.0 - T), far, edge);
}
