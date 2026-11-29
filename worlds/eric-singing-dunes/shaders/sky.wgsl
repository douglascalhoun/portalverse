// The desert's sky and air (included by common.wgsl, after the globals):
//   skyRadiance(dir)    cheap analytic Rayleigh + Mie + ozone desert sky (no sun disc), linear scene-referred HDR
//   skyBackdrop(dir)    richer fullscreen sky dome: skyRadiance + wind-streaked cirrus/altostratus + solar corona +
//                       daytime gibbous moon; matches skyRadiance seamlessly near and below the horizon
//   sunDisk(dir)        limb-darkened HDR sun disc (angular radius in G.sunDir.w)
//   skyAmbient(n)       cool cobalt zenith sky + directional horizon + warm sand ground bounce on a surface facing n
//   aerial(col, wp)     height-integrated desert dust + Rayleigh perspective + blowing-sand saltation veil + storm dust;
//                       fades into exact curved-horizon skyRadiance by 15.5 km so the 16 km mesh has no seam

// Atmospheric scattering & desert palette constants (linear scene-referred, calibrated for ACESFilmic @ 1.05 exposure)
const SKY_TAU_R = vec3f(0.050, 0.146, 0.420);      // Rayleigh zenith optical depth (deep cerulean-cobalt for ACES)
const SKY_TAU_O3 = vec3f(0.034, 0.040, 0.002);     // Chappuis ozone absorption: preserves rich blue overhead at low sun
const SKY_TAU_M_BASE = vec3f(0.018, 0.025, 0.040); // Desert mineral dust: warm quartz/ochre selective extinction
const SKY_DUST_TINT = vec3f(1.0, 0.58, 0.22);      // Deep golden-amber Saharan dust forward scatter
const SKY_BELT_TINT = vec3f(0.56, 0.34, 0.38);     // Anti-solar Belt of Venus dusty rose-apricot tint
const SKY_SAND_ALBEDO = vec3f(0.66, 0.45, 0.27);   // Mean erg sand reflectance for ground bounce & multiple scatter

fn hgPhase(mu: f32, g: f32) -> f32 {
  let g2 = g * g;
  return (1.0 - g2) / (12.566371 * pow(max(1.0 + g2 - 2.0 * g * mu, 1e-4), 1.5));
}

// Smooth spherical-shell air mass normalized to 1.0 at zenith (C-infinity, no horizon singularity)
fn skyAirMass(y: f32, h: f32) -> f32 {
  let cy = max(y, 0.0);
  let num = sqrt(cy * cy + 2.0 * h + h * h) - cy;
  let den = sqrt(1.0 + 2.0 * h + h * h) - 1.0;
  return num / den;
}

// Analytical integral of exp(-h(t)/H) along a segment of length dist from height h0 to h1 (overflow-safe)
fn skyExpIntegral(h0: f32, h1: f32, dist: f32, H: f32) -> f32 {
  let e0 = exp(-h0 / H);
  let x = (h1 - h0) / H;
  if (abs(x) < 1e-3) {
    return e0 * dist * (1.0 - 0.5 * x + x * x * 0.1666667);
  }
  let e1 = exp(-h1 / H);
  return dist * (e0 - e1) / x;
}

// Cheap desert sky light from a direction (no sun disc). Called once per terrain pixel inside aerial().
fn skyRadiance(d0: vec3f) -> vec3f {
  let d = normalize(vec3f(d0.x, max(d0.y, -0.025), d0.z));
  let L = G.sunDir.xyz;
  let mu = dot(d, L);
  let up = max(d.y, 0.0);
  let storm = sat(G.windT.w);
  let dust = sat(0.26 + 0.74 * storm);

  // Spherical-shell air masses: Rayleigh (8 km), ozone (22 km), low desert dust (2.0 km)
  let mR = skyAirMass(up, 0.0085);
  let mO = skyAirMass(up, 0.015);
  let mM = skyAirMass(up, 0.0020);

  let tauR = SKY_TAU_R * mR;
  let tauO = SKY_TAU_O3 * mO;
  let tauM = SKY_TAU_M_BASE * (0.65 + 2.35 * dust) * mM;
  let tauTot = tauR + tauO + tauM;
  let Tv = exp(-tauTot);
  let scatterFrac = vec3f(1.0) - Tv;

  // Phase functions: Rayleigh cos^2 lobe + desert mineral dust forward scatter
  let phaseR = 0.75 * (1.0 + mu * mu);
  let phaseM = hgPhase(mu, 0.58) * 0.56 + hgPhase(mu, 0.84) * 0.34 + hgPhase(mu, 0.945) * 0.10;

  // Normalize sun flux from G.sunColor so exposure tracks renderer lighting automatically
  let sun = G.sunColor.rgb;
  let sunLum = max(luma(sun), 0.1);
  let sunUnit = sun / sunLum;
  let sunScale = sunLum / 4.45;
  let lowSun = 1.0 - sat(L.y * 2.8);

  // Horizon warming: long sightlines through desert dust extinguish short blue wavelengths first
  let horizMask = pow(1.0 - up, mix(5.0, 2.6, dust));
  let horizBlueAtten = mix(vec3f(1.0), vec3f(1.06, 0.86, 0.48), horizMask * (0.72 + 0.22 * dust));
  let sunTop = mix(vec3f(0.84, 0.96, 1.10), sunUnit, 0.10 + 0.45 * storm);
  let sunLow = mix(sunUnit * vec3f(1.18, 0.76, 0.36), SKY_DUST_TINT, 0.42);

  // Single-scattering Rayleigh: deep saturated desert cerulean-cobalt overhead, warming cleanly toward horizon
  let rayleighWeight = tauR / max(tauTot, vec3f(1e-4));
  let rayleighLight = mix(sunTop, sunLow, horizMask * 0.68) * horizBlueAtten;
  var col = rayleighLight * rayleighWeight * scatterFrac * phaseR * (0.86 * sunScale);

  // Single-scattering desert dust Mie: warm golden haze hugging the horizon and sunward sky
  let mieWeight = tauM / max(tauTot, vec3f(1e-4));
  let mieCol = mix(SKY_DUST_TINT, vec3f(1.0, 0.68, 0.34), 0.35);
  col += sun * mieCol * mieWeight * scatterFrac * (0.042 + phaseM * (0.14 + 0.24 * dust)) * (0.26 + 0.74 * horizMask);

  // Multiple scattering + warm erg ground bounce: luminous golden-apricot sunward horizon, dusty peach-rose anti-solar
  let sunSide = sat(mu * 0.5 + 0.5);
  let beltBand = sstep(0.0, 0.08, up) * (1.0 - sstep(0.07, 0.24, up)) * lowSun * (1.0 - storm * 0.7);
  let antiHorizon = mix(vec3f(0.46, 0.37, 0.32), SKY_BELT_TINT, beltBand);
  let warmHorizon = mix(vec3f(0.86, 0.48, 0.20), vec3f(0.95, 0.52, 0.18), dust);
  let multiTint = mix(antiHorizon, warmHorizon, pow(sunSide, 1.35));
  let multiStrength = (0.035 + 0.56 * horizMask) * (0.90 + 0.35 * storm);
  col += multiTint * scatterFrac * multiStrength * sunScale;

  // Low-sun golden horizon apron directly beneath the afternoon sun
  let apron = pow(sat(mu), 4.0) * pow(1.0 - up, mix(5.8, 3.0, dust)) * lowSun;
  col += sun * vec3f(0.15, 0.060, 0.010) * apron * (0.95 + 0.5 * dust);

  // Rich golden-amber solar aureole framing the bright sun disc
  let aureole = hgPhase(mu, 0.74) * 0.016 + hgPhase(mu, 0.935) * 0.0055;
  col += sun * SKY_DUST_TINT * aureole * (0.88 + 0.72 * dust) * (0.55 + 0.45 * Tv.r);

  // Velvety deep-cobalt zenith clarity when air is clean
  let zenithPure = pow(up, 1.3) * (1.0 - storm * 0.82);
  col = mix(col, col * vec3f(0.52, 0.84, 1.20), zenithPure * 0.68);

  return max(col, vec3f(0.0));
}

// ---------------------------------------------------------------- backdrop-only sky details (clouds, glare, moon)

// 5-octave FBM with fine feathery detail for high-altitude cirrus/altostratus (uses dunes.wgsl vnoise)
fn skyCloudFbm(p: vec2f) -> f32 {
  var q = p;
  var acc = 0.0;
  var amp = 0.48;
  for (var i = 0; i < 5; i++) {
    acc += amp * vnoise(q);
    // Golden-angle-like rotation + 2.04x lacunarity breaks up any axis-aligned striping
    q = vec2f(q.x * 1.62 - q.y * 1.24, q.x * 1.24 + q.y * 1.62) + vec2f(5.7, 2.3);
    amp *= 0.50;
  }
  return acc;
}

// Wind-streaked high desert cirrus & distant altostratus wisps on a curved 9.5 km shell
// Returns vec4f(litColor, alpha)
fn skyCirrus(d: vec3f, L: vec3f, mu: f32, storm: f32) -> vec4f {
  // Vanish strictly before the 16 km terrain horizon so terrain->sky seam is exact
  let horizFade = sstep(0.025, 0.14, d.y);
  if (horizFade <= 0.001) { return vec4f(0.0); }

  // Curved spherical cloud dome at altitude Hc = 9.5 km
  let Rc = 6371.0;
  let Hc = 9.5;
  let t = sqrt(Rc * Rc * d.y * d.y + 2.0 * Rc * Hc + Hc * Hc) - Rc * d.y;
  let p = d.xz * t; // km on the cloud shell

  // Align cloud flow with the room's wind and drift slowly with time
  let wdir = normalize(G.wind.xy + vec2f(1e-5, 0.0));
  let wperp = vec2f(-wdir.y, wdir.x);
  let drift = G.windT.z * (0.020 + 0.003 * G.wind.z);
  let uv = vec2f(dot(p, wdir) - drift, dot(p, wperp));

  // Large-scale patchiness so ~70% of the deep cobalt desert dome remains open
  let coverNoise = vnoise(uv * vec2f(0.015, 0.024) + vec2f(4.1, -1.6)) * 0.72
                 + vnoise(uv * vec2f(0.036, 0.052) + vec2f(-2.8, 6.4)) * 0.28;
  let coverMask = sstep(0.38 - storm * 0.14, 0.74, coverNoise);

  // Layer 1: organic feathered mares'-tail cirrus (gentle 2.3:1 wind elongation + multi-scale curl warp)
  let q1 = uv * vec2f(0.048, 0.112);
  let w1 = vec2f(
    gnoise(q1 * 0.42 + vec2f(2.1, 5.4)),
    gnoise(q1 * 0.42 + vec2f(-6.3, 1.9))
  );
  let w2 = vec2f(
    gnoise(q1 * 1.15 + w1 * 0.75 + vec2f(-3.2, 4.7)),
    gnoise(q1 * 1.15 + w1 * 0.75 + vec2f(7.1, -2.5))
  );
  let q1w = q1 + w1 * 1.15 + w2 * 0.38;
  let f1 = skyCloudFbm(q1w);
  let wispDetail = vnoise(q1w * vec2f(2.2, 4.0) + w2 * 1.4 + vec2f(3.7, 8.1));
  let cirrus = sstep(0.46, 0.78, f1 * 0.80 + wispDetail * 0.24) * coverMask;

  // Layer 2: thin distant golden-lit altostratus ribbons across mid-elevation sky
  let q2 = uv * vec2f(0.024, 0.058) + vec2f(9.2, -4.8) + w1 * 0.65;
  let f2 = skyCloudFbm(q2);
  let altoBand = sstep(0.04, 0.20, d.y) * (1.0 - sstep(0.36, 0.72, d.y));
  let alto = sstep(0.52, 0.82, f2) * altoBand * 0.52;

  let dens = sat(cirrus * 0.78 + alto);
  if (dens <= 0.001) { return vec4f(0.0); }

  // 1-tap directional self-shadow toward the sun for luminous golden rims vs cool slate undersides
  let sunStep = L.xz * 2.1;
  let uvS = vec2f(dot(p + sunStep, wdir) - drift, dot(p + sunStep, wperp));
  let f1S = skyCloudFbm(uvS * vec2f(0.048, 0.112) + w1 * 1.15 + w2 * 0.38);
  let litEdge = sat(0.48 + (f1 - f1S) * 3.0);

  // Painterly afternoon cloud shading: warm apricot-gold sunlit wisps, bright silver-gold lining toward sun
  let sun = G.sunColor.rgb;
  let forward = 0.24 + hgPhase(mu, 0.66) * 1.35 + hgPhase(mu, 0.88) * 0.42;
  let directCol = sun * mix(vec3f(1.0, 0.74, 0.46), vec3f(1.08, 0.88, 0.64), litEdge) * (0.105 + 0.090 * forward);
  let shadowCol = mix(vec3f(0.16, 0.24, 0.42), vec3f(0.42, 0.30, 0.26), 0.45 * (1.0 - d.y));
  let cloudCol = mix(shadowCol, directCol, sat(0.28 + 0.72 * litEdge));

  let distFade = exp(-t * 0.0045) * horizFade * (1.0 - storm * 0.65);
  return vec4f(cloudCol, sat(dens * 0.62 * distFade));
}

// Faint waxing-gibbous daytime moon hanging in the eastern anti-solar cobalt sky
fn skyMoon(d: vec3f, L: vec3f, storm: f32) -> vec3f {
  let moonDir = normalize(vec3f(0.54, 0.52, 0.66));
  let md = dot(d, moonDir);
  if (md < 0.9975) { return vec3f(0.0); }

  let moonR = 0.0135;
  let mt1 = normalize(cross(vec3f(0.0, 1.0, 0.0), moonDir));
  let mt2 = cross(moonDir, mt1);
  let delta = d - moonDir * md;
  let mx = dot(delta, mt1) / moonR;
  let my = dot(delta, mt2) / moonR;
  let r2 = mx * mx + my * my;
  if (r2 >= 1.0) { return vec3f(0.0); }

  let r = sqrt(r2);
  let mz = sqrt(max(1.0 - r2, 0.0));
  // Outward surface normal on the moon sphere facing Earth along -moonDir
  let mn = normalize(mt1 * mx + mt2 * my - moonDir * mz);
  let NoL = dot(mn, L);
  // Flat lunar regolith phase illumination with soft terminator
  let phase = pow(sat(NoL + 0.03), 0.65) * sstep(-0.04, 0.14, NoL);

  // Subtle lunar maria markings
  let maria = 0.74 + 0.24 * vnoise(vec2f(mx, my) * 3.1 + vec2f(4.2, 1.7))
                   + 0.12 * vnoise(vec2f(mx, my) * 6.8 + vec2f(-1.3, 5.9));
  let edge = 1.0 - smoothstep(0.90, 1.0, r);
  let vis = sstep(0.08, 0.18, d.y) * (1.0 - storm * 0.88);
  // Additive daytime luminance: sunlit lunar face glows pale ivory above the deep cobalt sky
  return vec3f(0.36, 0.34, 0.30) * maria * phase * edge * vis;
}

// Fullscreen sky dome (used only by backdrop.wgsl): skyRadiance + cirrus + moon + solar corona/halo
fn skyBackdrop(d0: vec3f) -> vec3f {
  let d = normalize(d0);
  let L = G.sunDir.xyz;
  let mu = dot(d, L);
  let storm = sat(G.windT.w);

  var col = skyRadiance(d);

  // Fade all backdrop-only enhancements strictly to 0 near the horizon so terrain->sky meets seamlessly
  let aboveHorizon = sstep(0.015, 0.08, d.y);

  // High wind-streaked cirrus / altostratus wisps
  let clouds = skyCirrus(d, L, mu, storm);

  // Daytime waxing gibbous moon (partially veiled when cirrus drifts across it)
  col += skyMoon(d, L, storm) * (1.0 - clouds.a * 0.82);

  // Blend clouds over sky + moon
  col = mix(col, clouds.rgb, clouds.a);

  // Tight golden solar corona & subtle 22-degree ice-crystal halo (keeps crisp sun disc readability)
  let sun = G.sunColor.rgb;
  let corona = pow(sat(mu), 340.0) * 0.90 + pow(sat(mu), 52.0) * 0.10;
  let glare = sun * vec3f(1.0, 0.68, 0.30) * corona * (1.0 - storm * 0.55) * aboveHorizon;

  // Faint 22-degree parhelic ice halo (cos(22 deg) = 0.9272), strongest where thin cirrus catches the sun
  let haloDist = (mu - 0.9272) / 0.013;
  let haloRing = exp(-haloDist * haloDist) * (0.016 + 0.075 * clouds.a) * (1.0 - storm) * aboveHorizon;
  let haloTint = mix(vec3f(1.0, 0.72, 0.38), vec3f(0.68, 0.84, 1.0), sat(0.5 + haloDist * 0.35));
  col += glare + sun * haloTint * haloRing * 0.18;

  return max(col, vec3f(0.0));
}

// ---------------------------------------------------------------- the sun's disc

fn sunDisk(d0: vec3f) -> vec3f {
  let d = normalize(d0);
  let L = G.sunDir.xyz;
  let mu = dot(d, L);
  if (mu <= 0.0) { return vec3f(0.0); }
  let r = G.sunDir.w;
  let x = sqrt(max(1.0 - mu * mu, 0.0)) / r; // radial distance in solar radii
  if (x > 1.25) { return vec3f(0.0); }

  // Wavelength-dependent Eddington limb darkening: blazing cream-white core, warm amber limb
  let muLimb = sqrt(max(1.0 - min(x, 1.0) * min(x, 1.0), 0.0));
  let u = vec3f(0.52, 0.68, 0.84);
  let darkening = (vec3f(1.0) - u) + u * pow(muLimb, 0.85);
  let edge = 1.0 - smoothstep(0.93, 1.03, x);

  let storm = sat(G.windT.w);
  let horizAtten = sstep(-0.01, 0.03, d.y);
  let dustAtten = 1.0 - 0.78 * storm;
  return G.sunColor.rgb * darkening * edge * 1350.0 * dustAtten * horizAtten;
}

// ---------------------------------------------------------------- surface ambient fill (sky dome + sand bounce)

fn skyAmbient(n: vec3f) -> vec3f {
  let L = G.sunDir.xyz;
  let storm = sat(G.windT.w);
  let up = sat(n.y * 0.5 + 0.5);
  let sunAz = normalize(L.xz + vec2f(1e-5, 0.0));
  let towardSun = sat(dot(n.xz, sunAz) * 0.5 + 0.5);

  // Rich cool cobalt sky irradiance overhead so shadowed warm-ochre sand reads genuinely cool blue against gold
  let skyZenith = mix(G.skyFill.rgb * vec3f(0.36, 0.66, 1.18), vec3f(0.46, 0.36, 0.26), storm * 0.78);
  // Directional horizon fill: cool indigo-slate on the anti-solar side, warm amber toward the low sun
  let horizAnti = mix(vec3f(0.12, 0.22, 0.48), vec3f(0.44, 0.36, 0.28), storm * 0.72);
  let horizSun = mix(vec3f(0.46, 0.30, 0.16), vec3f(0.56, 0.38, 0.22), storm * 0.5);
  let skyHoriz = mix(horizAnti, horizSun, towardSun);

  // Upward normals drink deeply from the cobalt zenith; steep flanks mix in the directional horizon
  let dome = mix(skyHoriz, skyZenith, pow(sat(n.y), 0.62));
  let skyTerm = dome * (0.74 + 0.26 * towardSun) * up;

  // Warm golden sunlight bounced off the surrounding sand erg onto lower and steep faces
  let sunVis = sat(L.y * 2.4 + 0.2);
  let bounce = G.sunColor.rgb * SKY_SAND_ALBEDO * (0.062 * sunVis) * (0.68 + 0.55 * towardSun) * (1.0 - up * 0.88);

  return skyTerm + bounce;
}

// ---------------------------------------------------------------- aerial perspective & blowing-sand haze

fn aerial(col: vec3f, wp: vec3f) -> vec3f {
  let eye = frame.camPos;
  let ray = wp - eye;
  let dist = length(ray);
  let d = ray / max(dist, 1e-4);
  let L = G.sunDir.xyz;
  let mu = dot(d, L);

  // Exact curved-earth view direction matching vsTerrain's vertex curvature drop so 15.5 km blends seamlessly to backdrop
  let r2 = dot(ray.xz, ray.xz);
  let dCurved = normalize(vec3f(ray.x, ray.y - r2 / 12742000.0, ray.z));

  let h0 = max(eye.y, -50.0);
  let h1 = max(wp.y, -50.0);
  let dens = G.skyFill.w;
  let blow = G.windT.y;
  let storm = sat(G.windT.w);

  // 1. Ambient desert dust layer (900 m scale height) + storm dust
  let optDust = skyExpIntegral(h0, h1, dist, 900.0);
  let tauDust = dens * optDust + storm * 0.00042 * dist;

  // 2. Clean Rayleigh air layer (7500 m scale height) for cool distant depth on 3 km buttes & far draa
  let optAir = skyExpIntegral(h0, h1, dist, 7500.0);
  let tauAir = 1.6e-5 * optAir;

  // 3. Low blowing-sand saltation veil: a dense layer ~3.8 m deep above the player's feet height (G.eye.w)
  var tauBlow = 0.0;
  if (blow > 0.001) {
    let blowDist = min(dist, 900.0);
    let bh0 = max(eye.y - G.eye.w, 0.0);
    let bh1 = max(eye.y + d.y * blowDist - G.eye.w, 0.0);
    let optBlow = skyExpIntegral(bh0, bh1, blowDist, 3.8);
    tauBlow = blow * 0.0046 * optBlow;
  }

  // Wavelength-dependent extinction: Rayleigh scatters blue strongly, desert dust warms transmission
  let ext = tauDust * vec3f(0.84, 0.94, 1.12)
          + tauAir * vec3f(0.45, 0.95, 2.25)
          + tauBlow * vec3f(0.82, 0.96, 1.18);
  let T = exp(-ext);

  // Far sky match along the exact curved sightline
  let far = skyRadiance(dCurved);

  // Forward-scattered golden haze glow toward the sun + backlit saltation veil
  let sun = G.sunColor.rgb;
  let dustPhase = hgPhase(mu, 0.68) * 0.72 + hgPhase(mu, 0.90) * 0.28;
  let forwardGlow = sun * SKY_DUST_TINT * dustPhase * (0.14 + 0.34 * blow + 0.24 * storm);

  // Saltation veil carries warm sand-colored multiple scatter near the ground
  let blowWeight = sat(tauBlow / max(tauDust + tauAir + tauBlow, 1e-4));
  let blowScatter = (sun * 0.11 + G.skyFill.rgb * 0.28) * SKY_SAND_ALBEDO * 1.35;
  let baseScatter = mix(far, blowScatter, blowWeight * 0.58);

  // Past 11..15.5 km fade completely into exact skyRadiance(dCurved) so the 16 km mesh end is invisible
  let edge = smoothstep(11000.0, 15500.0, dist);
  let inscatter = mix(baseScatter + forwardGlow * (0.28 + 0.26 * blowWeight), far, edge);
  return mix(col * T + inscatter * (vec3f(1.0) - T), far, edge);
}
