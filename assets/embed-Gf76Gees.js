import{d as ce,_ as ve,e as Xl,f as Ql,g as Jl,h as ec,b as qs,a as ht,c as pt,C as tc,m as nc,l as Fo,i as sc,R as Qn,j as Do,T as ac,k as hi,n as rc}from"./weft-CqVi-hud.js";import{_ as Et}from"./0134ebe961d6-BPyIYE5E.js";import{_ as Bs,a as oc,b as os}from"./4c2d62fa9ed9-DBK0jrhW.js";import{_ as kn}from"./ce21e3d01949-BzXm4gd_.js";import{_ as lo}from"./590aed449e54-DVl_tClP.js";import{M as pi}from"./mipgen-Cgko_wvh.js";const ic=["terrain","land","haven","city","rocks","flora","hero","glider","bison","opaque","sky","stars","aurora","water","air","fire","smoke","glass","late"],Pe={name:"World",size:1024,align:16,fields:[{name:"sunDir",offset:0,size:12,type:"vec3f"},{name:"sunCos",offset:12,size:4,type:"f32"},{name:"moonDir",offset:16,size:12,type:"vec3f"},{name:"exposure",offset:28,size:4,type:"f32"},{name:"wind",offset:32,size:16,type:"vec4f"},{name:"cascades",offset:48,size:256,type:"array",array:{count:4,stride:64,elem:"mat4x4f"}},{name:"splits",offset:304,size:16,type:"vec4f"},{name:"shadowParams",offset:320,size:16,type:"vec4f"},{name:"site",offset:336,size:16,type:"vec4f"},{name:"haze",offset:352,size:16,type:"vec4f"},{name:"terrainLevels",offset:368,size:80,type:"array",array:{count:5,stride:16,elem:"vec4f"}},{name:"ground",offset:448,size:16,type:"vec4f"},{name:"sunTrue",offset:464,size:16,type:"vec4f"},{name:"moon",offset:480,size:16,type:"vec4f"},{name:"night",offset:496,size:16,type:"vec4f"},{name:"eqX",offset:512,size:16,type:"vec4f"},{name:"eqY",offset:528,size:16,type:"vec4f"},{name:"eqZ",offset:544,size:16,type:"vec4f"},{name:"aurora0",offset:560,size:16,type:"vec4f"},{name:"aurora1",offset:576,size:16,type:"vec4f"},{name:"aurora2",offset:592,size:16,type:"vec4f"},{name:"aurora3",offset:608,size:16,type:"vec4f"},{name:"lamps",offset:624,size:256,type:"array",array:{count:16,stride:16,elem:"vec4f"}},{name:"glow",offset:880,size:16,type:"vec4f"},{name:"cave",offset:896,size:128,type:"array",array:{count:8,stride:16,elem:"vec4f"}}]},Ie={name:"CloudSky",size:64,align:16,fields:[{name:"e1",offset:0,size:16,type:"vec4f"},{name:"e2",offset:16,size:16,type:"vec4f"},{name:"map",offset:32,size:16,type:"vec4f"},{name:"dome",offset:48,size:16,type:"vec4f"}]},Ee={name:"WeatherU",size:80,align:16,fields:[{name:"wet",offset:0,size:16,type:"vec4f"},{name:"flash",offset:16,size:16,type:"vec4f"},{name:"flashC",offset:32,size:16,type:"vec4f"},{name:"flashL",offset:48,size:16,type:"vec4f"},{name:"fall",offset:64,size:16,type:"vec4f"}]},mi={name:"TerrainU",size:32,align:16,fields:[{name:"grid",offset:0,size:16,type:"vec4f"},{name:"debug",offset:16,size:16,type:"vec4f"}]},gi={name:"VOut",size:64,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"world",offset:16,size:12,type:"vec3f"},{name:"curved",offset:32,size:12,type:"vec3f"},{name:"morph",offset:44,size:4,type:"f32"},{name:"spacing",offset:48,size:4,type:"f32"}]},vi=`struct Frame {
  viewProj: mat4x4f,
  _p1: mat4x4f,
  _p2: mat4x4f,
  _p3: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f,
}`,lc=`struct World {
  _p0: vec3f, _p1: f32,
  _p2: vec3f, _p3: f32,
  _p4: vec4f,
  _p5: array<mat4x4f, 4>,
  _p6: vec4f,
  _p7: vec4f,
  _p8: vec4f,
  _p9: vec4f,
  terrainLevels: array<vec4f, 5>,
}`,wt=`fn levelE(i: i32, xz: vec2f) -> f32 {
  let L = world.terrainLevels[i];
  let d = abs(xz - L.zw);
  return max(d.x, d.y) / L.x;
}`,$s=`fn heightAtLevel(i: i32, xz: vec2f) -> f32 {
  let uv = levelUv(i, xz);
  return textureSampleLevel(heights, samp_linear, uv, i, 0.0).r;
}`,Ha=`fn terrainHeight(xz: vec2f) -> f32 {
  var f = 0;
  while (f < TERRAIN_LEVELS - 1 && levelE(f, xz) >= 1.0) { f++; }
  let hf = heightAtLevel(f, xz);
  if (f == TERRAIN_LEVELS - 1) { return hf; }
  let tf = smoothstep(0.85, 0.98, levelE(f, xz));
  if (tf <= 0.0) { return hf; }
  var h = heightAtLevel(TERRAIN_LEVELS - 1, xz);
  for (var i = TERRAIN_LEVELS - 2; i > f; i--) {
    let e = levelE(i, xz);
    if (e < 1.0) { h = mix(heightAtLevel(i, xz), h, smoothstep(0.85, 0.98, e)); }
  }
  return mix(hf, h, tf);
}`,xi=`struct VOut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
  @location(1) curved: vec3f,
  @location(2) morph: f32,
  @location(3) spacing: f32,
}`,yi=`fn _weft_orig_vs(vi: u32, ii: u32) -> VOut {
  let node = nodes[ii];
  let N = u32(T.grid.x);
  let W = N + 3u;
  let k = vec2u(vi % W, vi / W);
  let edge = vec2<bool>(k.x == 0u || k.x == W - 1u, k.y == 0u || k.y == W - 1u);
  var g = vec2f(clamp(vec2i(k) - 1, vec2i(0), vec2i(i32(N))));
  let step = node.z / f32(N);
  var xz = node.xy + g * step;
  let range = T.grid.y * exp2(node.w);
  let hApprox = terrainHeight(xz);
  let d = distance(vec3f(xz.x, hApprox, xz.y), frame.camPos);
  let morph = saturate((d - range * T.grid.z) / (range * (1.0 - T.grid.z)));
  g -= fract(g * 0.5) * 2.0 * morph;
  xz = node.xy + g * step;
  let spacing = step * (1.0 + morph);
  var h = patchHeight(xz, spacing);
  if (any(edge)) {
    var fall = 0.0;
    for (var a = 0; a < 2; a++) {
      if (!edge[1 - a]) { continue; }
      var e = vec2f(0.0);
      e[a] = step;
      fall = max(fall, max(max(abs(patchHeight(xz + e, spacing) - h), abs(patchHeight(xz - e, spacing) - h)),
        max(abs(patchHeight(xz + 2.0 * e, spacing) - h), abs(patchHeight(xz - 2.0 * e, spacing) - h))));
    }
    h -= 0.5 + step * 0.5 + fall * 1.5;
  }
  let p = vec3f(xz.x, h, xz.y);
  let hd = distance(xz, frame.camPos.xz);
  var c = p;
  c.y -= hd * hd / (2.0 * T.grid.w);
  c.y -= smoothstep(0.93, 1.0, levelE(TERRAIN_LEVELS - 1, xz)) * 3000.0;
  var o: VOut;
  o.pos = frame.viewProj * vec4f(c, 1.0);
  o.world = p;
  o.curved = c;
  o.morph = morph;
  o.spacing = spacing;
  return o;
}`,cc=ce({id:"worlds/eric-ember-havens/havens/world/terrainpatch.wgsl",label:"terrainpatch",code:vi+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(2) var samp_linear: sampler;
`+lc+`
@group(0) @binding(1) var<uniform> world: World;
@group(3) @binding(6) var heights: texture_2d_array<f32>;
const TERRAIN_LEVELS = 5;
fn levelUv(i: i32, xz: vec2f) -> vec2f {
  let L = world.terrainLevels[i];
  return (xz - L.zw + L.x) / (2.0 * L.x);
}
`+wt+`
`+$s+`
`+Ha+`
struct TerrainU {
  grid: vec4f,
}
@group(2) @binding(0) var<uniform> T: TerrainU;
@group(2) @binding(1) var<storage, read> nodes: array<vec4f>;
`+xi+`
`+yi+`
override WEFT_INST_BIAS: f32 = 0.0;
`+Et+`
`+Bs,files:["worlds/eric-ember-havens/havens/world/terrainpatch.wgsl","worlds/eric-ember-havens/havens/world/world.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-ember-havens/havens/world/cloudsky.wgsl","worlds/eric-ember-havens/havens/weather/weather.wgsl"],runs:[1,2,4,10,2,29,13,1,9,23,1,36,25,1,45,26,1,51,27,1,378,31,1,384,36,1,390,40,1,398,54,0,12,56,0,15,59,0,19,66,0,27,69,0,31,81,0,44,84,0,48,95,0,60,107,0,73],reflect:{structs:{Frame:ve,World:Pe,CloudSky:Ie,WeatherU:Ee,TerrainU:mi,VOut:gi},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},world:{name:"world",group:0,binding:1,kind:"uniform",type:"World",struct:"World"},cloudSky:{name:"cloudSky",group:3,binding:9,kind:"uniform",type:"CloudSky",struct:"CloudSky"},weatherU:{name:"weatherU",group:3,binding:11,kind:"uniform",type:"WeatherU",struct:"WeatherU"},T:{name:"T",group:2,binding:0,kind:"uniform",type:"TerrainU",struct:"TerrainU"},skyIrradiance:{name:"skyIrradiance",group:3,binding:5,kind:"storage",type:"array<vec4f,4>",elem:"vec4f",access:"read"},nodes:{name:"nodes",group:2,binding:1,kind:"storage",type:"array<vec4f,0>",elem:"vec4f",access:"read"},transmittanceLut:{name:"transmittanceLut",group:3,binding:0,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},multiScatLut:{name:"multiScatLut",group:3,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},skyViewLut:{name:"skyViewLut",group:3,binding:2,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},aerialLut:{name:"aerialLut",group:3,binding:3,kind:"texture",type:"texture_3d<f32>",texture:{dim:"3d",sample:"float",multisampled:!1}},shadowMap:{name:"shadowMap",group:3,binding:4,kind:"texture",type:"texture_depth_2d_array",texture:{dim:"2d-array",sample:"depth",multisampled:!1}},heights:{name:"heights",group:3,binding:6,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},terrainShadow:{name:"terrainShadow",group:3,binding:7,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},auroraDome:{name:"auroraDome",group:3,binding:10,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},cloudShadowTex:{name:"cloudShadowTex",group:3,binding:8,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs",stage:"vertex",resources:["nodes","T","world","heights","samp_linear","frame"],overrides:["WEFT_INST_BIAS"]}],overrides:{WEFT_INST_BIAS:{type:"f32"}}}});let wi="/portalverse/assets";function av(a){wi=a.replace(/\/$/,"")}const qa=a=>`${wi}/${a}`,fc=a=>fetch(qa(a)),tr=new Map;function bi(a,e="auto"){let n=tr.get(a);return n||(n=fetch(a,{priority:e}).then(t=>{if(!t.ok)throw new Error(`${a}: ${t.status}`);return t.blob()}),n.catch(()=>tr.delete(a)),tr.set(a,n)),n}const _i={iphone16:{label:"iPhone 16",phone:!0,msaa:1,shadowPx:1024,terrainShadowPx:512,cascades:3,staggerFarCascades:!0,terrainEvery:12,cloudEvery:3,bloomLevels:4,smudge:!1,ao:!1,rays:!1,motionBlur:!1,sceneDepthFormat:"rgba16float",temporalUpscale:!1,maxImage:2048,archTexPx:512,gpuCull:!1,floraReach:.5,floraShadows:1,maxPixelRatio:2,startScale:.7,minScale:.45,budget:24,frameCap:30},m1air:{label:"M1 Air · 8 GB",phone:!1,msaa:1,shadowPx:1024,terrainShadowPx:512,cascades:3,staggerFarCascades:!0,terrainEvery:12,cloudEvery:3,bloomLevels:4,smudge:!1,ao:!1,rays:!1,motionBlur:!1,sceneDepthFormat:"rgba16float",temporalUpscale:!1,maxImage:4096,archTexPx:1024,gpuCull:!0,floraReach:.6,floraShadows:1,maxPixelRatio:1.25,startScale:.75,minScale:.5,budget:28,frameCap:30},m1pro16:{label:"M1 Pro · 16 GB",phone:!1,msaa:4,shadowPx:1024,terrainShadowPx:1024,cascades:4,staggerFarCascades:!0,terrainEvery:8,cloudEvery:2,bloomLevels:5,smudge:!0,ao:!0,rays:!0,motionBlur:!0,sceneDepthFormat:"rgba16float",temporalUpscale:!1,maxImage:4096,archTexPx:1024,gpuCull:!0,floraReach:.75,floraShadows:2,maxPixelRatio:1.5,startScale:.8,minScale:.5,budget:14,frameCap:0},m5air:{label:"M5 Air",phone:!1,msaa:4,shadowPx:1280,terrainShadowPx:1024,cascades:4,staggerFarCascades:!0,terrainEvery:6,cloudEvery:2,bloomLevels:5,smudge:!0,ao:!0,rays:!0,motionBlur:!0,sceneDepthFormat:"rgba16float",temporalUpscale:!1,maxImage:4096,archTexPx:1024,gpuCull:!0,floraReach:.85,floraShadows:2,maxPixelRatio:1.5,startScale:.9,minScale:.5,budget:14,frameCap:0},rtx5090:{label:"RTX 5090 · Maximum",phone:!1,msaa:4,shadowPx:2048,terrainShadowPx:1024,cascades:4,staggerFarCascades:!1,terrainEvery:1,cloudEvery:1,bloomLevels:6,smudge:!0,ao:!0,rays:!0,motionBlur:!0,sceneDepthFormat:"rgba16float",temporalUpscale:!1,maxImage:8192,archTexPx:1024,gpuCull:!0,floraReach:1,floraShadows:2,maxPixelRatio:1.5,startScale:1,minScale:1,budget:0,frameCap:0}};function ki(){if(typeof document>"u")return"";try{const a=document.createElement("canvas").getContext("webgl");if(!a)return"";const e=a.getExtension("WEBGL_debug_renderer_info"),n=String(e?a.getParameter(e.UNMASKED_RENDERER_WEBGL)??"":a.getParameter(a.RENDERER)??"");return a.getExtension("WEBGL_lose_context")?.loseContext(),n}catch{return""}}function dc(){return typeof navigator>"u"?!1:/iPhone|iPod|iPad|Android/i.test(navigator.userAgent)?!0:typeof screen>"u"||typeof matchMedia>"u"?!1:Math.min(screen.width,screen.height)<600&&matchMedia("(pointer: coarse)").matches}function uc(){const a=new URLSearchParams(typeof location>"u"?"":location.search),e=a.get("profile")??a.get("tier");if(e&&e in _i)return{name:e,renderer:"",reason:"?profile"};if(e==="phone")return{name:"iphone16",renderer:"",reason:"?profile=phone"};if(e==="desktop"||e==="full")return{name:"m5air",renderer:"",reason:"?profile=desktop"};const n=typeof navigator>"u"?"":navigator.userAgent;if(dc())return{name:"iphone16",renderer:"",reason:"mobile browser and compact coarse-pointer screen"};const t=ki();if(/RTX\s*(?:5090|4090|5080|4080)\b/i.test(t))return{name:"rtx5090",renderer:t,reason:"a high-end NVIDIA card"};if(/Apple M[12](?!\s*(?:Pro|Max|Ultra))\b/i.test(t))return{name:"m1air",renderer:t,reason:"a base Apple M1 or M2"};if(/Apple M1\b/i.test(t))return{name:"m1pro16",renderer:t,reason:"Apple M1 Pro, Max or Ultra"};if(/Apple M[2-9]\b/i.test(t))return{name:"m5air",renderer:t,reason:"Apple M2 Pro or later"};if(/Intel(?!.*\bArc\b)|Radeon(?:\(TM\))? Graphics|Vega \d+ Graphics/i.test(t))return{name:"m1air",renderer:t,reason:"integrated graphics"};if(/Apple/i.test(t)||/Macintosh|Mac OS X/i.test(n))return typeof screen<"u"&&devicePixelRatio>=2&&screen.width<=1680&&Math.abs(screen.width/screen.height-1.6)<.01?{name:"m1air",renderer:t,reason:"the chip unnamed, on a 13.3-inch MacBook screen"}:{name:"m1pro16",renderer:t,reason:"Apple, the chip unnamed"};const s=typeof navigator>"u"?null:navigator,r=s?.deviceMemory??0,o=s?.hardwareConcurrency??0;return r&&r<=8||o&&o<=8?{name:"m1pro16",renderer:t,reason:"little browser memory or few cores"}:{name:"m5air",renderer:t,reason:"an unknown desktop GPU"}}const hc=typeof navigator<"u"&&/AppleWebKit/.test(navigator.userAgent)&&!/Chrome\/|Chromium|Edg\//.test(navigator.userAgent),zi=uc(),Q={..._i[zi.name]};{const a=zi.renderer||ki();(/Apple/.test(a)||typeof navigator<"u"&&/Macintosh/.test(navigator.userAgent)&&!/Intel|AMD|NVIDIA/i.test(a))&&(Q.msaa=1);const e=new URLSearchParams(typeof location>"u"?"":location.search).get("msaa");(e==="0"||e==="4")&&(Q.msaa=e==="4"?4:1),hc&&(Q.gpuCull=!1)}if(Q.phone&&typeof document<"u"){document.documentElement.classList.add("tier-phone");const a=document.createElement("style");a.textContent="html.tier-phone *, html.tier-phone *::before, html.tier-phone *::after { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }",document.head.appendChild(a)}async function Mi(a){return createImageBitmap(await bi(a),{colorSpaceConversion:"none",premultiplyAlpha:"none"})}function co(a,e,n={}){const t=e[0].width,s=e[0].height,r=(d,u,h)=>a.texture({label:d,format:n.srgb?"rgba8unorm-srgb":"rgba8unorm",size:[u,h,e.length],mips:n.mips?"full":1,view:e.length>1?"2d-array":void 0}),o=r(n.label??"image",t,s);e.forEach((d,u)=>a.queue.copyExternalImageToTexture({source:d},{texture:o.gpu,origin:[0,0,u]},[t,s,1])),n.mips&&Ir(a,o);let i=0;const l=Math.min(Q.maxImage,n.max??1/0);for(;n.mips&&Math.max(t,s)>>i>l;)i++;if(!i)return o;const c=r(o.label,t>>i,s>>i),f=a.device.createCommandEncoder({label:`${o.label}.fit`});for(let d=0;d<e.length;d++)f.copyTextureToTexture({texture:o.gpu,mipLevel:i,origin:[0,0,d]},{texture:c.gpu,origin:[0,0,d]},[t>>i,s>>i,1]);return a.queue.submit([f.finish()]),Ir(a,c),o.gpu.destroy(),a.textures.delete(o),c}async function pc(a,e,n={}){return co(a,[await Mi(e)],{label:e,...n})}async function mc(a,e,n={}){return co(a,await Promise.all(e.map(Mi)),n)}const Wo=new WeakMap,Ho=new WeakMap,qo=new WeakSet,Si=a=>{let e=Wo.get(a);return e||Wo.set(a,e=new Map),e},gc=["rgba8unorm","rgba8unorm-srgb","rgba16float","bgra8unorm","r8unorm","rg8unorm"];function Ai(a,e){let n=Ho.get(a);return n||(n=a.createShaderModule({label:"mips",code:`@group(0) @binding(0) var src: texture_2d<f32>; @group(0) @binding(1) var smp: sampler;
      struct O { @builtin(position) p: vec4f, @location(0) uv: vec2f }
      @vertex fn vs(@builtin(vertex_index) i: u32) -> O { let p = vec2f(f32((i << 1u) & 2u), f32(i & 2u)); var o: O; o.p = vec4f(p * 2.0 - 1.0, 0.0, 1.0); o.uv = vec2f(p.x, 1.0 - p.y); return o; }
      @fragment fn fs(i: O) -> @location(0) vec4f { return textureSampleLevel(src, smp, i.uv, 0.0); }`}),Ho.set(a,n)),{label:`mips.${e}`,layout:"auto",vertex:{module:n,entryPoint:"vs"},fragment:{module:n,entryPoint:"fs",targets:[{format:e}]},primitive:{topology:"triangle-list"}}}function vc(a){const e=a.device,n=Si(e);if(!qo.has(e)){qo.add(e);for(const t of gc)n.has(t)||e.createRenderPipelineAsync(Ai(e,t)).then(s=>{n.has(t)||n.set(t,s)},()=>{})}}function Ir(a,e){const n=a.device,t=Si(n);let s=t.get(e.format);s||t.set(e.format,s=n.createRenderPipeline(Ai(n,e.format))),vc(a);const r=n.createCommandEncoder({label:`${e.label}.mips`});for(let o=0;o<e.layers;o++)for(let i=1;i<e.mips;i++){const l=e.gpu.createView({dimension:"2d",baseMipLevel:i-1,mipLevelCount:1,baseArrayLayer:o,arrayLayerCount:1}),c=e.gpu.createView({dimension:"2d",baseMipLevel:i,mipLevelCount:1,baseArrayLayer:o,arrayLayerCount:1}),f=n.createBindGroup({layout:s.getBindGroupLayout(0),entries:[{binding:0,resource:l},{binding:1,resource:a.samplers.linear}]}),d=r.beginRenderPass({colorAttachments:[{view:c,loadOp:"clear",storeOp:"store",clearValue:[0,0,0,0]}]});d.setPipeline(s),d.setBindGroup(0,f),d.draw(3),d.end()}a.queue.submit([r.finish()])}function Ba(a,e,n=1,t="solid"){const s=a.texture({label:t,format:"rgba8unorm",size:[4,4,n],view:n>1?"2d-array":void 0}),r=new Uint8Array(64);for(let o=0;o<16;o++)r.set(e,o*4);for(let o=0;o<n;o++)s.write(r,{layer:o});return s}const ma=5;class xc{constructor(e,n,t,s){this.half=e,this.px=n,this.cx=t,this.cz=s,this.q=new Uint16Array(n*n),this.texel=2*e/n}q;texel;min=0;max=0;step=.001/65535;edge(e,n){return Math.max(Math.abs(e-this.cx),Math.abs(n-this.cz))/this.half}set(e){let n=1/0,t=-1/0;for(const s of e)s<n&&(n=s),s>t&&(t=s);this.keep(n,t);for(let s=0;s<e.length;s++)this.put(s,e[s])}async setSliced(e,n=6){let t=1/0,s=-1/0,r=performance.now();const o=async()=>{performance.now()-r>n&&(await new Promise(i=>setTimeout(i)),r=performance.now())};for(let i=0;i<e.length;i+=1<<18){const l=Math.min(e.length,i+262144);for(let c=i;c<l;c++){const f=e[c];f<t&&(t=f),f>s&&(s=f)}await o()}this.keep(t,s);for(let i=0;i<e.length;i+=1<<17){const l=Math.min(e.length,i+131072);for(let c=i;c<l;c++)this.put(c,e[c]);await o()}}at(e){return this.min+this.q[e]*this.step}put(e,n){this.q[e]=Math.round((n-this.min)/this.step)}range(e,n){for(const t of this.widen(e,n));}async rangeSliced(e,n,t=6){let s=performance.now();for(const r of this.widen(e,n))performance.now()-s>t&&(await new Promise(o=>setTimeout(o)),s=performance.now())}*widen(e,n){if(e>=this.min&&n<=this.max)return;const t=this.q,s=this.min,r=this.step,o=Math.min(e,this.min),i=Math.max(Math.max(n,this.max)-o,.001)/65535,l=new Uint16Array(t.length);for(let c=0;c<l.length;c+=65536){for(let f=c,d=Math.min(l.length,c+65536);f<d;f++)l[f]=Math.round((Math.fround(s+t[f]*r)-o)/i);yield}this.q=l,this.keep(o,Math.max(n,this.max))}keep(e,n){this.min=e,this.max=n,this.step=Math.max(n-e,.001)/65535}sample(e,n){const t=this.px;let s=(e-this.cx+this.half)/this.texel-.5,r=(n-this.cz+this.half)/this.texel-.5;s=Math.max(0,Math.min(t-1.001,s)),r=Math.max(0,Math.min(t-1.001,r));const o=Math.floor(s),i=Math.floor(r),l=s-o,c=r-i,f=this.q,d=i*t+o;return this.min+((f[d]*(1-l)+f[d+1]*l)*(1-c)+(f[d+t]*(1-l)+f[d+t+1]*l)*c)*this.step}}const js=131072,Bo=16,Sa=32,$o=(Sa+2)*(Sa+2),nr=2048;class fo{constructor(e,n){this.kit=e;const t=n.levels;if(t.length!==ma)throw new Error(`terrain: ${t.length} levels, not ${ma}`);const s=t[0].px;if(t.some(l=>l.px!==s))throw new Error("terrain: every level must be the same size in texels");this.levels=t.map(l=>new xc(l.half,s,l.cx,l.cz)),this.heightTex=e.texture({label:"terrain.heights",format:"r32float",size:[s,s,ma],mips:"full",view:"2d-array"}),this.u=e.uniforms(cc.structs.TerrainU,"terrain"),this.u.set({grid:[Sa,this.range0,this.morphStart,6371e3]}),this.nodes=e.storage({label:"terrain.nodes",size:nr*16});const r=Sa+3,o=new Uint32Array($o*6);let i=0;for(let l=0;l<r-1;l++)for(let c=0;c<r-1;c++){const f=l*r+c,d=f+1,u=f+r,h=u+1;c+l&1?o.set([f,u,d,d,u,h],i):o.set([f,u,h,f,h,d],i),i+=6}this.ibuf=e.storage({label:"terrain.index",data:o,usage:["index","copy-dst"]}),this.ready=this.load(n)}heightTex;levels;u;nodes;ibuf;nodeData=new Float32Array(nr*4);nodeCount=0;debug=0;debugWas=-1;range0=Bo*2.6;morphStart=.62;bounds=new Map;levelsCount=Math.round(Math.log2(js/Bo));ready;onChange=[];static create(e,n){return new fo(e,n)}async load(e){await e.fill(this.heightTex,(n,t)=>this.levels[n].setSliced(t)),this.changed()}get world(){return{terrainLevels:this.levels.map(e=>[e.half,e.texel,e.cx,e.cz]),ground:[Math.max(...this.levels.map(e=>e.max)),Math.min(...this.levels.map(e=>e.min)),0,0]}}edit(e,n){this.levels.forEach((t,s)=>{const r=t.px,o=v=>(v-t.cx+t.half)/t.texel-.5,i=v=>(v-t.cz+t.half)/t.texel-.5,l=Math.max(0,Math.floor(o(e[0]))),c=Math.min(r-1,Math.ceil(o(e[2]))),f=Math.max(0,Math.floor(i(e[1]))),d=Math.min(r-1,Math.ceil(i(e[3])));if(c<l||d<f)return;const u=c-l+1,h=d-f+1,p=new Float32Array(u*h);let m=1/0,g=-1/0;for(let v=f;v<=d;v++)for(let y=l;y<=c;y++){const w=n(t.cx+(y+.5)*t.texel-t.half,t.cz+(v+.5)*t.texel-t.half,t.at(v*r+y),s);p[(v-f)*u+(y-l)]=w,w<m&&(m=w),w>g&&(g=w)}t.range(m,g);for(let v=f;v<=d;v++)for(let y=l;y<=c;y++)t.put(v*r+y,p[(v-f)*u+(y-l)]);this.heightTex.write(p,{layer:s,origin:[l,f],width:u,height:h})}),this.changed()}async editSliced(e,n,t=6){let s=performance.now();for(let r=0;r<this.levels.length;r++){const o=this.levels[r],i=o.px,l=w=>(w-o.cx+o.half)/o.texel-.5,c=w=>(w-o.cz+o.half)/o.texel-.5,f=Math.max(0,Math.floor(l(e[0]))),d=Math.min(i-1,Math.ceil(l(e[2]))),u=Math.max(0,Math.floor(c(e[1]))),h=Math.min(i-1,Math.ceil(c(e[3])));if(d<f||h<u)continue;const p=d-f+1,m=h-u+1,g=new Float32Array(p*m);let v=1/0,y=-1/0;for(let w=u;w<=h;w++){for(let b=f;b<=d;b++){const x=n(o.cx+(b+.5)*o.texel-o.half,o.cz+(w+.5)*o.texel-o.half,o.at(w*i+b),r);g[(w-u)*p+(b-f)]=x,x<v&&(v=x),x>y&&(y=x)}performance.now()-s>t&&(await new Promise(b=>setTimeout(b)),s=performance.now())}await o.rangeSliced(v,y,t);for(let w=u;w<=h;w++)for(let b=f;b<=d;b++)o.put(w*i+b,g[(w-u)*p+(b-f)]);this.heightTex.write(g,{layer:r,origin:[f,u],width:p,height:m})}this.changed()}changed(){Ir(this.kit,this.heightTex),this.bounds.clear();for(const e of this.onChange)e()}heightAt(e,n){return this.blendOut(0,e,n)}blendOut(e,n,t){const s=this.levels,r=s.length-1;for(;e<r&&s[e].edge(n,t)>=1;)e++;const o=s[e].sample(n,t);if(e===r)return o;const i=yc(.85,.98,s[e].edge(n,t));return i>0?o*(1-i)+this.blendOut(e+1,n,t)*i:o}normalAt(e,n,t=.5){const s=this.heightAt(e+t,n)-this.heightAt(e-t,n),r=this.heightAt(e,n+t)-this.heightAt(e,n-t),o=Math.hypot(s,2*t,r);return[-s/o,2*t/o,-r/o]}nodeBounds(e,n,t){const s=`${e},${n},${t}`;let r=this.bounds.get(s);if(!r){let o=1/0,i=-1/0;for(let c=0;c<=4;c++)for(let f=0;f<=4;f++){const d=this.heightAt(e+t*f/4,n+t*c/4);o=Math.min(o,d),i=Math.max(i,d)}const l=2+t*.04;r=[o-l,i+l],this.bounds.size>5e4&&this.bounds.clear(),this.bounds.set(s,r)}return r}select(e,n=!1){const t=e.position;let s=0;const r=this.nodeData,o=l=>this.range0*2**l,i=(l,c,f,d)=>{if(s>=nr)return;const[u,h]=this.nodeBounds(l,c,f),p=l+f/2,m=c+f/2,g=(u+h)/2,v=Math.hypot(f/2,f/2,(h-u)/2),y=f>4e3?f*f/8/6371e3:0;if(!n&&!e.sees([p,g-y,m],v+y))return;const w=Math.max(l-t[0],0,t[0]-(l+f)),b=Math.max(u-t[1],0,t[1]-h),x=Math.max(c-t[2],0,t[2]-(c+f)),M=Math.hypot(w,b,x);if(d===0||M>o(d-1)){r.set([l,c,f,d],s*4),s++;return}const z=f/2;i(l,c,z,d-1),i(l+z,c,z,d-1),i(l,c+z,z,d-1),i(l+z,c+z,z,d-1)};return i(-js/2,-js/2,js,this.levelsCount),this.nodeCount=s,this.debug!==this.debugWas&&(this.debugWas=this.debug,this.u.set({debug:[this.debug,0,0,0]})),this.nodes.write(r.subarray(0,s*4)),s}draw(e,n,t={},s={}){return e.draw(n,{label:"terrain",count:$o*6,instances:()=>this.nodeCount,constants:s,indices:{buffer:this.ibuf,format:"uint32"},cull:"back",bind:{T:this.u,nodes:this.nodes,...t}})}}function yc(a,e,n){const t=Math.max(0,Math.min(1,(n-a)/(e-a)));return t*t*(3-2*t)}const wc=`struct World {
  sunDir: vec3f, _p1: f32,
  moonDir: vec3f, exposure: f32,
  _p4: vec4f,
  cascades: array<mat4x4f, 4>,
  splits: vec4f,
  shadowParams: vec4f,
  site: vec4f,
  haze: vec4f,
  terrainLevels: array<vec4f, 5>,
  _p11: vec4f,
  sunTrue: vec4f,
  moon: vec4f,
  night: vec4f,
  _p15: vec4f, _p16: vec4f, _p17: vec4f,
  aurora0: vec4f,
  aurora1: vec4f,
  _p20: vec4f,
  _p21: vec4f,
  lamps: array<vec4f, 16>,
  _p23: vec4f,
  cave: array<vec4f, 8>,
}`,$a=`fn horizonCos(altKm: f32) -> f32 {
  let k = R_BOTTOM / (R_BOTTOM + max(altKm, 0.001));
  return -sqrt(max(0.0, 1.0 - k * k));
}`,Xe=`fn transmittanceUv(r: f32, mu: f32) -> vec2f {
  let H = sqrt(R_TOP * R_TOP - R_BOTTOM * R_BOTTOM);
  let rho = sqrt(max(0.0, r * r - R_BOTTOM * R_BOTTOM));
  let disc = r * r * (mu * mu - 1.0) + R_TOP * R_TOP;
  let d = max(0.0, -r * mu + sqrt(max(disc, 0.0)));
  let dMin = R_TOP - r;
  let dMax = rho + H;
  return vec2f((d - dMin) / (dMax - dMin), rho / H);
}`,tt=`fn transmittanceToSpace(altKm: f32, mu: f32) -> vec3f {
  let r = R_BOTTOM + max(altKm, 0.001);
  if (r > R_TOP) {
    let rp = r * sqrt(max(0.0, 1.0 - mu * mu));
    if (mu >= 0.0 || rp >= R_TOP) { return vec3f(1.0); }
    let t = textureSampleLevel(transmittanceLut, samp_linear, transmittanceUv(max(rp, R_BOTTOM + 0.001), 0.0), 0.0).rgb;
    return t * t;
  }
  return textureSampleLevel(transmittanceLut, samp_linear, transmittanceUv(r, mu), 0.0).rgb;
}`,Jt=`fn earthShadow(altKm: f32, mu: f32) -> f32 {
  let k = R_BOTTOM / (R_BOTTOM + max(altKm, 0.001));
  let horizon = -sqrt(max(0.0, 1.0 - k * k));
  return smoothstep(horizon - 0.0045, horizon + 0.0045, mu);
}`,en=`fn sunLight(p: vec3f) -> vec3f {
  let h = altitudeKm(p);
  return transmittanceToSpace(h, world.sunDir.y) * world.haze.w * earthShadow(h, world.sunDir.y) * cloudShadow(p) * keyTint();
}`,bt=`fn auroraDomeUv(d: vec3f) -> vec2f {
  let r = min(acos(clamp(d.y, -1.0, 1.0)) / (PI * 0.5), 1.0);
  return vec2f(0.5) + 0.5 * normalize(vec2f(d.x, d.z) + vec2f(1e-6, 0.0)) * r;
}`,Ot=`fn auroraLight(n: vec3f) -> vec3f {
  if (world.aurora0.x <= 0.0) { return vec3f(0.0); }
  let d = normalize(n * 0.8 + vec3f(0.0, 0.6, 0.0));
  let mean = textureSampleLevel(auroraDome, samp_linear, vec2f(0.5), 9.0).rgb * (4.0 / PI);
  let face = textureSampleLevel(auroraDome, samp_linear, auroraDomeUv(d), 6.0).rgb;
  let c = (mean * 0.6 + face * 0.4) * (0.4 + 0.6 * saturate(0.5 + 0.5 * n.y)) * 7.0 * world.sunTrue.w;
  let luma = vec3f(0.2126, 0.7152, 0.0722);
  let g = world.aurora1.rgb / max(dot(world.aurora1.rgb, luma), 1e-3);
  return mix(c, dot(c, luma) * g, 0.65);
}`,Rt=`fn skyAmbient(n: vec3f) -> vec3f {
  let c0 = skyIrradiance[0].rgb;
  let c1 = skyIrradiance[1].rgb;
  let c2 = skyIrradiance[2].rgb;
  let c3 = skyIrradiance[3].rgb;
  let up = 0.5 + 0.5 * n.y;
  let nightGlow = (vec3f(0.55, 0.62, 0.85) * up + vec3f(0.5, 0.36, 0.22) * 0.25) * world.night.w;
  let clear = max(vec3f(0.0), c0 + c1 * n.y + c2 * n.z + c3 * n.x) * world.haze.z;
  return cloudAmbient(n, clear, max(vec3f(0.0), c0 + c1) * world.haze.z) + nightGlow + auroraLight(n) + flashAmbient(n);
}`,Ut=`fn aerial(p: vec3f) -> vec4f {
  let clip = frame.viewProj * vec4f(p, 1.0);
  let ndc = clip.xy / max(clip.w, 1e-4);
  let uv = vec2f(ndc.x * 0.5 + 0.5, 0.5 - ndc.y * 0.5);
  let dKm = length(p - frame.camPos) * 0.001;
  let w = sqrt(clamp(dKm / AP_MAX_KM, 0.0, 1.0));
  var ap = textureSampleLevel(aerialLut, samp_linear, vec3f(clamp(uv, vec2f(0.0), vec2f(1.0)), w), 0.0);
  let s0 = 0.5 / 32.0;
  let k = saturate(w / s0);
  ap = vec4f(ap.rgb * k, mix(1.0, ap.a, k));
  return ap;
}`,uo=`fn outdoorLamps(p: vec3f, n: vec3f) -> vec3f {
  var e = vec3f(0.0);
  for (var i = 0u; i < 8u; i++) {
    let a = world.lamps[i * 2u];
    if (a.w <= 0.0) { continue; }
    let b = world.lamps[i * 2u + 1u];
    let d = a.xyz - p;
    let d2 = max(dot(d, d), 0.04);
    let l = d * inverseSqrt(d2);
    var face = 1.0;
    var cosT = saturate(dot(n, l));
    if (b.w < 8.0) {
      let ax = vec3f(cos(b.w), 0.0, sin(b.w));
      face = smoothstep(-0.35, 0.15, dot(-l, ax));
      cosT = max(cosT, 0.45 * saturate(dot(n, ax)) * exp(-d2 * 0.6));
    }
    let win = saturate(1.0 - d2 / 196.0);
    e += b.rgb * a.w * face * cosT * win * win / d2;
  }
  return e;
}`,Li=`fn outdoorLampsBoth(p: vec3f, n: vec3f) -> vec3f {
  var e = vec3f(0.0);
  for (var i = 0u; i < 8u; i++) {
    let a = world.lamps[i * 2u];
    if (a.w <= 0.0) { continue; }
    let b = world.lamps[i * 2u + 1u];
    let d = a.xyz - p;
    let d2 = max(dot(d, d), 0.04);
    let l = d * inverseSqrt(d2);
    var face = 1.0;
    let nl = dot(n, l);
    var cosF = saturate(nl);
    var cosB = saturate(-nl);
    if (b.w < 8.0) {
      let ax = vec3f(cos(b.w), 0.0, sin(b.w));
      face = smoothstep(-0.35, 0.15, dot(-l, ax));
      let wash = 0.45 * exp(-d2 * 0.6);
      let na = dot(n, ax);
      cosF = max(cosF, wash * saturate(na));
      cosB = max(cosB, wash * saturate(-na));
    }
    let win = saturate(1.0 - d2 / 196.0);
    e += b.rgb * a.w * face * (cosF + cosB) * 0.5 * win * win / d2;
  }
  return e;
}`,bc=`fn outdoorLampsAround(p: vec3f) -> vec3f {
  var e = vec3f(0.0);
  for (var i = 0u; i < 8u; i++) {
    let a = world.lamps[i * 2u];
    if (a.w <= 0.0) { continue; }
    let b = world.lamps[i * 2u + 1u];
    let d = a.xyz - p;
    let d2 = max(dot(d, d), 0.04);
    var face = 1.0;
    if (b.w < 8.0) { face = smoothstep(-0.35, 0.15, dot(-d * inverseSqrt(d2), vec3f(cos(b.w), 0.0, sin(b.w)))); }
    let win = saturate(1.0 - d2 / 196.0);
    e += b.rgb * a.w * face * win * win / d2;
  }
  return e;
}`,tn=`fn skyViewUv(vh: f32, viewZenithCos: f32, lightViewCos: f32, ground: bool, moonHalf: f32) -> vec2f {
  let vHorizon = sqrt(max(0.0, vh * vh - R_BOTTOM * R_BOTTOM));
  let cosBeta = vHorizon / vh;
  let beta = acos(cosBeta);
  let zenithHorizon = PI - beta;
  var uv: vec2f;
  if (!ground) {
    var c = max(acos(clamp(viewZenithCos, -1.0, 1.0)), 0.0) / zenithHorizon;
    c = 1.0 - c;
    c = sqrt(max(c, 0.0));
    c = 1.0 - c;
    uv.y = c * 0.5;
  } else {
    var c = (acos(clamp(viewZenithCos, -1.0, 1.0)) - zenithHorizon) / beta;
    c = sqrt(max(c, 0.0));
    uv.y = c * 0.5 + 0.5;
  }
  uv.x = sqrt(saturate(-lightViewCos * 0.5 + 0.5));
  let size = vec2f(192.0, 108.0);
  let t = (uv * (size - 1.0) + 0.5) / size;
  return vec2f(t.x, (t.y + moonHalf) * 0.5);
}`,zn=`fn skyFrom(rd: vec3f, light: vec3f, moonHalf: f32) -> vec3f {
  let vh = R_BOTTOM + max(altitudeKm(frame.camPos), 0.01);
  let b = vh * rd.y;
  let ground = rd.y < 0.0 && (b * b - (vh * vh - R_BOTTOM * R_BOTTOM)) >= 0.0;
  let lh = normalize(vec2f(light.x, light.z) + vec2f(1e-6, 0.0));
  let rh = vec2f(rd.x, rd.z);
  let rl = length(rh);
  let lightViewCos = select(1.0, dot(rh / max(rl, 1e-6), lh), rl > 1e-5);
  return textureSampleLevel(skyViewLut, samp_linear, skyViewUv(vh, rd.y, lightViewCos, ground, moonHalf), 0.0).rgb;
}`,Mn=`fn skyAtmosphere(rd: vec3f) -> vec3f {
  return skyFrom(rd, world.sunTrue.xyz, 0.0) + skyFrom(rd, world.moonDir, 1.0);
}`,is=`fn skyRadiance(rd: vec3f) -> vec3f {
  var c = skyAtmosphere(rd);
  if (world.aurora0.x > 0.0) { c += textureSampleLevel(auroraDome, samp_linear, auroraDomeUv(rd), 0.0).rgb * smoothstep(-0.01, 0.03, rd.y); }
  return c;
}`,nn=`fn cascadeOf(viewDist: f32) -> i32 {
  let n = i32(world.shadowParams.w);
  for (var i = 0; i < n; i++) { if (viewDist < world.splits[i]) { return i; } }
  return -1;
}`,Sn=`fn receiverSlope(c: i32, n: vec3f, dim: f32) -> vec2f {
  let M = world.cascades[c];
  let len = sqrt(M[0].xyz * M[0].xyz + M[1].xyz * M[1].xyz + M[2].xyz * M[2].xyz);
  let nl = (M * vec4f(n, 0.0)).xyz / len;
  let nz = select(-1.0, 1.0, nl.z >= 0.0) * max(abs(nl.z), 0.2);
  return vec2f(-nl.x, nl.y) * (2.0 * len.z / (len.x * dim * nz));
}`,An=`fn shadowTap(c: i32, p: vec3f, n: vec3f) -> f32 {
  let lc = world.cascades[c] * vec4f(p, 1.0);
  let uv = vec2f(lc.x * 0.5 + 0.5, 0.5 - lc.y * 0.5);
  if (any(uv < vec2f(0.0)) || any(uv > vec2f(1.0)) || lc.z < 0.0 || lc.z > 1.0) { return 1.0; }
  let dim = vec2f(textureDimensions(shadowMap));
  var s = 0.0;
  var w = 0.0;
  let R = select(1, 2, c >= 2);
  let g = receiverSlope(c, n, dim.x);
  for (var y = -R; y <= R; y++) {
    for (var x = -R; x <= R; x++) {
      let k = f32(R + 1 - abs(x)) * f32(R + 1 - abs(y));
      let z = lc.z + world.shadowParams.y + dot(g, vec2f(f32(x), f32(y)));
      s += k * textureSampleCompareLevel(shadowMap, samp_shadow, uv + vec2f(f32(x), f32(y)) / dim, c, z);
      w += k;
    }
  }
  return s / w;
}`,Va=`fn fastTap(c: i32, p: vec3f, n: vec3f) -> f32 {
  let texel = world.shadowParams.x * (world.splits[c] / world.splits[0]);
  let q = p + n * texel * world.shadowParams.z;
  let lc = world.cascades[c] * vec4f(q, 1.0);
  let uv = vec2f(lc.x * 0.5 + 0.5, 0.5 - lc.y * 0.5);
  if (all(uv > vec2f(0.0)) && all(uv < vec2f(1.0)) && lc.z >= 0.0 && lc.z <= 1.0) {
    return textureSampleCompareLevel(shadowMap, samp_shadow, uv, c, lc.z + world.shadowParams.y);
  }
  return 1.0;
}`,Ga=`fn sunShadowFast(p: vec3f, n: vec3f) -> f32 {
  let d = dot(p - frame.camPos, frame.camFwd);
  let c = cascadeOf(d);
  var vis = 1.0;
  if (c >= 0) {
    vis = fastTap(c, p, n);
    let edge = world.splits[c] * 0.9;
    if (d > edge && c + 1 < i32(world.shadowParams.w)) { vis = mix(vis, fastTap(c + 1, p, n), (d - edge) / (world.splits[c] - edge)); }
  }
  return vis * terrainSunVisibility(p);
}`,Ln=`fn sunShadow(p: vec3f, n: vec3f) -> f32 {
  let d = dot(p - frame.camPos, frame.camFwd);
  let c = cascadeOf(d);
  var vis = 1.0;
  if (c >= 0) {
    let texel = world.shadowParams.x * pow(world.splits[c] / world.splits[0], 1.0);
    let off = n * texel * world.shadowParams.z * (1.0 - abs(dot(n, world.sunDir)) * 0.5);
    vis = shadowTap(c, p + off, n);
    let edge = world.splits[c] * 0.9;
    if (d > edge && c + 1 < i32(world.shadowParams.w)) {
      let texel2 = world.shadowParams.x * (world.splits[c + 1] / world.splits[0]);
      vis = mix(vis, shadowTap(c + 1, p + n * texel2 * world.shadowParams.z, n), (d - edge) / (world.splits[c] - edge));
    }
  }
  return vis * terrainSunVisibility(p);
}`,_c=`fn terrainNormal(xz: vec2f, eps: f32) -> vec3f {
  let hx = terrainHeight(xz + vec2f(eps, 0.0)) - terrainHeight(xz - vec2f(eps, 0.0));
  let hz = terrainHeight(xz + vec2f(0.0, eps)) - terrainHeight(xz - vec2f(0.0, eps));
  return normalize(vec3f(-hx, 2.0 * eps, -hz));
}`,Ti=`fn terrainHeightAt(xz: vec2f, spacing: f32) -> f32 {
  let last = TERRAIN_LEVELS - 1;
  var f = 0;
  while (f < last && levelE(f, xz) >= 1.0) { f++; }
  let hf = textureSampleLevel(heights, samp_linear, levelUv(f, xz), f, max(0.0, log2(spacing / world.terrainLevels[f].y))).r;
  if (f == last) { return hf; }
  let tf = smoothstep(0.85, 0.98, levelE(f, xz));
  if (tf <= 0.0) { return hf; }
  var h = textureSampleLevel(heights, samp_linear, levelUv(last, xz), last, max(0.0, log2(spacing / world.terrainLevels[last].y))).r;
  for (var i = TERRAIN_LEVELS - 2; i > f; i--) {
    let e = levelE(i, xz);
    if (e < 1.0) {
      let mip = max(0.0, log2(spacing / world.terrainLevels[i].y));
      h = mix(textureSampleLevel(heights, samp_linear, levelUv(i, xz), i, mip).r, h, smoothstep(0.85, 0.98, e));
    }
  }
  return mix(hf, h, tf);
}`,Ci=`fn terrainNormalAt(xz: vec2f, eps: f32, spacing: f32) -> vec3f {
  let hx = terrainHeightAt(xz + vec2f(eps, 0.0), spacing) - terrainHeightAt(xz - vec2f(eps, 0.0), spacing);
  let hz = terrainHeightAt(xz + vec2f(0.0, eps), spacing) - terrainHeightAt(xz - vec2f(0.0, eps), spacing);
  return normalize(vec3f(-hx, 2.0 * eps, -hz));
}`,sn=`fn terrainSunVisibility(p0: vec3f) -> f32 {
  var p = p0;
  if (caveCarveNear(p0.xz)) { p = vec3f(caveCarveOut(p0.xz), p0.y); }
  let last = TERRAIN_LEVELS - 1;
  var f = 0;
  while (f < last && levelE(f, p.xz) >= 1.0) { f++; }
  let vf = textureSampleLevel(terrainShadow, samp_linear, levelUv(f, p.xz), f, 0.0).r;
  if (f == last) { return vf; }
  let tf = smoothstep(0.85, 0.98, levelE(f, p.xz));
  if (tf <= 0.0) { return vf; }
  var v = textureSampleLevel(terrainShadow, samp_linear, levelUv(last, p.xz), last, 0.0).r;
  for (var i = TERRAIN_LEVELS - 2; i > f; i--) {
    let e = levelE(i, p.xz);
    if (e < 1.0) {
      v = mix(textureSampleLevel(terrainShadow, samp_linear, levelUv(i, p.xz), i, 0.0).r, v, smoothstep(0.85, 0.98, e));
    }
  }
  return mix(vf, v, tf);
}`,ho=`fn underground(p: vec3f) -> f32 {
  var k = 0.0;
  for (var i = 0u; i < 2u; i++) {
    let lo = world.cave[i * 4u];
    let hi = world.cave[i * 4u + 1u];
    if (hi.w <= 0.0) { continue; }
    let d = world.cave[i * 4u + 2u].xyz;
    let a = smoothstep(lo.xyz - 0.3, lo.xyz + 0.3, p) * (1.0 - smoothstep(hi.xyz - 0.3, hi.xyz + 0.3, p));
    let face = dot(d, select(lo.xyz, hi.xyz, d > vec3f(0.0)));
    let open = select(1.0, smoothstep(0.0, lo.w, face - dot(d, p)), lo.w > 0.0);
    k = max(k, a.x * a.y * a.z * open);
  }
  return k;
}`,an=`fn caveCarveNear(xz: vec2f) -> bool {
  var near = false;
  for (var i = 0u; i < 2u; i++) {
    let c = world.cave[i * 4u + 3u] + vec4f(-1.0, -1.0, 1.0, 1.0);
    near = near || (world.cave[i * 4u + 1u].w > 0.0 && all(xz >= c.xy) && all(xz <= c.zw));
  }
  return near;
}`,rn=`fn caveCarveOut(xz0: vec2f) -> vec2f {
  var xz = xz0;
  let s = world.sunDir.xz;
  let sl = length(s);
  for (var r = 0u; r < 2u; r++) {
    for (var i = 0u; i < 2u; i++) {
      if (world.cave[i * 4u + 1u].w <= 0.0) { continue; }
      let c = world.cave[i * 4u + 3u] + vec4f(-1.0, -1.0, 1.0, 1.0);
      if (any(xz < c.xy) || any(xz > c.zw)) { continue; }
      if (sl < 1e-4) { return c.xy - vec2f(1.0); }
      let d = s / sl;
      let edge = select(c.xy, c.zw, d > vec2f(0.0));
      let t = select(vec2f(1e9), (edge - xz) / d, abs(d) > vec2f(1e-5));
      xz += d * (min(t.x, t.y) + 0.75);
    }
  }
  return xz;
}`,ja=`fn hashU(x0: u32) -> u32 {
  var x = x0;
  x ^= x >> 16u; x *= 0x7feb352du; x ^= x >> 15u; x *= 0x846ca68bu; x ^= x >> 16u;
  return x;
}`,Ka=`fn fbm2(p0: vec2f, oct: i32) -> f32 {
  var p = p0;
  var a = 0.5;
  var s = 0.0;
  for (var i = 0; i < oct; i++) { s += a * noise2(p); p = mat2x2f(1.6, 1.2, -1.2, 1.6) * p; a *= 0.5; }
  return s;
}`,po=`fn srgbToLinear3(c: vec3f) -> vec3f {
  return select(pow((c + 0.055) / 1.055, vec3f(2.4)), c / 12.92, c <= vec3f(0.04045));
}`,Tn=`fn ggx(n: vec3f, v: vec3f, l: vec3f, rough: f32, f0: vec3f) -> vec3f {
  let h = normalize(v + l);
  let nh = saturate(dot(n, h));
  let nl = saturate(dot(n, l));
  let nv = max(dot(n, v), 1e-3);
  let a = rough * rough;
  let a2 = a * a;
  let d = a2 / (PI * pow(nh * nh * (a2 - 1.0) + 1.0, 2.0));
  let k = a * 0.5;
  let g = (nl / (nl * (1.0 - k) + k)) * (nv / (nv * (1.0 - k) + k));
  let f = f0 + (1.0 - f0) * pow(1.0 - saturate(dot(h, v)), 5.0);
  return d * g * f / max(4.0 * nl * nv, 1e-3) * nl;
}`,on=`fn cloudMapUv(p: vec3f) -> vec2f {
  let u = (dot(p, cloudSky.e1.xyz) - cloudSky.e1.w) / cloudSky.map.x;
  let v = (dot(p, cloudSky.e2.xyz) - cloudSky.e2.w) / cloudSky.map.x;
  return vec2f(u + 0.5, 0.5 - v);
}`,ln=`fn cloudShadow(p: vec3f) -> f32 {
  if (cloudSky.map.w < 0.5) { return fallShade(p); }
  let uv = cloudMapUv(p);
  let s = textureSampleLevel(cloudShadowTex, samp_linear, clamp(uv, vec2f(0.0), vec2f(1.0)), 0.0);
  let shade = mix(cloudSky.map.z, s.r, mix(1.0, smoothstep(0.07, 0.24, world.sunDir.y), cloudSky.dome.w));
  var t = mix(shade, 1.0, smoothstep(s.a - 150.0, s.a + 60.0, p.y));
  let edge = max(abs(uv.x - 0.5), abs(uv.y - 0.5)) * 2.0;
  t = mix(t, cloudSky.map.z, smoothstep(0.8, 1.0, edge));
  return mix(1.0, t, cloudSky.map.y) * fallShade(p);
}`,Ft=`fn cloudAmbient(n: vec3f, clear: vec3f, clearUp: vec3f) -> vec3f {
  let c = cloudSky.dome.x;
  if (c <= 0.0) { return clear; }
  let mu = world.sunDir.y;
  let top = transmittanceToSpace(cloudSky.dome.z, mu) * world.haze.w * smoothstep(-0.06, 0.02, mu) * keyTint();
  let base = (top * max(mu, 0.0) / PI + clearUp) * cloudSky.dome.y;
  let under = base * (0.62 + 0.38 * n.y) + base * 0.2 * (0.5 - 0.5 * n.y);
  return mix(clear, under, c);
}`,Dt=`fn flashAmbient(n: vec3f) -> vec3f {
  let e = weatherU.flashL.w;
  if (e <= 0.0) { return vec3f(0.0); }
  return weatherU.flashC.rgb * e * (0.12 + 0.88 * pow(saturate(dot(n, weatherU.flashL.xyz) * 0.5 + 0.5), 2.0));
}`,cn=`fn fallShade(p: vec3f) -> f32 {
  let s = weatherU.fall.x;
  if (s <= 0.0) { return 1.0; }
  return exp(-s * max(weatherU.fall.y - p.y, 0.0) / max(world.sunDir.y, 0.05));
}`,mo=`fn flashGlow(p: vec3f) -> vec3f {
  let f = weatherU.flash.w;
  if (f <= 0.0) { return vec3f(0.0); }
  let d = p - weatherU.flash.xyz;
  let R = weatherU.flashC.w;
  return weatherU.flashC.rgb * f * R * R / (R * R + dot(d, d));
}`,go=`fn rainRings(xz: vec2f, rate: f32) -> vec2f {
  let t = world.site.z;
  var g = vec2f(0.0);
  let cell = 0.42;
  let q = xz / cell;
  let i0 = floor(q);
  for (var j = -1; j <= 1; j++) {
    for (var k = -1; k <= 1; k++) {
      let c = i0 + vec2f(f32(j), f32(k));
      let h = hash22(c);
      let ph = t * (0.9 + 0.6 * h.x) + h.y * 13.0;
      let age = fract(ph);
      let live = step(hash12(c + floor(ph) * 7.13), rate);
      let at = (c + 0.2 + 0.6 * hash22(c + floor(ph) * 3.7)) * cell;
      let d = xz - at;
      let r = length(d);
      let front = age * 0.36;
      let x = (r - front) * 38.0;
      let wave = sin(x) * exp(-x * x * 0.12) * (1.0 - age) * (1.0 - age) * live;
      g += d / max(r, 1e-3) * wave;
    }
  }
  return g * 0.09;
}`,vo=`fn wetLook(c: vec3f, p: vec3f, n: vec3f, v: vec3f, vis: f32, dist: f32, snow: f32) -> vec3f {
  let wet = weatherU.wet.x * (1.0 - snow);
  if (wet <= 0.002) { return c; }
  let flat = smoothstep(0.94, 0.985, n.y) * weatherU.wet.y * (1.0 - smoothstep(120.0, 320.0, dist));
  var pool = 0.0;
  if (flat > 0.0) {
    let hollow = fbm2(p.xz * 0.09 + vec2f(3.1, 7.7), 3) * 0.8 + noise2(p.xz * 0.7) * 0.2;
    pool = flat * smoothstep(0.7 - 0.3 * weatherU.wet.y, 0.58 - 0.3 * weatherU.wet.y, hollow);
  }
  var col = c * mix(1.0, 0.55, wet) * (1.0 - 0.6 * pool);
  var wn = normalize(mix(n, vec3f(0.0, 1.0, 0.0), pool));
  if (pool > 0.01 && dist < 45.0 && weatherU.wet.z > 0.0) {
    let g = rainRings(p.xz, weatherU.wet.z) * (1.0 - smoothstep(20.0, 45.0, dist));
    wn = normalize(wn + vec3f(g.x, 0.0, g.y));
  }
  let r = reflect(-v, wn);
  let nv = saturate(dot(wn, v));
  let fres = 0.02 + mix(0.25, 0.98, pool) * pow(1.0 - nv, 5.0);
  let up = skyAmbient(vec3f(0.0, 1.0, 0.0));
  let sky = mix(skyRadiance(normalize(vec3f(r.x, max(r.y, 0.02), r.z))), up * (0.55 + 0.45 * saturate(r.y * 2.0)), cloudSky.dome.x) * (0.35 + 0.65 * smoothstep(0.02, 0.3, r.y));
  col += sky * fres * mix(0.3 * wet, 1.0, pool);
  let l = world.sunDir;
  col += sunLight(p) * vis * ggx(wn, v, l, mix(0.4, 0.06, pool), vec3f(0.02)) * mix(0.5 * wet, 1.0, pool);
  return col;
}`,ga=ce({id:"worlds/eric-ember-havens/havens/world/world.wgsl",label:"world",code:oc+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(2) var samp_linear: sampler;
@group(0) @binding(3) var samp_repeat: sampler;
@group(0) @binding(4) var samp_nearest: sampler;
@group(0) @binding(5) var samp_shadow: sampler_comparison;
fn fromEye(p: vec3f) -> vec3f { return (p - frame.camPos) - frame.camLo; }
fn clipAt(p: vec3f) -> vec4f { return frame.viewProjRel * vec4f(fromEye(p), 1.0); }
fn clipRel(r: vec3f) -> vec4f { return frame.viewProjRel * vec4f(r, 1.0); }
`+Xl+`
`+Ql+`
fn clipAtFacing(p: vec3f, n: vec3f) -> vec4f { return clipRelFacing(fromEye(p), n); }
fn prevClipAt(p: vec3f) -> vec4f { return frame.prevViewProjRel * vec4f(fromEye(p), 1.0); }
fn prevClipRel(r: vec3f) -> vec4f { return frame.prevViewProjRel * vec4f(r, 1.0); }
`+Jl+`
fn linearDepth(d: f32) -> f32 { return frame.near / max(d, 1e-7); }
`+ec+`
`+qs+`
`+wc+`
@group(0) @binding(1) var<uniform> world: World;
@group(3) @binding(0) var transmittanceLut: texture_2d<f32>;
@group(3) @binding(1) var multiScatLut: texture_2d<f32>;
@group(3) @binding(2) var skyViewLut: texture_2d<f32>;
@group(3) @binding(3) var aerialLut: texture_3d<f32>;
@group(3) @binding(4) var shadowMap: texture_depth_2d_array;
@group(3) @binding(5) var<storage, read> skyIrradiance: array<vec4f, 4>;
@group(3) @binding(6) var heights: texture_2d_array<f32>;
@group(3) @binding(7) var terrainShadow: texture_2d_array<f32>;
@group(3) @binding(10) var auroraDome: texture_2d<f32>;
const PI = 3.14159265359;
const TERRAIN_LEVELS = 5;
const R_BOTTOM = 6360.0;
const R_TOP = 6460.0;
const AP_MAX_KM = 128.0;
const HORIZON_LOW = -0.0307;
fn altitudeKm(p: vec3f) -> f32 { return world.site.x + p.y * 0.001; }
`+$a+`
fn horizonDrop() -> f32 { return min(0.0, horizonCos(altitudeKm(frame.camPos)) - HORIZON_LOW); }
`+Xe+`
`+tt+`
`+Jt+`
const MOON_TINT = vec3f(0.46, 0.66, 1.55);
fn keyTint() -> vec3f { return mix(vec3f(1.0), MOON_TINT, world.moon.z); }
`+en+`
`+bt+`
`+Ot+`
`+Rt+`
`+Ut+`
`+uo+`
`+Li+`
`+bc+`
fn applyAerial(c: vec3f, p: vec3f) -> vec3f {
  let ap = aerial(p);
  return c * ap.a + ap.rgb;
}
`+tn+`
`+zn+`
`+Mn+`
`+is+`
`+nn+`
`+Sn+`
`+An+`
`+Va+`
`+Ga+`
`+Ln+`
fn levelUv(i: i32, xz: vec2f) -> vec2f {
  let L = world.terrainLevels[i];
  return (xz - L.zw + L.x) / (2.0 * L.x);
}
`+wt+`
`+$s+`
`+Ha+`
`+_c+`
`+Ti+`
`+Ci+`
`+sn+`
`+ho+`
const CAVE_AMBIENT = vec3f(0.055, 0.16, 0.14);
fn caveAmbient(n: vec3f) -> vec3f { return CAVE_AMBIENT * (0.8 + 0.2 * n.y) / max(world.exposure, 1e-6); }
`+an+`
`+rn+`
`+kn+`
`+lo+`
fn hash11(n: f32) -> f32 { return fract(sin(n) * 43758.5453123); }
`+ja+`
fn hashF(x: u32) -> f32 { return f32(hashU(x)) / 4294967296.0; }
`+os+`
`+Ka+`
`+po+`
`+Tn+`
struct CloudSky {
  e1: vec4f,
  e2: vec4f,
  map: vec4f,
  dome: vec4f,
}
@group(3) @binding(8) var cloudShadowTex: texture_2d<f32>;
@group(3) @binding(9) var<uniform> cloudSky: CloudSky;
`+on+`
`+ln+`
`+Ft+`
struct WeatherU {
  wet: vec4f,
  flash: vec4f,
  flashC: vec4f,
  flashL: vec4f,
  fall: vec4f,
}
@group(3) @binding(11) var<uniform> weatherU: WeatherU;
`+Dt+`
`+cn+`
`+mo+`
`+go+`
`+vo,files:["worlds/eric-ember-havens/havens/world/world.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-ember-havens/havens/world/cloudsky.wgsl","worlds/eric-ember-havens/havens/weather/weather.wgsl"],runs:[1,1,4,17,1,22,21,1,29,27,1,38,28,1,41,29,1,43,30,1,47,36,1,55,42,1,62,43,1,64,44,1,67,49,1,74,50,1,77,55,1,84,56,1,87,59,0,9,79,0,31,80,0,33,81,0,36,83,0,39,92,0,49,93,0,51,94,0,54,97,0,58,98,0,60,99,0,63,103,0,70,104,0,72,113,0,83,115,0,87,123,0,97,128,0,105,130,0,109,134,0,115,138,0,124,148,0,137,158,0,149,165,0,157,170,0,165,184,0,180,191,0,190,217,0,218,232,0,234,236,0,241,258,0,265,268,0,277,271,0,283,276,0,290,281,0,299,288,0,307,292,0,312,295,0,317,296,0,320,307,0,333,323,0,351,328,0,358,336,0,367,344,0,378,348,0,384,353,0,390,357,0,398,371,0,413,376,0,422,378,0,425,394,0,443,399,0,452,402,0,456,418,0,476,426,0,485,432,0,494,434,0,500,460,0,528,477,0,546,490,0,560,493,0,565,506,2,9,514,2,19,519,2,25,523,2,32,529,2,39,533,2,44,535,2,47,538,3,10,546,3,19,551,3,25,556,3,31,563,3,41,573,3,52,587,3,67,590,3,72,596,3,79,597,3,81,604,3,89,605,3,92,608,3,96],reflect:{structs:{Frame:ve,World:Pe,CloudSky:Ie,WeatherU:Ee},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},world:{name:"world",group:0,binding:1,kind:"uniform",type:"World",struct:"World"},cloudSky:{name:"cloudSky",group:3,binding:9,kind:"uniform",type:"CloudSky",struct:"CloudSky"},weatherU:{name:"weatherU",group:3,binding:11,kind:"uniform",type:"WeatherU",struct:"WeatherU"},skyIrradiance:{name:"skyIrradiance",group:3,binding:5,kind:"storage",type:"array<vec4f,4>",elem:"vec4f",access:"read"},transmittanceLut:{name:"transmittanceLut",group:3,binding:0,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},multiScatLut:{name:"multiScatLut",group:3,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},skyViewLut:{name:"skyViewLut",group:3,binding:2,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},aerialLut:{name:"aerialLut",group:3,binding:3,kind:"texture",type:"texture_3d<f32>",texture:{dim:"3d",sample:"float",multisampled:!1}},shadowMap:{name:"shadowMap",group:3,binding:4,kind:"texture",type:"texture_depth_2d_array",texture:{dim:"2d-array",sample:"depth",multisampled:!1}},heights:{name:"heights",group:3,binding:6,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},terrainShadow:{name:"terrainShadow",group:3,binding:7,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},auroraDome:{name:"auroraDome",group:3,binding:10,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},cloudShadowTex:{name:"cloudShadowTex",group:3,binding:8,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[],overrides:{}}}),kc=`struct Frame {
  _p0: mat4x4f,
  _p1: mat4x4f,
  proj: mat4x4f,
  _p3: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f, _p8: f32,
  camFwd: vec3f, _p10: f32,
  camRight: vec3f, _p12: f32,
  camUp: vec3f, _p14: u32,
  res: vec2f,
}`,zc=`struct World {
  _p0: vec3f, _p1: f32,
  moonDir: vec3f, exposure: f32,
  _p4: vec4f,
  _p5: array<mat4x4f, 4>,
  _p6: vec4f,
  _p7: vec4f,
  site: vec4f,
  haze: vec4f,
  _p10: array<vec4f, 5>,
  _p11: vec4f,
  sunTrue: vec4f,
  moon: vec4f,
  night: vec4f,
  eqX: vec4f, eqY: vec4f, eqZ: vec4f,
  aurora0: vec4f,
  _p19: vec4f,
  _p20: vec4f,
  _p21: vec4f,
  _p22: array<vec4f, 16>,
  glow: vec4f,
}`,Mc=`fn moonDisc(rd: vec3f) -> vec3f {
  let m = normalize(world.moonDir);
  let r = world.moon.y;
  let c = dot(rd, m);
  if (world.moonDir.y < -0.03 + horizonDrop()) { return vec3f(0.0); }
  let a = acos(clamp(c, -1.0, 1.0));
  let night = world.sunTrue.w;
  let hk = max(a - r, 0.0) / r;
  let halo = vec3f(0.78, 0.86, 1.0) * (exp(-hk * 1.1) * 0.75 + exp(-hk * 0.22) * 0.25) * MOON_HALO * night * world.moon.x * world.moon.x;
  let haloL = halo / max(world.exposure, 1e-6) * smoothstep(-0.03, 0.03, world.moonDir.y - horizonDrop());
  if (c < cos(r * 1.03)) { return haloL; }
  var e1 = cross(m, vec3f(0.0, 1.0, 0.0));
  if (dot(e1, e1) < 1e-6) { e1 = vec3f(1.0, 0.0, 0.0); }
  e1 = normalize(e1);
  let e2 = cross(e1, m);
  let q = vec2f(dot(rd, e1), dot(rd, e2)) / sin(r);
  let rr = dot(q, q);
  if (rr > 1.0) { return haloL; }
  let z = sqrt(1.0 - rr);
  let nrm = normalize(e1 * q.x + e2 * q.y - m * z);
  let ci = dot(nrm, world.sunTrue.xyz);
  let ce = z;
  let lit = select(0.0, ci / (ci + ce), ci > 0.0);
  let mare = smoothstep(0.45, 0.62, fbm2(q * 2.3 + vec2f(3.1, 1.7), 4));
  let albedo = mix(vec3f(1.0), vec3f(0.6, 0.68, 0.82), mare) * (0.92 + 0.16 * noise2(q * 18.0));
  let earth = 0.012 * (1.0 - world.moon.x);
  let tr = transmittanceToSpace(altitudeKm(frame.camPos), rd.y);
  let col = vec3f(0.92, 0.97, 1.0) * world.moon.w * (lit * albedo * 2.0 + earth) * tr;
  let hold = mix(MOON_DAY, MOON_NIGHT, night) / max(world.moon.w * dot(tr, vec3f(0.2126, 0.7152, 0.0722)) * world.exposure, 1e-6);
  return col * min(1.0, hold) + haloL;
}`,Sc=`fn milkyWay(rd: vec3f) -> vec3f {
  let e = vec3f(dot(rd, world.eqX.xyz), dot(rd, world.eqY.xyz), dot(rd, world.eqZ.xyz));
  let ra = atan2(e.y, e.x);
  let dec = asin(clamp(e.z, -1.0, 1.0));
  let uv = vec2f(fract(0.5 - ra / (2.0 * PI)), 0.5 - dec / PI);
  let pix = 2.0 / (frame.proj[1][1] * frame.res.y);
  let lod = max(log2(pix * 4096.0 / (2.0 * PI)), 0.0);
  let c = textureSampleLevel(milkyTex, samp_repeat, uv, lod).rgb;
  return c * c * c * smoothstep(3.0e-5, 4.5e-4, pix);
}`,Ac=`@fragment fn fs(i: FullscreenOut) -> @location(0) vec4f {
  let rd = viewRay(i.uv);
  var c = select(skyAtmosphere(rd), skyRadiance(rd), AURORA_DOME > 0.5);
  let night = world.sunTrue.w;
  let drop = horizonDrop();
  let above = smoothstep(-0.02 + drop, 0.06 + drop, rd.y);
  if (world.moon.z < 0.5) {
    let a = acos(clamp(dot(rd, world.sunTrue.xyz), -1.0, 1.0));
    if (a < SUN_RADIUS * 1.6) {
      let r = a / SUN_RADIUS;
      let mu = sqrt(max(0.0, 1.0 - r * r));
      let limb = 1.0 - 0.6 * (1.0 - mu) - 0.2 * (1.0 - mu) * (1.0 - mu);
      let disc = select(0.0, limb, r < 1.0);
      let L = 1.0 / (PI * SUN_RADIUS * SUN_RADIUS);
      let tr = transmittanceToSpace(altitudeKm(frame.camPos), rd.y);
      var sun = tr * L * disc * world.haze.w;
      sun *= min(1.0, 600.0 / max(dot(sun, vec3f(0.2126, 0.7152, 0.0722)) * world.exposure, 1e-6));
      c += select(sun, vec3f(0.0), rd.y < -0.03 + drop);
    }
  }
  if (night > 0.0) {
    let ext = exp(-0.15 / max(rd.y - drop + 0.04, 0.04));
    let navy = mix(vec3f(0.009, 0.007, 0.03), vec3f(0.003, 0.006, 0.028), smoothstep(0.0, 0.5, rd.y)) * world.night.z;
    c = mix(c, max(c, navy / max(world.exposure, 1e-6)), night * above);
    let bg = dot(c, vec3f(0.2126, 0.7152, 0.0722)) * world.exposure;
    let mw = max(milkyWay(rd) - vec3f(0.005), vec3f(0.0)) * 0.55 * (1.0 - smoothstep(0.01, 0.06, bg));
    c += mw * world.night.y * night * ext * above / max(world.exposure, 1e-6);
    let ag = vec3f(0.3, 0.42, 0.62) * exp(-max(rd.y, 0.0) * 4.0) * (1.0 - exp(-max(rd.y, 0.0) * 30.0));
    let hz = normalize(vec2f(rd.x, rd.z) + vec2f(1e-5, 0.0));
    let toward = mix(1.0, pow(max(dot(hz, world.glow.xz), 0.0), 3.0), world.glow.y);
    let city = vec3f(1.0, 0.62, 0.5) * toward * world.glow.w * exp(-max(rd.y, 0.0) * 9.0);
    c += (ag * 0.00025 + city * 0.0005) * world.night.z * night * above;
  }
  if (world.aurora0.x > 0.0) { c += textureSampleLevel(auroraDome, samp_linear, auroraDomeUv(rd), mix(3.2, 4.5, night)).rgb * mix(1.3, 0.3, night) * above; }
  c += moonDisc(rd);
  return vec4f(c, 1.0);
}`,Lc=ce({id:"worlds/eric-ember-havens/havens/world/sky.wgsl",label:"sky",code:kc+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(2) var samp_linear: sampler;
@group(0) @binding(3) var samp_repeat: sampler;
`+qs+`
`+zc+`
@group(0) @binding(1) var<uniform> world: World;
@group(3) @binding(0) var transmittanceLut: texture_2d<f32>;
@group(3) @binding(2) var skyViewLut: texture_2d<f32>;
@group(3) @binding(10) var auroraDome: texture_2d<f32>;
const PI = 3.14159265359;
const R_BOTTOM = 6360.0;
const R_TOP = 6460.0;
const HORIZON_LOW = -0.0307;
fn altitudeKm(p: vec3f) -> f32 { return world.site.x + p.y * 0.001; }
`+$a+`
fn horizonDrop() -> f32 { return min(0.0, horizonCos(altitudeKm(frame.camPos)) - HORIZON_LOW); }
`+Xe+`
`+tt+`
`+bt+`
`+tn+`
`+zn+`
`+Mn+`
`+is+`
`+kn+`
`+os+`
`+Ka+`
struct FullscreenOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f }
`+pt+`
override AURORA_DOME = 0.0;
@group(2) @binding(0) var milkyTex: texture_2d<f32>;
const SUN_RADIUS = 0.00467;
const MOON_DAY = 0.35;
const MOON_NIGHT = 2.2;
const MOON_HALO = 0.22;
`+Mc+`
`+Sc+`
`+Ac,files:["worlds/eric-ember-havens/havens/world/sky.wgsl","worlds/eric-ember-havens/havens/world/world.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-ember-havens/havens/world/cloudsky.wgsl","worlds/eric-ember-havens/havens/weather/weather.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/fullscreen.wgsl"],runs:[1,2,4,14,2,29,18,2,84,19,2,87,22,1,9,42,1,31,43,1,36,45,1,39,46,1,41,47,1,47,48,1,49,49,1,54,51,1,58,52,1,60,53,1,63,57,1,70,58,1,72,67,1,83,69,1,87,77,1,115,81,1,241,103,1,265,113,1,277,116,1,283,121,1,528,126,1,546,139,5,2,147,0,13,148,0,17,149,0,19,150,0,22,153,0,26,158,0,32,172,0,47,176,0,52,178,0,55,180,0,58,184,0,63,189,0,69,192,0,74,194,0,77,200,0,84,209,0,95,216,0,103,218,0,106,221,0,111,227,0,120],reflect:{structs:{Frame:ve,World:Pe,CloudSky:Ie,WeatherU:Ee,FullscreenOut:ht},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},world:{name:"world",group:0,binding:1,kind:"uniform",type:"World",struct:"World"},cloudSky:{name:"cloudSky",group:3,binding:9,kind:"uniform",type:"CloudSky",struct:"CloudSky"},weatherU:{name:"weatherU",group:3,binding:11,kind:"uniform",type:"WeatherU",struct:"WeatherU"},skyIrradiance:{name:"skyIrradiance",group:3,binding:5,kind:"storage",type:"array<vec4f,4>",elem:"vec4f",access:"read"},transmittanceLut:{name:"transmittanceLut",group:3,binding:0,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},multiScatLut:{name:"multiScatLut",group:3,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},skyViewLut:{name:"skyViewLut",group:3,binding:2,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},aerialLut:{name:"aerialLut",group:3,binding:3,kind:"texture",type:"texture_3d<f32>",texture:{dim:"3d",sample:"float",multisampled:!1}},shadowMap:{name:"shadowMap",group:3,binding:4,kind:"texture",type:"texture_depth_2d_array",texture:{dim:"2d-array",sample:"depth",multisampled:!1}},heights:{name:"heights",group:3,binding:6,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},terrainShadow:{name:"terrainShadow",group:3,binding:7,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},auroraDome:{name:"auroraDome",group:3,binding:10,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},cloudShadowTex:{name:"cloudShadowTex",group:3,binding:8,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},milkyTex:{name:"milkyTex",group:2,binding:0,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs_fullscreen",stage:"vertex",resources:[],overrides:[]},{name:"fs",stage:"fragment",resources:["frame","world","skyViewLut","samp_linear","auroraDome","transmittanceLut","milkyTex","samp_repeat"],overrides:["AURORA_DOME"],targets:1,targetLocations:[0]}],overrides:{AURORA_DOME:{type:"f32"}}}}),Tc={name:"Star",size:32,align:16,fields:[{name:"dir",offset:0,size:12,type:"vec3f"},{name:"mag",offset:12,size:4,type:"f32"},{name:"bv",offset:16,size:4,type:"f32"},{name:"seed",offset:20,size:4,type:"f32"},{name:"p0",offset:24,size:4,type:"f32"},{name:"p1",offset:28,size:4,type:"f32"}]},Cc={name:"SOut",size:48,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"q",offset:16,size:8,type:"vec2f"},{name:"color",offset:32,size:12,type:"vec3f"}]},Nc=`struct Frame {
  viewProj: mat4x4f,
  _p1: mat4x4f,
  _p2: mat4x4f,
  _p3: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f, _p8: f32,
  _p9: vec3f, _p10: f32,
  _p11: vec3f, _p12: f32,
  _p13: vec3f, _p14: u32,
  res: vec2f, invRes: vec2f,
}`,Pc=`struct World {
  _p0: vec3f, _p1: f32,
  moonDir: vec3f, exposure: f32,
  _p4: vec4f,
  _p5: array<mat4x4f, 4>,
  _p6: vec4f,
  _p7: vec4f,
  site: vec4f,
  _p9: vec4f,
  _p10: array<vec4f, 5>,
  _p11: vec4f,
  sunTrue: vec4f,
  _p13: vec4f,
  night: vec4f,
  eqX: vec4f, eqY: vec4f, eqZ: vec4f,
}`,Ic=`struct SOut {
  @builtin(position) pos: vec4f,
  @location(0) q: vec2f,
  @location(1) @interpolate(flat) color: vec3f,
}`,Ec=`fn bvColor(bv: f32) -> vec3f {
  let t = clamp((bv + 0.3) / 2.2, 0.0, 1.0);
  return mix(mix(vec3f(0.62, 0.72, 1.0), vec3f(1.0, 0.98, 0.95), smoothstep(0.0, 0.3, t)), vec3f(1.0, 0.62, 0.35), smoothstep(0.35, 1.0, t));
}`,Oc=`fn _weft_orig_vs(vi: u32, ii: u32) -> SOut {
  var o: SOut;
  let s = stars[ii];
  let d = normalize(world.eqX.xyz * s.dir.x + world.eqY.xyz * s.dir.y + world.eqZ.xyz * s.dir.z);
  let corner = vec2f(f32(vi & 1u), f32(vi >> 1u)) * 2.0 - 1.0;
  let lw = vec3f(0.2126, 0.7152, 0.0722);
  let bg = dot(skyAtmosphere(d), lw) * world.exposure + 0.004 * world.night.z;
  let mlim = 6.4 - 2.75 * log2(max(bg, 0.012) / 0.012) * 0.30103;
  let drop = horizonDrop();
  let airmass = 1.0 / max(d.y - drop + 0.06, 0.06);
  let m = s.mag + 0.18 * (airmass - 1.0);
  let planet = s.seed < 0.0;
  let low = smoothstep(0.55, 0.0, d.y);
  let t = world.site.z;
  let tw = select(1.0 + (0.06 + 0.3 * low) * (0.6 * sin(t * (11.0 + s.seed * 7.0) + s.seed * 91.0) + 0.4 * sin(t * (17.3 + s.seed * 5.0) + s.seed * 43.0)), 1.0, planet);
  let x = 0.4 * (mlim - m);
  let B = 0.05 * (pow(10.0, 0.55 * max(x, 0.0)) - 1.0) * world.night.x * tw;
  let px = (1.75 + 1.1 * sqrt(min(B, 9.0))) * max(frame.res.y / 1080.0, 0.75);
  let c = frame.viewProj * vec4f(d, 0.0);
  o.pos = vec4f(c.xy + corner * px * 2.0 * frame.invRes * c.w, 0.0, c.w);
  if (d.y < -0.02 + drop || x <= 0.0 || c.w <= 0.0) { o.pos = vec4f(2.0, 2.0, 2.0, 1.0); }
  o.q = corner;
  o.color = bvColor(s.bv) * min(B, 40.0) / max(world.exposure, 1e-6);
  return o;
}`,Rc=`@fragment fn fs(i: SOut) -> @location(0) vec4f {
  let a = exp(-dot(i.q, i.q) * 3.5);
  return vec4f(i.color * a, 0.0);
}`,Uc="@vertex fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> SOut { var _wo = _weft_orig_vs(vi, ii); _wo.pos = _weft_ibias(_wo.pos, ii); return _wo; }",Fc=ce({id:"worlds/eric-ember-havens/havens/world/stars.wgsl",label:"stars",code:Nc+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(2) var samp_linear: sampler;
`+Pc+`
@group(0) @binding(1) var<uniform> world: World;
@group(3) @binding(2) var skyViewLut: texture_2d<f32>;
const PI = 3.14159265359;
const R_BOTTOM = 6360.0;
const HORIZON_LOW = -0.0307;
fn altitudeKm(p: vec3f) -> f32 { return world.site.x + p.y * 0.001; }
`+$a+`
fn horizonDrop() -> f32 { return min(0.0, horizonCos(altitudeKm(frame.camPos)) - HORIZON_LOW); }
`+tn+`
`+zn+`
`+Mn+`
struct Star { dir: vec3f, mag: f32, bv: f32, seed: f32, p0: f32, p1: f32 }
@group(2) @binding(0) var<storage, read> stars: array<Star>;
`+Ic+`
`+Ec+`
`+Oc+`
`+Rc+`
override WEFT_INST_BIAS: f32 = 0.0;
`+Et+`
`+Uc,files:["worlds/eric-ember-havens/havens/world/stars.wgsl","worlds/eric-ember-havens/havens/world/world.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-ember-havens/havens/world/cloudsky.wgsl","worlds/eric-ember-havens/havens/weather/weather.wgsl"],runs:[1,2,4,14,2,29,17,1,9,32,1,36,34,1,41,35,1,49,36,1,54,37,1,58,38,1,60,39,1,63,43,1,70,44,1,241,66,1,265,76,1,277,79,0,9,81,0,12,86,0,18,90,0,23,95,0,29,98,0,33,105,0,41,107,0,44,115,0,53,119,0,58],reflect:{structs:{Frame:ve,World:Pe,CloudSky:Ie,WeatherU:Ee,Star:Tc,SOut:Cc},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},world:{name:"world",group:0,binding:1,kind:"uniform",type:"World",struct:"World"},cloudSky:{name:"cloudSky",group:3,binding:9,kind:"uniform",type:"CloudSky",struct:"CloudSky"},weatherU:{name:"weatherU",group:3,binding:11,kind:"uniform",type:"WeatherU",struct:"WeatherU"},skyIrradiance:{name:"skyIrradiance",group:3,binding:5,kind:"storage",type:"array<vec4f,4>",elem:"vec4f",access:"read"},stars:{name:"stars",group:2,binding:0,kind:"storage",type:"array<Star,0>",elemStruct:"Star",access:"read"},transmittanceLut:{name:"transmittanceLut",group:3,binding:0,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},multiScatLut:{name:"multiScatLut",group:3,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},skyViewLut:{name:"skyViewLut",group:3,binding:2,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},aerialLut:{name:"aerialLut",group:3,binding:3,kind:"texture",type:"texture_3d<f32>",texture:{dim:"3d",sample:"float",multisampled:!1}},shadowMap:{name:"shadowMap",group:3,binding:4,kind:"texture",type:"texture_depth_2d_array",texture:{dim:"2d-array",sample:"depth",multisampled:!1}},heights:{name:"heights",group:3,binding:6,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},terrainShadow:{name:"terrainShadow",group:3,binding:7,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},auroraDome:{name:"auroraDome",group:3,binding:10,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},cloudShadowTex:{name:"cloudShadowTex",group:3,binding:8,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs",stage:"vertex",resources:["stars","world","frame","skyViewLut","samp_linear"],overrides:["WEFT_INST_BIAS"]},{name:"fs",stage:"fragment",resources:[],overrides:[],targets:1,targetLocations:[0]}],overrides:{WEFT_INST_BIAS:{type:"f32"}}}}),Dc={name:"AtmoLights",size:128,align:16,fields:[{name:"sun",offset:0,size:16,type:"vec4f"},{name:"moon",offset:16,size:16,type:"vec4f"},{name:"air",offset:32,size:16,type:"vec4f"},{name:"dust",offset:48,size:16,type:"vec4f"},{name:"night",offset:64,size:16,type:"vec4f"},{name:"paint",offset:80,size:16,type:"vec4f"},{name:"shade",offset:96,size:16,type:"vec4f"},{name:"haze",offset:112,size:16,type:"vec4f"}]},Wc={name:"Medium",size:64,align:16,fields:[{name:"scat",offset:0,size:12,type:"vec3f"},{name:"ext",offset:16,size:12,type:"vec3f"},{name:"ray",offset:32,size:12,type:"vec3f"},{name:"mie",offset:48,size:12,type:"vec3f"}]},Hc=`struct Frame {
  _p0: mat4x4f,
  _p1: mat4x4f,
  proj: mat4x4f,
  _p3: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f, _p8: f32,
  camFwd: vec3f, _p10: f32,
  camRight: vec3f, _p12: f32,
  camUp: vec3f,
}`,qc=`struct World {
  _p0: vec3f, _p1: f32,
  _p2: vec3f, _p3: f32,
  _p4: vec4f,
  _p5: array<mat4x4f, 4>,
  _p6: vec4f,
  _p7: vec4f,
  site: vec4f,
  haze: vec4f,
  _p10: array<vec4f, 5>,
  _p11: vec4f,
  _p12: vec4f,
  moon: vec4f,
  night: vec4f,
}`,Bc=`struct AtmoLights {
  sun: vec4f,
  moon: vec4f,
  air: vec4f,
  dust: vec4f,
  night: vec4f,
  paint: vec4f,
  shade: vec4f,
  haze: vec4f,
}`,$c=`fn medium(hKm: f32) -> Medium {
  var m: Medium;
  let h = max(hKm, 0.0);
  let rd = exp(-h / 8.0);
  let md = exp(-h / 1.2) + 0.04 * exp(-(h - 20.0) * (h - 20.0) / 36.0);
  let od = max(0.0, 1.0 - abs(h - 25.0) / 15.0);
  m.ray = mix(vec3f(5.802, 13.558, 33.1), vec3f(3.4, 20.5, 19.0), AL.air.x) * 1e-3 * rd * world.haze.y;
  let dd = AL.air.y * exp(-max(h - world.site.x, 0.0) / max(AL.air.z, 0.05));
  m.mie = (vec3f(7.99e-3) * md + AL.dust.rgb * dd) * world.haze.x;
  let mieExt = (vec3f(8.8e-3) * md + vec3f(dd)) * world.haze.x;
  let ozone = vec3f(1.9, 1.881, 0.085) * 1e-3 * od;
  m.scat = m.ray + m.mie;
  m.ext = m.ray + mieExt + ozone;
  return m;
}`,Vc=`fn miePhase(c: f32) -> f32 {
  let g = MIE_G;
  let k = 3.0 / (8.0 * PI) * (1.0 - g * g) / (2.0 + g * g);
  return k * (1.0 + c * c) / pow(1.0 + g * g - 2.0 * g * c, 1.5);
}`,Gc=`fn raySphere(ro: vec3f, rd: vec3f, r: f32) -> f32 {
  let b = dot(ro, rd);
  let c = dot(ro, ro) - r * r;
  let d = b * b - c;
  if (d < 0.0) { return -1.0; }
  let s = sqrt(d);
  let t0 = -b - s;
  let t1 = -b + s;
  if (t0 >= 0.0) { return t0; }
  if (t1 >= 0.0) { return t1; }
  return -1.0;
}`,jc=`fn tLookup(r: f32, mu: f32) -> vec3f {
  return textureSampleLevel(tLut, samp_linear, transmittanceUv(r, mu), 0.0).rgb;
}`,Kc=`fn msLookup(r: f32, mu: f32) -> vec3f {
  let uv = vec2f(saturate(mu * 0.5 + 0.5), saturate((r - R_BOTTOM) / (R_TOP - R_BOTTOM)));
  let s = 32.0;
  return textureSampleLevel(msLut, samp_linear, (uv * (s - 1.0) + 0.5) / s, 0.0).rgb;
}`,Zc=`@compute @workgroup_size(8, 8) fn transmittance(@builtin(global_invocation_id) id: vec3u) {
  let size = vec2u(256u, 64u);
  if (any(id.xy >= size)) { return; }
  let uv = (vec2f(id.xy) + 0.5) / vec2f(size);
  let H = sqrt(R_TOP * R_TOP - R_BOTTOM * R_BOTTOM);
  let rho = H * uv.y;
  let r = sqrt(rho * rho + R_BOTTOM * R_BOTTOM);
  let dMin = R_TOP - r;
  let dMax = rho + H;
  let d = dMin + uv.x * (dMax - dMin);
  var mu = 1.0;
  if (d > 0.0) { mu = clamp((H * H - rho * rho - d * d) / (2.0 * r * d), -1.0, 1.0); }
  let ro = vec3f(0.0, r, 0.0);
  let rd = vec3f(sqrt(1.0 - mu * mu), mu, 0.0);
  let tMax = raySphere(ro, rd, R_TOP);
  var od = vec3f(0.0);
  let n = 40;
  let dt = tMax / f32(n);
  for (var i = 0; i < n; i++) {
    let p = ro + rd * (f32(i) + 0.5) * dt;
    od += medium(length(p) - R_BOTTOM).ext * dt;
  }
  textureStore(outTex, id.xy, vec4f(exp(-od), 1.0));
}`,Yc=`@compute @workgroup_size(64) fn multiScat(@builtin(workgroup_id) wg: vec3u, @builtin(local_invocation_index) li: u32) {
  let uv = (vec2f(wg.xy) + 0.5) / 32.0;
  let cosSun = uv.x * 2.0 - 1.0;
  let r = R_BOTTOM + clamp(uv.y, 0.0005, 0.9995) * (R_TOP - R_BOTTOM);
  let ro = vec3f(0.0, r, 0.0);
  let sun = vec3f(sqrt(max(0.0, 1.0 - cosSun * cosSun)), cosSun, 0.0);
  let i = f32(li % 8u);
  let j = f32(li / 8u);
  let phi = 2.0 * PI * (i + 0.5) / 8.0;
  let cosT = 1.0 - 2.0 * (j + 0.5) / 8.0;
  let sinT = sqrt(max(0.0, 1.0 - cosT * cosT));
  let rd = vec3f(sinT * cos(phi), cosT, sinT * sin(phi));
  let tGround = raySphere(ro, rd, R_BOTTOM);
  let tTop = raySphere(ro, rd, R_TOP);
  let tMax = select(tTop, tGround, tGround > 0.0);
  let n = 20;
  let dt = tMax / f32(n);
  var L = vec3f(0.0);
  var F = vec3f(0.0);
  var T = vec3f(1.0);
  let uniformPhase = 1.0 / (4.0 * PI);
  for (var k = 0; k < n; k++) {
    let p = ro + rd * (f32(k) + 0.5) * dt;
    let pr = length(p);
    let m = medium(pr - R_BOTTOM);
    let st = exp(-m.ext * dt);
    let up = p / pr;
    let mu = dot(up, sun);
    let sunT = tLookup(pr, mu) * select(1.0, 0.0, raySphere(p, sun, R_BOTTOM) > 0.0);
    let S = m.scat * uniformPhase * sunT;
    let Sint = (S - S * st) / max(m.ext, vec3f(1e-6));
    L += T * Sint;
    let Fint = (m.scat - m.scat * st) / max(m.ext, vec3f(1e-6));
    F += T * Fint;
    T *= st;
  }
  if (tGround > 0.0) {
    let p = ro + rd * tGround;
    let up = normalize(p);
    L += T * tLookup(R_BOTTOM, dot(up, sun)) * saturate(dot(up, sun)) * GROUND_ALBEDO / PI;
  }
  wgL[li] = L / 64.0;
  wgF[li] = F / 64.0;
  workgroupBarrier();
  var s = 32u;
  while (s > 0u) {
    if (li < s) { wgL[li] += wgL[li + s]; wgF[li] += wgF[li + s]; }
    workgroupBarrier();
    s = s / 2u;
  }
  if (li == 0u) {
    let ms = wgL[0] / (1.0 - wgF[0]);
    textureStore(outTex, wg.xy, vec4f(ms, 1.0));
  }
}`,Xc=`fn integrate(ro: vec3f, rd: vec3f, tMax: f32, n: i32, sun: vec3f) -> Scat {
  var s: Scat;
  s.L = vec3f(0.0);
  s.T = vec3f(1.0);
  let c = dot(rd, sun);
  let pr = rayleighPhase(c);
  let pm = miePhase(c);
  var tPrev = 0.0;
  for (var k = 0; k < n; k++) {
    let f = (f32(k) + 0.3) / f32(n);
    let t = tMax * f * f;
    let dt = t - tPrev;
    tPrev = t;
    let p = ro + rd * t;
    let r = length(p);
    let m = medium(r - R_BOTTOM);
    let st = exp(-m.ext * dt);
    let up = p / r;
    let mu = dot(up, sun);
    let earth = select(1.0, 0.0, raySphere(p, sun, R_BOTTOM) > 0.0);
    let sunT = tLookup(r, mu) * earth;
    let ms = msLookup(r, mu);
    let S = sunT * (m.ray * pr + m.mie * pm) + ms * m.scat;
    let Sint = (S - S * st) / max(m.ext, vec3f(1e-6));
    s.L += s.T * Sint;
    s.T *= st;
  }
  return s;
}`,Qc=`@compute @workgroup_size(8, 8) fn skyView(@builtin(global_invocation_id) id: vec3u) {
  let size = vec2u(192u, 108u);
  if (id.x >= size.x || id.y >= size.y * 2u) { return; }
  let moonHalf = id.y >= size.y;
  let light = select(AL.sun, AL.moon, moonHalf);
  if (light.w <= 0.0 || light.y < -0.36 + horizonDrop()) { textureStore(outTex, id.xy, vec4f(0.0, 0.0, 0.0, 1.0)); return; }
  let uv = (vec2f(f32(id.x), f32(id.y % size.y)) + 0.5) / vec2f(size);
  let vh = viewHeight();
  let vHorizon = sqrt(max(0.0, vh * vh - R_BOTTOM * R_BOTTOM));
  let cosBeta = vHorizon / vh;
  let beta = acos(cosBeta);
  let zenithHorizon = PI - beta;
  var zenith: f32;
  if (uv.y < 0.5) {
    var c = 1.0 - 2.0 * uv.y;
    c = 1.0 - c * c;
    zenith = zenithHorizon * c;
  } else {
    var c = uv.y * 2.0 - 1.0;
    c = c * c;
    zenith = zenithHorizon + beta * c;
  }
  var lc = uv.x;
  lc = lc * lc;
  let lightViewCos = -(lc * 2.0 - 1.0);
  let phi = acos(clamp(lightViewCos, -1.0, 1.0));
  let rd = vec3f(sin(zenith) * cos(phi), cos(zenith), sin(zenith) * sin(phi));
  let sunC = clamp(light.y, -1.0, 1.0);
  let sun = vec3f(sqrt(max(0.0, 1.0 - sunC * sunC)), sunC, 0.0);
  let ro = vec3f(0.0, vh, 0.0);
  let tGround = raySphere(ro, rd, R_BOTTOM);
  let tTop = raySphere(ro, rd, R_TOP);
  let tMax = select(tTop, tGround, tGround > 0.0);
  let s = integrate(ro, rd, max(tMax, 0.0), 30, sun);
  let night = AL.night.rgb * mix(vec3f(1.2, 0.85, 1.0), vec3f(1.0), smoothstep(0.0, 0.5, rd.y));
  textureStore(outTex, id.xy, vec4f(s.L * light.w * select(AL.paint.rgb, night, moonHalf), 1.0));
}`,Jc=`fn inScatter(p: vec3f, r: f32, m: Medium, light: vec4f, pr: f32, pm: f32) -> vec3f {
  if (light.w <= 0.0) { return vec3f(0.0); }
  let up = p / length(p);
  let mu = dot(up, light.xyz);
  let earth = select(1.0, 0.0, raySphere(up * r, light.xyz, R_BOTTOM) > 0.0);
  return (tLookup(r, mu) * earth * (m.ray * pr + m.mie * pm) + msLookup(r, mu) * m.scat) * light.w;
}`,e1=`@compute @workgroup_size(8, 8) fn aerialVolume(@builtin(global_invocation_id) id: vec3u) {
  if (any(id.xy >= vec2u(32u))) { return; }
  let uv = (vec2f(id.xy) + 0.5) / 32.0;
  let rd = viewRay(uv);
  let ro = vec3f(0.0, viewHeight(), 0.0);
  var L = vec3f(0.0);
  var T = vec3f(1.0);
  var tPrev = 0.0;
  let cs = dot(rd, AL.sun.xyz);
  let cm = dot(rd, AL.moon.xyz);
  let prs = rayleighPhase(cs); let pms = miePhase(cs);
  let prm = rayleighPhase(cm); let pmm = miePhase(cm);
  let tGround = raySphere(ro, rd, R_BOTTOM);
  for (var k = 0u; k < 32u; k++) {
    let w = (f32(k) + 0.5) / 32.0;
    let tSlice = AP_MAX_KM * w * w;
    for (var j = 0; j < 2; j++) {
      let t = mix(tPrev, tSlice, (f32(j) + 0.5) / 2.0);
      let dt = (tSlice - tPrev) * 0.5;
      var p = ro + rd * t;
      if (tGround > 0.0 && t > tGround) { p = ro + rd * tGround; }
      let r = max(length(p), R_BOTTOM + 0.001);
      let m = medium(r - R_BOTTOM);
      let st = exp(-m.ext * dt);
      let far = 1.0 + (AL.paint.rgb - 1.0) * (1.0 - exp(-t / max(AL.paint.w, 0.1)));
      let S = inScatter(p, r, m, AL.sun, prs, pms) * far * AL.haze.rgb + inScatter(p, r, m, AL.moon, prm, pmm) * AL.night.rgb;
      L += T * (S - S * st) / max(m.ext, vec3f(1e-6));
      T *= st;
    }
    tPrev = tSlice;
    textureStore(outVol, vec3u(id.xy, k), vec4f(L, dot(T, vec3f(1.0 / 3.0))));
  }
}`,t1=`fn skyHalfFrom(lut: texture_2d<f32>, rd: vec3f, light: vec3f, moonHalf: f32) -> vec3f {
  let vh = viewHeight();
  let ro = vec3f(0.0, vh, 0.0);
  let ground = raySphere(ro, rd, R_BOTTOM) > 0.0;
  let lh = normalize(vec2f(light.x, light.z) + vec2f(1e-6, 0.0));
  let rh = vec2f(rd.x, rd.z);
  let rl = length(rh);
  let lightViewCos = select(1.0, dot(rh / max(rl, 1e-6), lh), rl > 1e-5);
  return textureSampleLevel(lut, samp_linear, skyViewUv(vh, rd.y, lightViewCos, ground, moonHalf), 0.0).rgb;
}`,n1=`fn skyRadianceFrom(lut: texture_2d<f32>, rd: vec3f) -> vec3f {
  return skyHalfFrom(lut, rd, AL.sun.xyz, 0.0) * AL.shade.rgb / max(AL.paint.rgb, vec3f(1e-3)) + skyHalfFrom(lut, rd, AL.moon.xyz, 1.0);
}`,s1=`fn groundUnder(light: vec4f) -> vec3f {
  if (light.w <= 0.0) { return vec3f(0.0); }
  let T = tLookup(viewHeight(), light.y) * light.w;
  return T * saturate(light.y) + vec3f(0.06, 0.08, 0.11) * saturate(light.y + 0.1) * 2.0 * light.w;
}`,a1=`@compute @workgroup_size(64) fn irradiance(@builtin(local_invocation_index) li: u32) {
  var acc = array<vec3f, 4>(vec3f(0.0), vec3f(0.0), vec3f(0.0), vec3f(0.0));
  let N = 1024u;
  let groundL = GROUND_ALBEDO / PI * (groundUnder(AL.sun) + groundUnder(AL.moon) * AL.night.rgb);
  let drop = horizonDrop();
  for (var k = li; k < N; k += 64u) {
    let fi = f32(k) + 0.5;
    let z = 1.0 - 2.0 * fi / f32(N);
    let r = sqrt(max(0.0, 1.0 - z * z));
    let a = fi * 2.39996323;
    let d = vec3f(r * cos(a), z, r * sin(a));
    var L: vec3f;
    if (d.y > -0.02 + drop) { L = skyRadianceFrom(svLut, normalize(vec3f(d.x, max(d.y, drop), d.z))); }
    else { L = groundL; }
    acc[0] += L * 0.282095;
    acc[1] += L * 0.488603 * d.y;
    acc[2] += L * 0.488603 * d.z;
    acc[3] += L * 0.488603 * d.x;
  }
  wgSh[li] = acc;
  workgroupBarrier();
  var s = 32u;
  while (s > 0u) {
    if (li < s) { for (var c = 0; c < 4; c++) { wgSh[li][c] += wgSh[li + s][c]; } }
    workgroupBarrier();
    s = s / 2u;
  }
  if (li == 0u) {
    let w = 4.0 * PI / f32(N);
    shOut[0] = vec4f(wgSh[0][0] * w * 0.282095, 0.0);
    shOut[1] = vec4f(wgSh[0][1] * w * 0.488603 * (2.0 / 3.0), 0.0);
    shOut[2] = vec4f(wgSh[0][2] * w * 0.488603 * (2.0 / 3.0), 0.0);
    shOut[3] = vec4f(wgSh[0][3] * w * 0.488603 * (2.0 / 3.0), 0.0);
  }
}`,Nn=ce({id:"worlds/eric-ember-havens/havens/world/atmosphere.wgsl",label:"atmosphere",code:Hc+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(2) var samp_linear: sampler;
`+qs+`
`+qc+`
@group(0) @binding(1) var<uniform> world: World;
const PI = 3.14159265359;
const R_BOTTOM = 6360.0;
const R_TOP = 6460.0;
const AP_MAX_KM = 128.0;
const HORIZON_LOW = -0.0307;
fn altitudeKm(p: vec3f) -> f32 { return world.site.x + p.y * 0.001; }
`+$a+`
fn horizonDrop() -> f32 { return min(0.0, horizonCos(altitudeKm(frame.camPos)) - HORIZON_LOW); }
`+Xe+`
`+tn+`
`+Bc+`
@group(2) @binding(0) var tLut: texture_2d<f32>;
@group(2) @binding(1) var msLut: texture_2d<f32>;
@group(2) @binding(2) var svLut: texture_2d<f32>;
@group(2) @binding(3) var outTex: texture_storage_2d<rgba16float, write>;
@group(2) @binding(4) var outVol: texture_storage_3d<rgba16float, write>;
@group(2) @binding(5) var<storage, read_write> shOut: array<vec4f, 4>;
@group(2) @binding(6) var<uniform> AL: AtmoLights;
const GROUND_ALBEDO = vec3f(0.36, 0.22, 0.15);
const MIE_G = 0.78;
struct Medium { scat: vec3f, ext: vec3f, ray: vec3f, mie: vec3f }
`+$c+`
fn rayleighPhase(c: f32) -> f32 { return 3.0 / (16.0 * PI) * (1.0 + c * c); }
`+Vc+`
`+Gc+`
`+jc+`
`+Kc+`
`+Zc+`
var<workgroup> wgL: array<vec3f, 64>;
var<workgroup> wgF: array<vec3f, 64>;
`+Yc+`
struct Scat { L: vec3f, T: vec3f }
`+Xc+`
fn viewHeight() -> f32 { return R_BOTTOM + max(altitudeKm(frame.camPos), 0.01); }
`+Qc+`
`+Jc+`
`+e1+`
`+t1+`
`+n1+`
`+s1+`
var<workgroup> wgSh: array<array<vec3f, 4>, 64>;
`+a1,files:["worlds/eric-ember-havens/havens/world/atmosphere.wgsl","worlds/eric-ember-havens/havens/world/world.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-ember-havens/havens/world/cloudsky.wgsl","worlds/eric-ember-havens/havens/weather/weather.wgsl"],runs:[1,2,4,13,2,29,16,2,84,17,2,87,20,1,9,34,1,36,36,1,49,37,1,54,40,1,58,41,1,60,42,1,63,46,1,70,47,1,72,56,1,241,78,0,19,82,0,24,85,0,28,87,0,31,95,0,41,97,0,44,98,0,46,102,0,52,104,0,55,105,0,58,108,0,63,113,0,69,119,0,77,131,0,90,139,0,100,163,0,126,165,0,129,171,0,136,220,0,187,221,0,189,230,0,199,250,0,220,251,0,222,254,0,226,256,0,229,285,0,259,288,0,264,295,0,272,311,0,289,319,0,298,328,0,309,338,0,320,341,0,325,346,0,331,347,0,333,350,0,337,351,0,339,353,0,342,376,0,366],reflect:{structs:{Frame:ve,World:Pe,CloudSky:Ie,WeatherU:Ee,AtmoLights:Dc,Medium:Wc,Scat:{name:"Scat",size:32,align:16,fields:[{name:"L",offset:0,size:12,type:"vec3f"},{name:"T",offset:16,size:12,type:"vec3f"}]}},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},world:{name:"world",group:0,binding:1,kind:"uniform",type:"World",struct:"World"},cloudSky:{name:"cloudSky",group:3,binding:9,kind:"uniform",type:"CloudSky",struct:"CloudSky"},weatherU:{name:"weatherU",group:3,binding:11,kind:"uniform",type:"WeatherU",struct:"WeatherU"},AL:{name:"AL",group:2,binding:6,kind:"uniform",type:"AtmoLights",struct:"AtmoLights"},skyIrradiance:{name:"skyIrradiance",group:3,binding:5,kind:"storage",type:"array<vec4f,4>",elem:"vec4f",access:"read"},outTex:{name:"outTex",group:2,binding:3,kind:"storageTexture",type:"texture_storage_2d<rgba16float>",access:"write",format:"rgba16float",texture:{dim:"2d",sample:"float",multisampled:!1}},outVol:{name:"outVol",group:2,binding:4,kind:"storageTexture",type:"texture_storage_3d<rgba16float>",access:"write",format:"rgba16float",texture:{dim:"3d",sample:"float",multisampled:!1}},shOut:{name:"shOut",group:2,binding:5,kind:"storage",type:"array<vec4f,4>",elem:"vec4f",access:"read_write"},transmittanceLut:{name:"transmittanceLut",group:3,binding:0,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},multiScatLut:{name:"multiScatLut",group:3,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},skyViewLut:{name:"skyViewLut",group:3,binding:2,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},aerialLut:{name:"aerialLut",group:3,binding:3,kind:"texture",type:"texture_3d<f32>",texture:{dim:"3d",sample:"float",multisampled:!1}},shadowMap:{name:"shadowMap",group:3,binding:4,kind:"texture",type:"texture_depth_2d_array",texture:{dim:"2d-array",sample:"depth",multisampled:!1}},heights:{name:"heights",group:3,binding:6,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},terrainShadow:{name:"terrainShadow",group:3,binding:7,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},auroraDome:{name:"auroraDome",group:3,binding:10,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},cloudShadowTex:{name:"cloudShadowTex",group:3,binding:8,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},tLut:{name:"tLut",group:2,binding:0,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},msLut:{name:"msLut",group:2,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},svLut:{name:"svLut",group:2,binding:2,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"transmittance",stage:"compute",resources:["AL","world","outTex"],overrides:[],workgroupSize:[8,8,1]},{name:"multiScat",stage:"compute",resources:["AL","world","tLut","samp_linear","outTex"],overrides:[],workgroupSize:[64,1,1]},{name:"skyView",stage:"compute",resources:["AL","frame","world","outTex","tLut","samp_linear","msLut"],overrides:[],workgroupSize:[8,8,1]},{name:"aerialVolume",stage:"compute",resources:["frame","world","AL","tLut","samp_linear","msLut","outVol"],overrides:[],workgroupSize:[8,8,1]},{name:"irradiance",stage:"compute",resources:["AL","frame","world","tLut","samp_linear","svLut","shOut"],overrides:[],workgroupSize:[64,1,1]}],overrides:{}}});class r1{constructor(e){this.kit=e;const n=(s,r,o)=>e.texture({label:s,format:"rgba16float",size:r,dimension:o,usage:["sample","storage","copy-src"]});this.transmittance=n("atmo.transmittance",[256,64]),this.multiScat=n("atmo.multiScat",[32,32]),this.skyView=n("atmo.skyView",[192,216]),this.aerial=n("atmo.aerial",[32,32,32],"3d"),this.irradiance=e.storage({label:"atmo.irradiance",size:64,usage:["storage","copy-dst","copy-src"]}),this.lights=e.uniforms(Nn.structs.AtmoLights,"atmo.lights");const t=this.lights;this.once=[e.compute(Nn,{label:"atmo.transmittance",entry:"transmittance",threads:[256,64],bind:{outTex:this.transmittance,AL:t}}),e.compute(Nn,{label:"atmo.multiScat",entry:"multiScat",workgroups:[32,32],bind:{tLut:this.transmittance,outTex:this.multiScat,AL:t}})],this.each=[e.compute(Nn,{label:"atmo.skyView",entry:"skyView",threads:[192,216],bind:{tLut:this.transmittance,msLut:this.multiScat,outTex:this.skyView,AL:t}}),e.compute(Nn,{label:"atmo.aerial",entry:"aerialVolume",threads:[32,32],bind:{tLut:this.transmittance,msLut:this.multiScat,outVol:this.aerial,AL:t}}),e.compute(Nn,{label:"atmo.irradiance",entry:"irradiance",workgroups:[1],bind:{tLut:this.transmittance,svLut:this.skyView,shOut:this.irradiance,AL:t}})]}transmittance;multiScat;skyView;aerial;irradiance;lights;dirty=!0;version=0;built=null;once;each;setLights(e,n,t,s){this.lights.set({sun:[...e,n],moon:[...t,s]})}setAir(e){const n=this.built;(!n||n.havens!==e.havens||Math.abs(e.dust-n.dust)>n.dust*.04+1e-5||Math.abs(e.dustHeight-n.dustHeight)>n.dustHeight*.04||e.dustColor.some((s,r)=>s!==n.dustColor[r]))&&(this.built={...e,dustColor:[...e.dustColor],night:[...e.night]},this.dirty=!0);const t=this.built;this.lights.set({air:[t.havens,t.dust,t.dustHeight,0],dust:[...t.dustColor,0],night:[...e.night,0],paint:[...e.paint,e.farKm],shade:[...e.shade,0],haze:[...e.haze,0]})}passes(){return this.dirty?(this.once.every(e=>e.pipe.pipeline)&&(this.dirty=!1,this.version++),[...this.once,...this.each]):this.each}}const o1=`struct World {
  sunDir: vec3f, _p1: f32,
  _p2: vec3f, _p3: f32,
  _p4: vec4f,
  _p5: array<mat4x4f, 4>,
  _p6: vec4f,
  _p7: vec4f,
  _p8: vec4f,
  _p9: vec4f,
  terrainLevels: array<vec4f, 5>,
  ground: vec4f,
}`,i1=`@fragment fn fs(i: FullscreenOut) -> @location(0) vec4f {
  let L = world.terrainLevels[i32(TS.level.x)];
  let xz = L.zw + i.uv * 2.0 * L.x - L.x;
  let l = world.sunDir;
  if (l.y < -0.02) { return vec4f(0.0); }
  let h0 = terrainHeight(xz) + 0.25;
  let lh = normalize(l.xz + vec2f(1e-6, 0.0));
  let tanA = l.y / max(length(l.xz), 1e-4);
  var d = L.y * 0.7;
  var vis = 1.0;
  let sunWidth = 0.0093;
  for (var k = 0; k < 96; k++) {
    let p = xz + lh * d;
    if (levelE(TERRAIN_LEVELS - 1, p) > 1.0) { break; }
    let ray = h0 + d * tanA + d * d / (2.0 * 6371000.0);
    let h = terrainHeight(p);
    vis = min(vis, saturate((ray - h) / (d * sunWidth) + 0.5));
    if (vis <= 0.0 || ray > world.ground.x + 50.0) { break; }
    d = d * 1.12 + L.y * 0.5;
  }
  return vec4f(vis, vis, vis, 1.0);
}`,Vo=ce({id:"worlds/eric-ember-havens/havens/world/terrainshadow.wgsl",label:"terrainshadow",code:`@group(0) @binding(2) var samp_linear: sampler;
`+o1+`
@group(0) @binding(1) var<uniform> world: World;
@group(3) @binding(6) var heights: texture_2d_array<f32>;
const TERRAIN_LEVELS = 5;
fn levelUv(i: i32, xz: vec2f) -> vec2f {
  let L = world.terrainLevels[i];
  return (xz - L.zw + L.x) / (2.0 * L.x);
}
`+wt+`
`+$s+`
`+Ha+`
struct FullscreenOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f }
`+pt+`
struct TSU { level: vec4f }
@group(2) @binding(0) var<uniform> TS: TSU;
`+i1,files:["worlds/eric-ember-havens/havens/world/terrainshadow.wgsl","worlds/eric-ember-havens/havens/world/world.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-ember-havens/havens/world/cloudsky.wgsl","worlds/eric-ember-havens/havens/weather/weather.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/fullscreen.wgsl"],runs:[1,2,31,2,1,9,13,1,36,15,1,45,16,1,51,17,1,378,21,1,384,26,1,390,30,1,398,44,5,2,52,0,7,54,0,10],reflect:{structs:{Frame:ve,World:Pe,CloudSky:Ie,WeatherU:Ee,FullscreenOut:ht,TSU:{name:"TSU",size:16,align:16,fields:[{name:"level",offset:0,size:16,type:"vec4f"}]}},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},world:{name:"world",group:0,binding:1,kind:"uniform",type:"World",struct:"World"},cloudSky:{name:"cloudSky",group:3,binding:9,kind:"uniform",type:"CloudSky",struct:"CloudSky"},weatherU:{name:"weatherU",group:3,binding:11,kind:"uniform",type:"WeatherU",struct:"WeatherU"},TS:{name:"TS",group:2,binding:0,kind:"uniform",type:"TSU",struct:"TSU"},skyIrradiance:{name:"skyIrradiance",group:3,binding:5,kind:"storage",type:"array<vec4f,4>",elem:"vec4f",access:"read"},transmittanceLut:{name:"transmittanceLut",group:3,binding:0,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},multiScatLut:{name:"multiScatLut",group:3,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},skyViewLut:{name:"skyViewLut",group:3,binding:2,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},aerialLut:{name:"aerialLut",group:3,binding:3,kind:"texture",type:"texture_3d<f32>",texture:{dim:"3d",sample:"float",multisampled:!1}},shadowMap:{name:"shadowMap",group:3,binding:4,kind:"texture",type:"texture_depth_2d_array",texture:{dim:"2d-array",sample:"depth",multisampled:!1}},heights:{name:"heights",group:3,binding:6,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},terrainShadow:{name:"terrainShadow",group:3,binding:7,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},auroraDome:{name:"auroraDome",group:3,binding:10,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},cloudShadowTex:{name:"cloudShadowTex",group:3,binding:8,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs_fullscreen",stage:"vertex",resources:[],overrides:[]},{name:"fs",stage:"fragment",resources:["world","heights","samp_linear","TS"],overrides:[],targets:1,targetLocations:[0]}],overrides:{}}}),Es=3,Pn=4,qt=Q.shadowPx,l1=220;class c1{constructor(e,n){this.kit=e,this.levels=n,this.map=e.texture({label:"shadowMap",format:"depth32float",size:[qt,qt,Pn],view:"2d-array"}),this.dummy=e.texture({label:"shadowMap.dummy",format:"depth32float",size:[4,4,Pn],view:"2d-array"}),this.terrain=e.texture({label:"terrainShadow",format:"r8unorm",size:[Q.terrainShadowPx,Q.terrainShadowPx,n],view:"2d-array"}),this.terrainDummy=Ba(e,[255,255,255,255],n,"terrainShadow.dummy")}views=[];passes=[];map;dummy;splits=[10,34,120,480];farHigh=480;farLow=1800;matrices=[];radii=[];count=Q.cascades;due=Array.from({length:Pn},()=>!0);frame=0;tTick=0;lazy=!0;lazyAt=[0,0,0];lazyFwd=[0,0,0];lazySun=[0,0,0];terrain;terrainDummy;tPasses=[];tU=[];lastSun=[0,-1,0];pending=[];steady=!0;terrainEvery=Q.terrainEvery;everyFrame=!1;still=1e-4;levelSun=[];invalidate(){this.levelSun=[]}init(){const e=this.kit;for(let n=0;n<Pn;n++){const t=new tc;t.ortho={halfWidth:10,halfHeight:10};const s=e.view(t,[qt,qt],`cascade${n}`);this.views.push(s),n<Q.cascades&&this.passes.push(e.pass({label:`shadow${n}`,depth:{target:this.map.layer(n),clear:0},view:s,shared:{[Es]:{shadowMap:this.dummy}},enabled:()=>n<this.count&&this.due[n]})),this.matrices.push(nc())}for(let n=0;n<this.levels;n++){const t=e.uniforms(Vo.structs.TSU,`terrainShadow${n}`);t.set({level:[n,0,0,0]});const s=e.pass({label:`terrainShadow${n}`,color:[{target:this.terrain.layer(n),clear:[1,1,1,1]}],shared:{[Es]:{terrainShadow:this.terrainDummy,shadowMap:this.dummy}}});s.fullscreen(Vo,{label:`terrainShadow${n}`,bind:{TS:t}}),this.tU.push(t),this.tPasses.push(s)}}update(e,n){const t=1-Math.min(1,Math.max(0,(n[1]-.17)/.24999999999999997));this.splits[Pn-1]=this.farHigh+(this.farLow-this.farHigh)*t*t*(3-2*t);const s=Math.tan(e.fovY/2),r=s*e.aspect,o=e.forward,i=e.position;let l=e.near;const c=Math.abs(n[1])>.99?[0,0,-1]:[0,1,0],f=Fo([0,0,0],[-n[0],-n[1],-n[2]],c),d=sc(f),u=this.count-1,h=(this.frame++&1)===1,p=this.radii,m=Q.staggerFarCascades&&this.count>2?this.count-2:-1;this.radii=[];for(let g=0;g<Pn;g++){const v=this.splits[g],y=this.lazyAt,w=this.lazyFwd,b=this.lazySun;if(this.due[g]=!((g===u&&h||g===m&&!h)&&this.lazy&&p[g]!==void 0&&Math.hypot(i[0]-y[0],i[1]-y[1],i[2]-y[2])<p[g]*.1&&o[0]*w[0]+o[1]*w[1]+o[2]*w[2]>.996&&n[0]*b[0]+n[1]*b[1]+n[2]*b[2]>.99999998),!this.due[g]){this.radii.push(p[g]),l=v;continue}g===u&&(this.lazyAt=[i[0],i[1],i[2]],this.lazyFwd=[o[0],o[1],o[2]],this.lazySun=[n[0],n[1],n[2]]);const x=r*r+s*s,M=Math.min(v,(l+v)/2*(1+x)),z=Math.hypot(v-M,v*Math.sqrt(x)),A=Math.hypot(l-M,l*Math.sqrt(x));let _=Math.max(z,A);_=Math.ceil(_*16)/16;const k=[i[0]+o[0]*M,i[1]+o[1]*M,i[2]+o[2]*M],S=2*_/qt,L=[f[0]*k[0]+f[4]*k[1]+f[8]*k[2],f[1]*k[0]+f[5]*k[1]+f[9]*k[2],f[2]*k[0]+f[6]*k[1]+f[10]*k[2]];L[0]=Math.floor(L[0]/S)*S,L[1]=Math.floor(L[1]/S)*S;const T=[d[0]*L[0]+d[4]*L[1]+d[8]*L[2],d[1]*L[0]+d[5]*L[1]+d[9]*L[2],d[2]*L[0]+d[6]*L[1]+d[10]*L[2]],P=Math.min(6e3,Math.max(250,l1/Math.max(Math.abs(n[1]),.03))),R=[T[0]+n[0]*P,T[1]+n[1]*P,T[2]+n[2]*P],O=this.views[g];O.camera.viewOverride=Fo(R,T,c),O.camera.ortho={halfWidth:_,halfHeight:_},O.camera.near=1,O.camera.far=P+_+200,O.camera.update(qt,qt),this.matrices[g]=new Float32Array(O.camera.viewProj),this.radii.push(_),l=v}}terrainPasses(e){const n=Math.acos(Math.min(1,e[0]*this.lastSun[0]+e[1]*this.lastSun[1]+e[2]*this.lastSun[2]));if(this.everyFrame&&n>0){this.lastSun=[...e],this.pending=[];for(let s=0;s<this.levels;s++)this.levelSun[s]=[...e];return[...this.tPasses].reverse()}if(this.lazy&&this.steady){if(this.terrainEvery>1&&this.tTick++%this.terrainEvery)return[];let s=-1,r=this.still;for(let o=this.levels-1;o>=0;o--){const i=this.levelSun[o],l=i?Math.acos(Math.min(1,e[0]*i[0]+e[1]*i[1]+e[2]*i[2])):4;l>r&&(r=l,s=o)}return s<0?[]:(this.levelSun[s]=[...e],this.pending=[],[this.tPasses[s]])}if((n>.0015||this.steady&&!this.pending.length&&n>0)&&(this.lastSun=[...e],this.pending=Array.from({length:this.levels},(s,r)=>this.levels-1-r)),this.terrainEvery>1&&this.tTick++%this.terrainEvery)return[];const t=this.pending.shift();return t!==void 0&&(this.levelSun[t]=[...e]),t===void 0?[]:[this.tPasses[t]]}drawn(e){return e<this.count&&this.due[e]}get texelSize0(){return 2*(this.radii[0]??10)/qt}viewProj(e){return this.matrices[e]}}const Ni={name:"Layer",size:64,align:16,fields:[{name:"a",offset:0,size:16,type:"vec4f"},{name:"b",offset:16,size:16,type:"vec4f"},{name:"c",offset:32,size:16,type:"vec4f"},{name:"d",offset:48,size:16,type:"vec4f"}]},Pi={name:"CloudLayers",size:320,align:16,fields:[{name:"L",offset:0,size:256,type:"array",array:{count:4,stride:64,elem:"struct",elemStruct:"Layer"}},{name:"wind",offset:256,size:16,type:"vec4f"},{name:"misc",offset:272,size:16,type:"vec4f"},{name:"paint",offset:288,size:16,type:"vec4f"},{name:"belly",offset:304,size:16,type:"vec4f"}]},f1={name:"Hit",size:32,align:16,fields:[{name:"col",offset:0,size:12,type:"vec3f"},{name:"a",offset:12,size:4,type:"f32"},{name:"t",offset:16,size:4,type:"f32"}]},d1=`struct Frame {
  viewProj: mat4x4f,
  _p1: mat4x4f,
  proj: mat4x4f,
  _p3: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f, _p8: f32,
  camFwd: vec3f, _p10: f32,
  camRight: vec3f, _p12: f32,
  camUp: vec3f,
}`,u1=`struct World {
  sunDir: vec3f, _p1: f32,
  _p2: vec3f, _p3: f32,
  wind: vec4f,
  _p5: array<mat4x4f, 4>,
  _p6: vec4f,
  _p7: vec4f,
  site: vec4f,
  haze: vec4f,
  _p10: array<vec4f, 5>,
  _p11: vec4f,
  sunTrue: vec4f,
  moon: vec4f,
  _p14: vec4f,
  _p15: vec4f, _p16: vec4f, _p17: vec4f,
  _p18: vec4f,
  _p19: vec4f,
  _p20: vec4f,
  _p21: vec4f,
  _p22: array<vec4f, 16>,
  glow: vec4f,
}`,Ii=`fn keyAt(p: vec3f) -> vec3f {
  let h = altitudeKm(p);
  let r = R_BOTTOM + max(h, 0.0);
  let horizon = -sqrt(max(0.0, 1.0 - (R_BOTTOM * R_BOTTOM) / (r * r)));
  let mu = world.sunDir.y;
  return transmittanceToSpace(h, max(mu, horizon + 0.002)) * world.haze.w * smoothstep(horizon - 0.012, horizon + 0.006, mu) * keyTint();
}`,Ei=`fn layerDensity(k: i32, xz: vec2f, lod: f32, fine: bool) -> f32 {
  let f = CL.L[k].b.x * exp2(lod) / 512.0;
  return layerDensityG(k, xz, vec2f(f, 0.0), vec2f(0.0, f), fine);
}`,Oi=`fn layerDensityG(k: i32, xz: vec2f, gx: vec2f, gy: vec2f, fine: bool) -> f32 {
  let l = CL.L[k];
  let q = (windFrame(xz) - l.c.xy) / l.b.x + vec2f(l.d.y, l.d.y * 0.61);
  let dx = windFrame(gx) / l.b.x;
  let dy = windFrame(gy) / l.b.x;
  let n = textureSampleGrad(cloudNoise, samp_repeat, q, dx, dy);
  let big = textureSampleGrad(cloudNoise, samp_repeat, q * 0.23 + vec2f(0.5, 0.17), dx * 0.23, dy * 0.23).r;
  var s = mix(n.r, n.g, l.b.y);
  if (l.b.z > 0.0) {
    let qf = vec2f(q.x * 0.55, q.y * 3.4 + (n.r - 0.5) * 0.16 + (n.b - 0.5) * 0.05);
    let fs = vec2f(0.55, 3.4);
    let f1 = textureSampleGrad(cloudNoise, samp_repeat, qf + vec2f(0.21, 0.6), dx * fs, dy * fs).a;
    let fs2 = fs * vec2f(1.7, 2.3);
    let f2 = textureSampleGrad(cloudNoise, samp_repeat, qf * vec2f(1.7, 2.3) + vec2f(0.63, 0.12), dx * fs2, dy * fs2).a;
    let clump = smoothstep(0.3, 0.8, n.r) * (0.5 + big);
    s = mix(s, clump * (f1 * 0.85 + f2 * 0.35) * 1.1, l.b.z);
  }
  if (fine) {
    let dn = textureSampleGrad(cloudNoise, samp_repeat, q * 5.3 + vec2f(0.31, 0.77), dx * 5.3, dy * 5.3).b;
    s += (dn - 0.5) * mix(0.32, 0.12, l.b.z);
  }
  var cov = mix(l.a.z * (0.4 + 1.2 * big), l.a.z, smoothstep(0.85, 1.0, l.a.z));
  if (l.c.w > 0.0) { cov *= smoothstep(l.c.z - l.c.w, l.c.z + l.c.w, xz.x + (big - 0.5) * l.c.w * 2.0); }
  let th = 1.0 - cov * 1.1;
  let d = smoothstep(th, th + mix(0.3, 0.6, l.b.z), s);
  return d * mix(0.55 + 0.9 * saturate(s), 0.12 + 1.7 * saturate(s) * saturate(s), l.b.y * 0.85);
}`,h1=`fn shellHits(ro: vec3f, rd: vec3f, h: f32) -> vec2f {
  let r0 = EARTH_M + ro.y;
  let r = EARTH_M + h;
  let b = r0 * rd.y;
  let c = (ro.y - h) * (r0 + r);
  let disc = b * b - c;
  if (disc < 0.0) { return vec2f(-1.0); }
  let s = sqrt(disc);
  let q = -(b + select(-s, s, b >= 0.0));
  var t0 = q;
  var t1 = c / q;
  if (t0 > t1) { let t = t0; t0 = t1; t1 = t; }
  return vec2f(t0, t1);
}`,p1=`fn slabSpan(k: i32, ro: vec3f, rd: vec3f) -> vec2f {
  let l = CL.L[k];
  let lo = shellHits(ro, rd, l.a.x);
  let hi = shellHits(ro, rd, l.a.x + l.a.y);
  if (ro.y < l.a.x) {
    if (lo.y <= 0.0) { return vec2f(1.0, 0.0); }
    let enter = select(lo.x, lo.y, lo.x <= 0.0);
    return vec2f(enter, select(hi.x, hi.y, hi.x <= 0.0));
  }
  if (ro.y > l.a.x + l.a.y) {
    if (hi.x <= 0.0) { return vec2f(1.0, 0.0); }
    return vec2f(hi.x, select(hi.y, lo.x, lo.x > 0.0));
  }
  return vec2f(0.0, select(hi.y, lo.x, lo.x > 0.0));
}`,Ri=`fn decksOver(p: vec3f, skip: i32) -> vec2f {
  let L = world.sunDir;
  let P = vec3f(p.x - frame.camPos.x, p.y + EARTH_M, p.z - frame.camPos.z);
  let rp = length(P);
  let b = dot(P, L);
  var t = vec2f(1.0);
  for (var k = 0; k < 4; k++) {
    if (k == skip || !layerOn(k)) { continue; }
    let l = CL.L[k];
    let dh = l.a.x + l.a.y * 0.5 - (rp - EARTH_M);
    if (dh <= 0.0) { continue; }
    let c = dh * (2.0 * rp + dh);
    let s = sqrt(b * b + c);
    let d = select(s - b, c / (s + b), b > 0.0);
    let q = p + L * d;
    let mu = max(s / (rp + dh), 0.02);
    let lod = clamp(log2(512.0 * l.a.y * sqrt(max(1.0 - mu * mu, 1e-6)) / (mu * l.b.x)), 4.5, 9.0);
    let tau = layerDensity(k, q.xz, lod, false) * l.a.w;
    t *= vec2f(exp(-0.28 * tau / mu), 1.0 / (1.0 + 0.113 * tau));
  }
  return t;
}`,m1=`fn shadeLayer(k: i32, ro: vec3f, rd: vec3f, z: vec4f) -> Hit {
  var o: Hit;
  o.a = 0.0;
  let l = CL.L[k];
  var span = slabSpan(k, ro, rd);
  if (span.x <= 0.0) { span.x = CL.misc.z; }
  if (span.y <= span.x || span.x > 6.0e5) { return o; }
  let zFar = max(max(z.x, z.y), max(z.z, z.w));
  if (zFar <= span.x) { return o; }
  let inDeck = ro.y > l.a.x && ro.y < l.a.x + l.a.y;
  let tm = select(0.5 * (span.x + min(span.y, zFar)), min(0.5 * (span.x + min(span.y, zFar)), span.x + 150.0), inDeck);
  let p = ro + rd * tm;
  let px = tm * CL.misc.y;
  let hd = normalize(rd.xz + vec2f(1e-6, 0.0));
  let up = normalize(vec3f(p.x - ro.x, p.y + EARTH_M, p.z - ro.z));
  let gx = vec2f(-hd.y, hd.x) * px;
  let gy = hd * (px / max(abs(dot(rd, up)), 0.02));
  let dens = layerDensityG(k, p.xz, gx, gy, true);
  if (dens <= 0.002) { return o; }
  let sigma = dens * l.a.w / max(l.a.y, 1.0);
  let s4 = clamp(min(vec4f(span.y), z) - span.x, vec4f(0.0), vec4f(span.y - span.x));
  let a4 = 1.0 - exp(-sigma * s4);
  var a = dot(a4, vec4f(0.25));
  let dh = max(abs(l.a.x - ro.y), 50.0);
  let tH = sqrt(2.0 * EARTH_M * dh + dh * dh);
  a *= 1.0 - smoothstep(0.45, 1.0, tm / (tH + 20000.0));
  if (a <= 0.002) { return o; }
  let L = world.sunDir;
  let over = decksOver(p, k);
  let S = keyAt(p) * over.y;
  let tauV = dens * l.a.w;
  let aV = max(1.0 - exp(-tauV), 1e-3);
  let muS = max(L.y, 0.03);
  let R = 0.113 * tauV / (1.0 + 0.113 * tauV);
  let direct = exp(-0.28 * tauV / muS);
  let below = ro.y < l.a.x + l.a.y * 0.5;
  let diff = select(R, max(1.0 - R - direct, 0.0), below) * muS / PI * l.d.z;
  let toL = normalize(L.xz + vec2f(1e-5, 0.0));
  let ds = layerDensityG(k, p.xz + toL * l.b.x * mix(0.012, 0.035, l.b.y), gx, gy, false);
  let relief = exp(-max(ds - dens, 0.0) * mix(1.5, 3.5, l.b.y)) * (0.8 + 0.4 * smoothstep(0.0, 0.25, dens - ds));
  let mu = dot(rd, L);
  let phase = 0.7 * hg(mu, 0.8) + 0.3 * hg(mu, 0.3);
  let single = phase * exp(-tauV * 0.45) * over.x / max(over.y, 1e-3);
  let th = acos(clamp(mu, -1.0, 1.0));
  let halo = vec3f(exp(-pow((th - 0.3820) / 0.010, 2.0)), exp(-pow((th - 0.3845) / 0.011, 2.0)), exp(-pow((th - 0.3880) / 0.013, 2.0))) * l.b.w * 0.05 * exp(-tauV);
  let clearUp = max(vec3f(0.0), skyIrradiance[0].rgb + skyIrradiance[1].rgb) * world.haze.z;
  let ground = 0.18 * (S * muS / PI * (1.0 - R) + clearUp);
  let amb = select(clearUp * (0.35 + 0.65 * R), clearUp * (1.0 - R) * 0.8 + ground * R, below);
  let hz = normalize(rd.xz + vec2f(1e-5, 0.0));
  let toward = mix(1.0, 0.4 + 0.6 * max(dot(hz, world.glow.xz), 0.0), world.glow.y);
  let hk = l.a.x / 1200.0;
  let city = vec3f(1.0, 0.6, 0.34) * CL.misc.x * world.sunTrue.w * toward / (1.0 + hk * hk) * select(0.2, 1.0, below) * select(1.0, 0.3, inDeck);
  let body = S * diff / aV * relief;
  let col = cloudPaint(select(body, vec3f(0.0), below) + S * (single + halo), select(vec3f(0.0), body, below) + amb * mix(1.0, relief, 0.5)) + city + flashGlow(p);
  let ap = aerial(p);
  o.col = (col * ap.a + ap.rgb) * a;
  o.a = a;
  o.t = span.x;
  return o;
}`,g1=`@fragment fn fs(i: FullscreenOut) -> @location(0) vec4f {
  let rd = viewRay(i.uv);
  let ro = frame.camPos;
  let z = textureLoad(sceneZ, vec2i(i.pos.xy), 0) / max(dot(rd, frame.camFwd), 1e-4);
  var hits: array<Hit, 4>;
  var n = 0;
  for (var k = 0; k < 4; k++) {
    if (!layerOn(k) || CL.L[k].d.x != FRONT) { continue; }
    let h = shadeLayer(k, ro, rd, z);
    if (h.a > 0.002) { hits[n] = h; n++; }
  }
  if (n == 0) { discard; }
  for (var a = 1; a < n; a++) {
    var b = a;
    while (b > 0 && hits[b - 1].t > hits[b].t) { let t = hits[b]; hits[b] = hits[b - 1]; hits[b - 1] = t; b--; }
  }
  var C = vec3f(0.0);
  var T = 1.0;
  for (var k = 0; k < n; k++) { C += T * hits[k].col; T *= 1.0 - hits[k].a; }
  return vec4f(C, 1.0 - T);
}`,v1=`@fragment fn fsShadow(i: FullscreenOut) -> @location(0) vec4f {
  let L = world.sunDir;
  if (L.y <= 0.01) { return vec4f(1.0, 1.0, 1.0, 6e4); }
  let ext = cloudSky.map.x;
  let A = cloudSky.e1.xyz * (cloudSky.e1.w + (i.uv.x - 0.5) * ext) + cloudSky.e2.xyz * (cloudSky.e2.w + (0.5 - i.uv.y) * ext);
  var t = 1.0;
  var low = 6e4;
  for (var k = 0; k < 4; k++) {
    if (!layerOn(k)) { continue; }
    let l = CL.L[k];
    let mid = l.a.x + l.a.y * 0.5;
    let q = A + L * ((mid - A.y) / L.y);
    let pen = max(mid, 1.0) / L.y * 0.0093;
    let d = layerDensity(k, q.xz, clamp(log2(pen * 512.0 / l.b.x), 1.0, 7.0), true);
    if (d > 0.01) {
      t *= exp(-0.28 * d * l.a.w / L.y);
      low = min(low, l.a.x + l.a.y);
    }
  }
  return vec4f(t, t, t, low);
}`,Ks=ce({id:"worlds/eric-ember-havens/havens/world/cloudlayers.wgsl",label:"cloudlayers",code:d1+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(2) var samp_linear: sampler;
@group(0) @binding(3) var samp_repeat: sampler;
`+qs+`
`+u1+`
@group(0) @binding(1) var<uniform> world: World;
@group(3) @binding(0) var transmittanceLut: texture_2d<f32>;
@group(3) @binding(3) var aerialLut: texture_3d<f32>;
@group(3) @binding(5) var<storage, read> skyIrradiance: array<vec4f, 4>;
const PI = 3.14159265359;
const R_BOTTOM = 6360.0;
const R_TOP = 6460.0;
const AP_MAX_KM = 128.0;
fn altitudeKm(p: vec3f) -> f32 { return world.site.x + p.y * 0.001; }
`+Xe+`
`+tt+`
const MOON_TINT = vec3f(0.46, 0.66, 1.55);
fn keyTint() -> vec3f { return mix(vec3f(1.0), MOON_TINT, world.moon.z); }
`+Ut+`
struct CloudSky {
  e1: vec4f,
  e2: vec4f,
  map: vec4f,
}
@group(3) @binding(9) var<uniform> cloudSky: CloudSky;
struct WeatherU {
  _p0: vec4f,
  flash: vec4f,
  flashC: vec4f,
}
@group(3) @binding(11) var<uniform> weatherU: WeatherU;
`+mo+`
struct Layer {
  a: vec4f,
  b: vec4f,
  c: vec4f,
  d: vec4f,
}
struct CloudLayers {
  L: array<Layer, 4>,
  wind: vec4f,
  misc: vec4f,
  paint: vec4f,
  belly: vec4f,
}
fn cloudPaint(lit: vec3f, shade: vec3f) -> vec3f { return lit * CL.paint.x + shade * CL.belly.rgb * CL.paint.y; }
@group(2) @binding(0) var<uniform> CL: CloudLayers;
@group(2) @binding(1) var cloudNoise: texture_2d<f32>;
const EARTH_M = 6371000.0;
fn windFrame(xz: vec2f) -> vec2f {
  let w = CL.wind.xy;
  return vec2f(dot(xz, w), w.x * xz.y - w.y * xz.x);
}
fn hg(c: f32, g: f32) -> f32 { return (1.0 - g * g) / (4.0 * PI * pow(max(1.0 + g * g - 2.0 * g * c, 1e-4), 1.5)); }
`+Ii+`
fn layerOn(k: i32) -> bool { return CL.L[k].a.z > 0.001 && CL.L[k].a.w > 0.0; }
`+Ei+`
`+Oi+`
`+h1+`
`+p1+`
`+Ri+`
struct FullscreenOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f }
`+pt+`
@group(2) @binding(2) var sceneZ: texture_2d<f32>;
override FRONT: f32 = 0.0;
struct Hit { col: vec3f, a: f32, t: f32 }
`+m1+`
`+g1+`
`+v1,files:["worlds/eric-ember-havens/havens/world/cloudlayers.wgsl","worlds/eric-ember-havens/havens/world/cloudlayer.wgsl","worlds/eric-ember-havens/havens/world/world.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-ember-havens/havens/world/cloudsky.wgsl","worlds/eric-ember-havens/havens/weather/weather.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/fullscreen.wgsl"],runs:[1,3,4,13,3,29,17,3,84,18,3,87,21,2,9,41,2,31,42,2,36,44,2,39,45,2,42,46,2,44,47,2,49,48,2,54,51,2,60,52,2,72,61,2,83,63,2,87,71,2,105,73,2,149,80,2,157,85,4,9,89,4,14,90,4,16,91,5,10,95,5,16,97,5,31,104,1,9,117,1,24,120,1,28,121,1,31,125,1,36,126,1,39,133,1,47,134,1,50,138,1,58,141,1,62,144,1,66,147,1,71,159,1,84,160,1,86,163,1,90,165,1,95,169,1,100,179,1,112,184,1,118,189,1,124,192,1,128,194,1,136,205,1,148,210,1,154,216,6,2,224,0,17,225,0,19,226,0,22,227,0,24,232,0,30,233,0,32,234,0,34,236,0,38,239,0,43,247,0,52,250,0,56,254,0,61,264,0,72,269,0,78,270,0,80,275,0,86,279,0,93,287,0,102,299,0,115,308,0,129,320,0,143],reflect:{structs:{Frame:ve,World:Pe,CloudSky:Ie,WeatherU:Ee,Layer:Ni,CloudLayers:Pi,FullscreenOut:ht,Hit:f1},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},world:{name:"world",group:0,binding:1,kind:"uniform",type:"World",struct:"World"},cloudSky:{name:"cloudSky",group:3,binding:9,kind:"uniform",type:"CloudSky",struct:"CloudSky"},weatherU:{name:"weatherU",group:3,binding:11,kind:"uniform",type:"WeatherU",struct:"WeatherU"},CL:{name:"CL",group:2,binding:0,kind:"uniform",type:"CloudLayers",struct:"CloudLayers"},skyIrradiance:{name:"skyIrradiance",group:3,binding:5,kind:"storage",type:"array<vec4f,4>",elem:"vec4f",access:"read"},transmittanceLut:{name:"transmittanceLut",group:3,binding:0,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},multiScatLut:{name:"multiScatLut",group:3,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},skyViewLut:{name:"skyViewLut",group:3,binding:2,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},aerialLut:{name:"aerialLut",group:3,binding:3,kind:"texture",type:"texture_3d<f32>",texture:{dim:"3d",sample:"float",multisampled:!1}},shadowMap:{name:"shadowMap",group:3,binding:4,kind:"texture",type:"texture_depth_2d_array",texture:{dim:"2d-array",sample:"depth",multisampled:!1}},heights:{name:"heights",group:3,binding:6,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},terrainShadow:{name:"terrainShadow",group:3,binding:7,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},auroraDome:{name:"auroraDome",group:3,binding:10,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},cloudShadowTex:{name:"cloudShadowTex",group:3,binding:8,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},cloudNoise:{name:"cloudNoise",group:2,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},sceneZ:{name:"sceneZ",group:2,binding:2,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs_fullscreen",stage:"vertex",resources:[],overrides:[]},{name:"fs",stage:"fragment",resources:["frame","sceneZ","CL","cloudNoise","samp_repeat","world","transmittanceLut","samp_linear","skyIrradiance","weatherU","aerialLut"],overrides:["FRONT"],targets:1,targetLocations:[0]},{name:"fsShadow",stage:"fragment",resources:["world","cloudSky","CL","cloudNoise","samp_repeat"],overrides:[],targets:1,targetLocations:[0]}],overrides:{FRONT:{type:"f32"}}}}),x1={name:"Puff",size:64,align:16,fields:[{name:"pos",offset:0,size:12,type:"vec3f"},{name:"r",offset:12,size:4,type:"f32"},{name:"off",offset:16,size:12,type:"vec3f"},{name:"base",offset:28,size:4,type:"f32"},{name:"seed",offset:32,size:4,type:"f32"},{name:"alpha",offset:36,size:4,type:"f32"},{name:"dark",offset:40,size:4,type:"f32"},{name:"kind",offset:44,size:4,type:"f32"},{name:"ax",offset:48,size:16,type:"vec4f"}]},y1={name:"VOut",size:160,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"uv",offset:16,size:8,type:"vec2f"},{name:"wp",offset:32,size:12,type:"vec3f"},{name:"ii",offset:44,size:4,type:"u32"},{name:"vz",offset:48,size:4,type:"f32"},{name:"right",offset:64,size:12,type:"vec3f"},{name:"up",offset:80,size:12,type:"vec3f"},{name:"keyS",offset:96,size:12,type:"vec3f"},{name:"keyD",offset:112,size:12,type:"vec3f"},{name:"amb",offset:128,size:12,type:"vec3f"},{name:"ap",offset:144,size:16,type:"vec4f"}]},w1={name:"SOut",size:48,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"uv",offset:16,size:8,type:"vec2f"},{name:"wp",offset:32,size:12,type:"vec3f"},{name:"ii",offset:44,size:4,type:"u32"}]},ls=`struct Frame {
  viewProj: mat4x4f,
  _p1: mat4x4f,
  _p2: mat4x4f,
  _p3: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f, _p8: f32,
  camFwd: vec3f,
}`,b1=`struct World {
  sunDir: vec3f, _p1: f32,
  _p2: vec3f, _p3: f32,
  wind: vec4f,
  _p5: array<mat4x4f, 4>,
  _p6: vec4f,
  _p7: vec4f,
  site: vec4f,
  haze: vec4f,
  _p10: array<vec4f, 5>,
  _p11: vec4f,
  sunTrue: vec4f,
  moon: vec4f,
  night: vec4f,
  _p15: vec4f, _p16: vec4f, _p17: vec4f,
  aurora0: vec4f,
  aurora1: vec4f,
}`,_1=`struct Puff {
  pos: vec3f, r: f32,
  off: vec3f, base: f32,
  seed: f32, alpha: f32, dark: f32, kind: f32,
  ax: vec4f,
}`,k1=`struct VOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
  @location(1) wp: vec3f,
  @location(2) @interpolate(flat) ii: u32,
  @location(3) vz: f32,
  @location(4) right: vec3f,
  @location(5) up: vec3f,
  @location(6) keyS: vec3f,
  @location(7) keyD: vec3f,
  @location(8) amb: vec3f,
  @location(9) ap: vec4f,
}`,z1=`fn _weft_orig_vs(vi: u32, ii: u32) -> VOut {
  let p = drifted(ii);
  var quad = array<vec2f, 6>(vec2f(-1.0, -1.0), vec2f(1.0, -1.0), vec2f(-1.0, 1.0), vec2f(-1.0, 1.0), vec2f(1.0, -1.0), vec2f(1.0, 1.0));
  let c = quad[vi];
  let toCam = normalize(frame.camPos - p.pos);
  var r = cross(vec3f(0.0, 1.0, 0.0), toCam);
  r = select(normalize(r), vec3f(1.0, 0.0, 0.0), length(r) < 1e-4);
  var u = cross(toCam, r);
  var o: VOut;
  if (p.kind > 1.5) {
    u = vec3f(0.0, 1.0, 0.0);
    o.wp = p.pos + r * c.x * p.r + u * (c.y - 1.0) * 0.5 * p.off.x;
  } else if (p.kind > 0.5) {
    o.wp = p.pos + (r * c.x + u * c.y) * p.r;
  } else {
    let a = p.seed * TAU;
    let ca = cos(a); let sa = sin(a);
    let r2 = r * ca + u * sa;
    u = -r * sa + u * ca;
    r = r2;
    o.wp = p.pos + (r * c.x + u * c.y) * p.r;
  }
  o.pos = frame.viewProj * vec4f(o.wp, 1.0);
  o.uv = c;
  o.ii = ii;
  o.vz = dot(o.wp - frame.camPos, frame.camFwd);
  o.right = r; o.up = u;
  let over = decksOver(p.pos, -1);
  let K = keyAt(p.pos);
  o.keyS = K * over.x;
  o.keyD = K * (over.y - over.x);
  let shapeN = select(vec3f(0.0, 1.0, 0.0), normalize(p.off + vec3f(0.0, 0.35, 0.0)), p.kind < 0.5);
  let clearUp = max(vec3f(0.0), skyIrradiance[0].rgb + skyIrradiance[1].rgb) * world.haze.z;
  o.amb = max(skyAmbient(normalize(shapeN + vec3f(0.0, 0.8, 0.0))), clearUp * 0.3) + flashGlow(p.pos);
  o.ap = aerial(select(p.pos, o.wp, p.kind > 1.5));
  return o;
}`,M1=`fn puffColor(p: Puff, i: VOut, z: vec4f) -> vec4f {
  let r = length(i.uv);
  if (r > 1.0) { return vec4f(0.0); }
  let s = vec2f(p.seed * 0.41, p.seed * 0.73);
  let n = noiseAt(i.uv * 0.42 + s).r;
  let n2 = noiseAt(i.uv * 0.29 + s.yx * 1.3 + 0.5).b;
  let m = smoothstep(1.0, 0.4, r + (n - 0.5) * 0.75 + (n2 - 0.5) * 0.3 * r) * (0.82 + 0.18 * n) * smoothstep(1.0, 0.8, r);
  if (m < 0.004) { return vec4f(0.0); }
  var baseK = smoothstep(p.base - 1.0, p.base + p.r * 0.3, i.wp.y);
  if (p.ax.x > 0.0) { baseK *= 1.0 - smoothstep(p.ax.x - p.r * 0.25, p.ax.x + 1.0, i.wp.y); }
  let soft = dot(saturate((z - vec4f(i.vz)) / max(p.r * 0.5, 1.0)), vec4f(0.25));
  let near = sat((i.vz - p.r * 0.25) / max(p.r * 1.2, 1.0));
  let a = m * 0.96 * baseK * soft * near * p.alpha;
  if (a < 0.002) { return vec4f(0.0); }
  let toCam = normalize(frame.camPos - i.wp);
  let zz = sqrt(max(1.0 - r * r, 0.0));
  let nb = normalize(i.right * (i.uv.x + (n - 0.5) * 0.5) + i.up * (i.uv.y + (n - 0.5) * 0.5) + toCam * (zz + 0.15));
  let shapeN = normalize(p.off + vec3f(0.0, 0.35, 0.0));
  let N = normalize(nb * 0.55 + shapeN);
  let L = world.sunDir;
  let toward = dot(normalize(p.off + vec3f(0.0, 0.05, 0.0)), L);
  let open = sat(0.3 + 0.65 * toward + 0.55 * p.off.y);
  let deep = p.dark * (1.0 - sat(p.off.y * 1.6)) * sat(0.25 - N.y * 0.9);
  let shade = mix(0.28, 1.0, open * open) * (1.0 - p.dark * (1.0 - open) * 0.8) * (1.0 - 0.8 * deep);
  let lit = sat((dot(N, L) + 0.35) / 1.35) * shade * (0.78 + 0.4 * n2);
  let S = i.keyS;
  let amb = i.amb * mix(0.62, 1.1, sat(p.off.y * 1.4 + 0.15)) * (0.88 + 0.2 * n2) * (1.0 - 0.45 * p.dark * (1.0 - sat(p.off.y))) * (1.0 - 0.5 * deep);
  let mu = dot(-toCam, L);
  let rim = hg(mu, 0.6) * (pow(1.0 - m, 1.2) * 1.6 + 0.22) * (1.0 - 0.6 * p.dark) + hg(mu, 0.2) * 0.1;
  let hk = p.base / 1200.0;
  let city = vec3f(1.0, 0.6, 0.34) * CL.misc.x * world.sunTrue.w * (1.0 - sat(p.off.y)) * 0.5 / (1.0 + hk * hk);
  let ambK = PI * 0.5 * (1.0 - 0.35 * p.dark * (1.0 - open));
  var col = 0.94 * cloudPaint(S * (lit * (0.42 + 0.1 * p.dark) + 0.07) + S * rim * 0.37, i.keyD * 0.2 * shade + amb * ambK) + city;
  col = col * i.ap.a + i.ap.rgb;
  return vec4f(col * a, a);
}`,S1=`fn lensColor(p: Puff, i: VOut, z: vec4f) -> vec4f {
  let ro = frame.camPos;
  let rd = normalize(i.wp - ro);
  let cs = p.ax.x; let sn = p.ax.y;
  let q = vec3f(cs * (ro.x - p.pos.x) + sn * (ro.z - p.pos.z), ro.y - p.pos.y, -sn * (ro.x - p.pos.x) + cs * (ro.z - p.pos.z)) / p.off;
  let d = vec3f(cs * rd.x + sn * rd.z, rd.y, -sn * rd.x + cs * rd.z) / p.off;
  let A = dot(d, d); let B = dot(q, d); let C = dot(q, q) - 1.0;
  let disc = B * B - A * C;
  if (disc <= 0.0) { return vec4f(0.0); }
  let sq = sqrt(disc);
  let t1 = (-B + sq) / A;
  if (t1 <= 0.0) { return vec4f(0.0); }
  let ta = max((-B - sq) / A, 0.0);
  let zr = z / max(dot(rd, frame.camFwd), 1e-4);
  let chord = clamp(min(vec4f(t1), zr) - ta, vec4f(0.0), vec4f(t1 - ta));
  let mid = q + d * (0.5 * (ta + t1));
  let wob = noiseAt(vec2f(mid.x * 0.16 + p.seed, mid.z * 0.5 + p.seed * 2.0));
  let core = sat(1.0 - dot(mid, mid) * (0.85 + 0.35 * wob.r));
  let band = 0.75 + 0.25 * sin(mid.y * 7.0 + p.seed * 40.0 + wob.b * 3.0);
  let streak = noiseAt(vec2f(mid.z * 0.08 + p.seed, mid.x * 0.6)).a;
  let sigma = p.ax.z / (2.0 * p.off.y) * (0.03 + 1.4 * pow(core, 1.5)) * band * (0.65 + 0.7 * streak);
  let a4 = 1.0 - exp(-sigma * chord);
  let a = dot(a4, vec4f(0.25)) * p.alpha;
  if (a < 0.002) { return vec4f(0.0); }
  let e = q + d * ta;
  let nl = e / p.off;
  let N = normalize(vec3f(cs * nl.x - sn * nl.z, nl.y, sn * nl.x + cs * nl.z));
  let L = world.sunDir;
  let tauV = p.ax.z * sqrt(max(1.0 - e.x * e.x - e.z * e.z, 0.0)) * (0.3 + 0.7 * core);
  let R = 0.113 * tauV / (1.0 + 0.113 * tauV);
  let muS = max(L.y, 0.03);
  let under = max(1.0 - R - exp(-0.28 * tauV / muS), 0.0) * muS * 1.5 * (0.8 + 0.4 * streak);
  let side = sat(dot(N, L) * 0.6 + 0.4);
  let lit = mix(side, under, sat(-N.y * 1.6));
  let S = i.keyS + i.keyD;
  let mu = dot(rd, L);
  let tauMid = sigma * (t1 - ta);
  let rim = hg(mu, 0.65) * exp(-tauMid * 0.35) * 1.4 + hg(mu, 0.2) * 0.08;
  var col = 0.95 * cloudPaint(S * (lit * 0.42 + 0.06) + S * rim * 0.37, i.amb * PI * 0.5 * (0.6 + 0.4 * N.y));
  col = col * i.ap.a + i.ap.rgb;
  return vec4f(col * a, a);
}`,A1=`fn virgaColor(p: Puff, i: VOut, z: vec4f) -> vec4f {
  let v = (1.0 - i.uv.y) * 0.5;
  let x = i.uv.x;
  let streak = noiseAt(vec2f(v * 0.12 + p.seed, x * 0.55 + p.seed * 3.0)).a;
  let fall = smoothstep(0.0, 0.15, v) * (1.0 - smoothstep(0.25, 1.0, v + (streak - 0.5) * 0.35));
  let soft = dot(saturate((z - vec4f(i.vz)) / max(p.r * 0.5, 1.0)), vec4f(0.25));
  let side = 1.0 - smoothstep(0.55, 0.9, abs(normalize(frame.camPos - i.wp).y));
  let a = pow(max(1.0 - x * x, 0.0), 2.0) * fall * (0.45 + 0.6 * streak) * 0.24 * p.alpha * soft * side;
  if (a < 0.002) { return vec4f(0.0); }
  let L = world.sunDir;
  let toCam = normalize(frame.camPos - i.wp);
  let S = i.keyS + i.keyD;
  var col = cloudPaint(S * (0.05 + 0.5 * hg(dot(-toCam, L), 0.55)), i.amb * PI * 0.45) * (1.0 - 0.45 * p.dark);
  col = col * i.ap.a + i.ap.rgb;
  return vec4f(col * a, a);
}`,L1=`@fragment fn fs(i: VOut) -> @location(0) vec4f {
  let p = drifted(i.ii);
  let z = textureLoad(sceneZ, vec2i(i.pos.xy), 0);
  var o: vec4f;
  if (p.kind > 1.5) { o = virgaColor(p, i, z); } else if (p.kind > 0.5) { o = lensColor(p, i, z); } else { o = puffColor(p, i, z); }
  if (o.a < 0.002) { discard; }
  return o;
}`,T1=`struct SOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
  @location(1) wp: vec3f,
  @location(2) @interpolate(flat) ii: u32,
}`,C1=`fn _weft_orig_vsShadow(vi: u32, ii: u32) -> SOut {
  let p = drifted(ii);
  var quad = array<vec2f, 6>(vec2f(-1.0, -1.0), vec2f(1.0, -1.0), vec2f(-1.0, 1.0), vec2f(-1.0, 1.0), vec2f(1.0, -1.0), vec2f(1.0, 1.0));
  let c = quad[vi];
  var o: SOut;
  let e1 = cloudSky.e1.xyz; let e2 = cloudSky.e2.xyz;
  let r = select(p.r * 0.8, p.r, p.kind > 0.5);
  o.wp = p.pos + (e1 * c.x + e2 * c.y) * r;
  let u = (dot(o.wp, e1) - cloudSky.e1.w) / cloudSky.map.x * 2.0;
  let v = (dot(o.wp, e2) - cloudSky.e2.w) / cloudSky.map.x * 2.0;
  o.pos = select(vec4f(u, v, 0.5, 1.0), vec4f(2.0, 2.0, 0.5, 1.0), p.kind > 1.5);
  o.uv = c;
  o.ii = ii;
  return o;
}`,N1=`@fragment fn fsShadow(i: SOut) -> @location(0) vec4f {
  let p = drifted(i.ii);
  var t = 1.0;
  var low = p.pos.y - p.r * 0.6;
  if (p.kind > 0.5) {
    let L = world.sunDir;
    let cs = p.ax.x; let sn = p.ax.y;
    let q = vec3f(cs * (i.wp.x - p.pos.x) + sn * (i.wp.z - p.pos.z), i.wp.y - p.pos.y, -sn * (i.wp.x - p.pos.x) + cs * (i.wp.z - p.pos.z)) / p.off;
    let d = vec3f(cs * L.x + sn * L.z, L.y, -sn * L.x + cs * L.z) / p.off;
    let A = dot(d, d); let B = dot(q, d); let C = dot(q, q) - 1.0;
    let disc = B * B - A * C;
    if (disc <= 0.0) { discard; }
    let chord = 2.0 * sqrt(disc) / A;
    t = exp(-0.28 * p.ax.z / (2.0 * p.off.y) * chord * p.alpha);
    low = p.pos.y - p.off.y;
  } else {
    let r = length(i.uv);
    if (r > 1.0) { discard; }
    t = 1.0 - smoothstep(1.0, 0.25, r) * 0.82 * p.alpha * select(1.0, 1.15, p.dark > 0.5);
  }
  return vec4f(t, t, t, low);
}`,Ui="@vertex fn vsShadow(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> SOut { var _wo = _weft_orig_vsShadow(vi, ii); _wo.pos = _weft_ibias(_wo.pos, ii); return _wo; }",Go=ce({id:"worlds/eric-ember-havens/havens/world/cloudpuffs.wgsl",label:"cloudpuffs",code:ls+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(2) var samp_linear: sampler;
@group(0) @binding(3) var samp_repeat: sampler;
`+b1+`
@group(0) @binding(1) var<uniform> world: World;
@group(3) @binding(0) var transmittanceLut: texture_2d<f32>;
@group(3) @binding(3) var aerialLut: texture_3d<f32>;
@group(3) @binding(5) var<storage, read> skyIrradiance: array<vec4f, 4>;
@group(3) @binding(10) var auroraDome: texture_2d<f32>;
const PI = 3.14159265359;
const R_BOTTOM = 6360.0;
const R_TOP = 6460.0;
const AP_MAX_KM = 128.0;
fn altitudeKm(p: vec3f) -> f32 { return world.site.x + p.y * 0.001; }
`+Xe+`
`+tt+`
const MOON_TINT = vec3f(0.46, 0.66, 1.55);
fn keyTint() -> vec3f { return mix(vec3f(1.0), MOON_TINT, world.moon.z); }
`+bt+`
`+Ot+`
`+Rt+`
`+Ut+`
struct CloudSky {
  e1: vec4f,
  e2: vec4f,
  map: vec4f,
  dome: vec4f,
}
@group(3) @binding(9) var<uniform> cloudSky: CloudSky;
`+Ft+`
struct WeatherU {
  _p0: vec4f,
  flash: vec4f,
  flashC: vec4f,
  flashL: vec4f,
}
@group(3) @binding(11) var<uniform> weatherU: WeatherU;
`+Dt+`
`+mo+`
struct Layer {
  a: vec4f,
  b: vec4f,
  c: vec4f,
  d: vec4f,
}
struct CloudLayers {
  L: array<Layer, 4>,
  wind: vec4f,
  misc: vec4f,
  paint: vec4f,
  belly: vec4f,
}
fn cloudPaint(lit: vec3f, shade: vec3f) -> vec3f { return lit * CL.paint.x + shade * CL.belly.rgb * CL.paint.y; }
@group(2) @binding(0) var<uniform> CL: CloudLayers;
@group(2) @binding(1) var cloudNoise: texture_2d<f32>;
const EARTH_M = 6371000.0;
fn windFrame(xz: vec2f) -> vec2f {
  let w = CL.wind.xy;
  return vec2f(dot(xz, w), w.x * xz.y - w.y * xz.x);
}
fn hg(c: f32, g: f32) -> f32 { return (1.0 - g * g) / (4.0 * PI * pow(max(1.0 + g * g - 2.0 * g * c, 1e-4), 1.5)); }
`+Ii+`
fn layerOn(k: i32) -> bool { return CL.L[k].a.z > 0.001 && CL.L[k].a.w > 0.0; }
`+Ei+`
`+Oi+`
`+Ri+`
`+_1+`
@group(2) @binding(2) var sceneZ: texture_2d<f32>;
@group(2) @binding(3) var<storage, read> puffs: array<Puff>;
`+k1+`
const TAU = 6.2831853;
fn sat(x: f32) -> f32 { return clamp(x, 0.0, 1.0); }
fn drifted(i: u32) -> Puff {
  var p = puffs[i];
  p.pos += vec3f(CL.wind.z, 0.0, CL.wind.w) * p.ax.w;
  return p;
}
`+z1+`
fn noiseAt(uv: vec2f) -> vec4f { return textureSampleLevel(cloudNoise, samp_repeat, uv, 0.0); }
`+M1+`
`+S1+`
`+A1+`
`+L1+`
`+T1+`
`+C1+`
`+N1+`
override WEFT_INST_BIAS: f32 = 0.0;
`+Et+`
`+Bs+`
`+Ui,files:["worlds/eric-ember-havens/havens/world/cloudpuffs.wgsl","worlds/eric-ember-havens/havens/world/cloudlayer.wgsl","worlds/eric-ember-havens/havens/world/world.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-ember-havens/havens/world/cloudsky.wgsl","worlds/eric-ember-havens/havens/weather/weather.wgsl"],runs:[1,3,4,11,3,29,15,2,9,32,2,36,34,2,39,35,2,42,36,2,44,37,2,47,38,2,49,39,2,54,42,2,60,43,2,72,52,2,83,54,2,87,62,2,105,64,2,115,68,2,124,78,2,137,88,2,149,95,2,157,100,4,9,106,4,16,107,4,39,111,4,44,113,4,47,116,5,10,121,5,16,123,5,19,128,5,31,135,1,9,148,1,24,151,1,28,152,1,31,156,1,36,157,1,39,164,1,47,165,1,50,169,1,58,172,1,62,175,1,66,178,1,71,190,1,84,191,1,86,194,1,90,196,1,136,207,1,148,212,1,154,218,0,15,221,0,19,223,0,22,226,0,26,239,0,40,241,0,44,246,0,50,256,0,61,261,0,67,273,0,80,283,0,91,284,0,93,287,0,97,290,0,101,292,0,104,294,0,107,298,0,112,304,0,119,306,0,122,309,0,126,310,0,128,311,0,130,313,0,133,315,0,136,316,0,138,320,0,143,335,0,159,336,0,162,344,0,171,348,0,177,362,0,192,368,0,199,378,0,210,386,0,220,392,0,227,398,0,234,407,0,244,412,0,250,429,0,268],reflect:{structs:{Frame:ve,World:Pe,CloudSky:Ie,WeatherU:Ee,Layer:Ni,CloudLayers:Pi,Puff:x1,VOut:y1,SOut:w1},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},world:{name:"world",group:0,binding:1,kind:"uniform",type:"World",struct:"World"},cloudSky:{name:"cloudSky",group:3,binding:9,kind:"uniform",type:"CloudSky",struct:"CloudSky"},weatherU:{name:"weatherU",group:3,binding:11,kind:"uniform",type:"WeatherU",struct:"WeatherU"},CL:{name:"CL",group:2,binding:0,kind:"uniform",type:"CloudLayers",struct:"CloudLayers"},skyIrradiance:{name:"skyIrradiance",group:3,binding:5,kind:"storage",type:"array<vec4f,4>",elem:"vec4f",access:"read"},puffs:{name:"puffs",group:2,binding:3,kind:"storage",type:"array<Puff,0>",elemStruct:"Puff",access:"read"},transmittanceLut:{name:"transmittanceLut",group:3,binding:0,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},multiScatLut:{name:"multiScatLut",group:3,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},skyViewLut:{name:"skyViewLut",group:3,binding:2,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},aerialLut:{name:"aerialLut",group:3,binding:3,kind:"texture",type:"texture_3d<f32>",texture:{dim:"3d",sample:"float",multisampled:!1}},shadowMap:{name:"shadowMap",group:3,binding:4,kind:"texture",type:"texture_depth_2d_array",texture:{dim:"2d-array",sample:"depth",multisampled:!1}},heights:{name:"heights",group:3,binding:6,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},terrainShadow:{name:"terrainShadow",group:3,binding:7,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},auroraDome:{name:"auroraDome",group:3,binding:10,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},cloudShadowTex:{name:"cloudShadowTex",group:3,binding:8,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},cloudNoise:{name:"cloudNoise",group:2,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},sceneZ:{name:"sceneZ",group:2,binding:2,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs",stage:"vertex",resources:["puffs","CL","frame","world","cloudNoise","samp_repeat","transmittanceLut","samp_linear","skyIrradiance","cloudSky","auroraDome","weatherU","aerialLut"],overrides:["WEFT_INST_BIAS"]},{name:"vsShadow",stage:"vertex",resources:["puffs","CL","cloudSky"],overrides:["WEFT_INST_BIAS"]},{name:"fs",stage:"fragment",resources:["puffs","CL","sceneZ","cloudNoise","samp_repeat","frame","world"],overrides:[],targets:1,targetLocations:[0]},{name:"fsShadow",stage:"fragment",resources:["puffs","CL","world"],overrides:[],targets:1,targetLocations:[0]}],overrides:{WEFT_INST_BIAS:{type:"f32"}}}}),P1=`fn h2(p: vec2u) -> f32 {
  var x = p.x * 1664525u + p.y * 1013904223u + 374761393u;
  x ^= x >> 16u; x *= 0x7feb352du; x ^= x >> 15u; x *= 0x846ca68bu; x ^= x >> 16u;
  return f32(x) / 4294967296.0;
}`,I1=`fn gnoise(uv: vec2f, period: vec2i, salt: u32) -> f32 {
  let p = uv * vec2f(period);
  let i = vec2i(floor(p));
  let f = fract(p);
  let u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  var s = array<f32, 4>();
  for (var k = 0; k < 4; k++) {
    let o = vec2i(k & 1, k >> 1u);
    let c = wrapCell(i + o, period);
    let a = h2(c + vec2u(salt * 131u, salt * 71u)) * 6.2831853;
    s[k] = dot(vec2f(cos(a), sin(a)), f - vec2f(o));
  }
  return mix(mix(s[0], s[1], u.x), mix(s[2], s[3], u.x), u.y) * 0.7071 + 0.5;
}`,E1=`fn fbm(uv: vec2f, period: vec2i, octaves: i32, salt: u32) -> f32 {
  var a = 0.5; var s = 0.0; var w = 0.0; var per = period;
  for (var o = 0; o < octaves; o++) {
    s += a * gnoise(uv, per, salt + u32(o));
    w += a; a *= 0.5; per *= 2;
  }
  return s / w;
}`,O1=`fn worley(uv: vec2f, period: i32, salt: u32) -> f32 {
  let p = uv * f32(period);
  let i = vec2i(floor(p));
  let f = fract(p);
  var d = 1e9;
  for (var y = -1; y <= 1; y++) {
    for (var x = -1; x <= 1; x++) {
      let o = vec2i(x, y);
      let c = wrapCell(i + o, vec2i(period));
      let fp = vec2f(h2(c + vec2u(salt * 31u, 7u)), h2(c + vec2u(11u, salt * 17u)));
      d = min(d, length(vec2f(o) + fp - f));
    }
  }
  return 1.0 - saturate(d);
}`,R1=`@compute @workgroup_size(8, 8) fn bake(@builtin(global_invocation_id) id: vec3u) {
  if (any(id.xy >= vec2u(SIZE))) { return; }
  let uv = (vec2f(id.xy) + 0.5) / f32(SIZE);
  let billow = fbm(uv, vec2i(4), 6, 1u);
  let cells = worley(uv, 6, 3u) * 0.6 + worley(uv, 12, 5u) * 0.28 + worley(uv, 24, 9u) * 0.12;
  let detail = fbm(uv, vec2i(16), 4, 21u);
  let warp = vec2f(0.0, (billow - 0.5) * 0.06);
  let fibre = fbm(uv + warp, vec2i(2, 16), 5, 41u);
  let stretch = vec4f(
    smoothstep(0.28, 0.72, billow),
    smoothstep(0.3, 0.85, cells),
    smoothstep(0.25, 0.75, detail),
    smoothstep(0.3, 0.7, fibre));
  textureStore(noiseOut, id.xy, stretch);
}`,U1=ce({id:"worlds/eric-ember-havens/havens/world/cloudnoise.wgsl",label:"cloudnoise",code:`@group(2) @binding(0) var noiseOut: texture_storage_2d<rgba8unorm, write>;
const SIZE = 512u;
`+P1+`
fn wrapCell(i: vec2i, period: vec2i) -> vec2u { return vec2u(((i % period) + period) % period); }
`+I1+`
`+E1+`
`+O1+`
`+R1,files:["worlds/eric-ember-havens/havens/world/cloudnoise.wgsl"],runs:[1,0,8,2,0,10,3,0,12,9,0,20,23,0,35,31,0,45,46,0,61,52,0,68],reflect:{structs:{},bindings:{noiseOut:{name:"noiseOut",group:2,binding:0,kind:"storageTexture",type:"texture_storage_2d<rgba8unorm>",access:"write",format:"rgba8unorm",texture:{dim:"2d",sample:"float",multisampled:!1}}},entries:[{name:"bake",stage:"compute",resources:["noiseOut"],overrides:[],workgroupSize:[8,8,1]}],overrides:{}}}),Fi=["clear","fair cumulus","towering cumulus","thunderstorm","stratocumulus","altocumulus","cirrus","chinook","overcast","altostratus"],jo=[[34,22,0,0,2,18,18,4,0,2],[32,24,0,0,2,18,18,4,0,2],[30,28,2,0,2,18,16,3,0,1],[30,30,4,0,1,18,14,2,0,1],[30,32,6,1,1,16,12,1,0,1],[30,34,8,2,1,14,10,0,0,1],[26,34,12,4,1,14,8,0,0,1],[26,34,12,4,1,14,8,0,0,1],[30,34,6,1,1,16,10,0,0,1],[32,28,2,0,2,18,14,2,0,2],[34,24,0,0,2,18,16,4,0,2],[34,22,0,0,2,18,18,4,0,2]];function Zn(a){let e=a>>>0;return()=>{e=e+1831565813>>>0;let n=e;return n=Math.imul(n^n>>>15,n|1),n^=n+Math.imul(n^n>>>7,n|61),((n^n>>>14)>>>0)/4294967296}}const Aa=(a,e,n)=>(Math.imul(a,2654435761)^Math.imul(e+1,40503)^Math.imul(n+7,83492791))>>>0;function F1(a,e,n=0){const t=Zn(Aa(a,e,n)^625341585);return D1(a,t()<.33?e-1:e,n)}function D1(a,e,n){const t=(e/365*12-.5+12)%12,s=Math.floor(t),r=t-s,o=jo[s].map((l,c)=>l*(1-r)+jo[(s+1)%12][c]*r);let i=Zn(Aa(a,e,n))()*o.reduce((l,c)=>l+c,0);for(let l=0;l<o.length;l++)if(i-=o[l],i<=0)return Fi[l];return"clear"}const W1=a=>.5-.5*Math.cos((a-15)/365*Math.PI*2);function H1(a,e,n){const t=Zn(e^2654435769),s=(c,f)=>c+(f-c)*t(),r=W1(n),o={kind:a,low:null,mid:null,high:null,wave:null,cumulus:null,storms:null,lenses:null,wind:s(6,13),windFrom:s(245,300),brightness:.5},i=c=>({cover:c,base:s(6500,9e3),thick:s(300,700),tau:s(.08,.35),scale:s(1e4,16e3),lumpy:0,streak:1,halo:0}),l=1500+900*r+s(-200,250);switch(a){case"clear":break;case"fair cumulus":o.cumulus={cover:s(.45,.85),base:l,size:s(900,1600),tall:s(.45,.75),start:s(10.3,11.8),end:s(18.6,19.8),plateau:s(.5,.85),virga:0,dark:.1},t()<.35&&(o.high=i(s(.15,.4))),o.brightness=.55;break;case"towering cumulus":o.cumulus={cover:s(.4,.7),base:l,size:s(1300,2200),tall:s(.9,1.5),start:s(10.2,11.4),end:s(18.5,20),plateau:s(.55,.9),virga:s(.1,.3),dark:.3},t()<.3&&(o.mid={cover:s(.2,.4),base:s(3600,4800),thick:250,tau:s(1.5,3.5),scale:s(2600,3800),lumpy:1,streak:0,halo:0}),o.brightness=.45;break;case"thunderstorm":o.cumulus={cover:s(.5,.85),base:l,size:s(1e3,1600),tall:s(.8,1.4),start:s(10.2,11.2),end:s(19,21),plateau:s(.6,.9),virga:s(.15,.35),dark:.35},o.storms={count:Math.round(s(2,4.6)),base:l-150,top:s(8500,10500),start:s(13,14.5),end:s(19.5,22)},o.high={...i(s(.2,.45)),base:s(8e3,9500)},o.wind=s(7,12),o.brightness=.35;break;case"stratocumulus":o.low={cover:s(.6,.95),base:s(800,1700),thick:s(450,800),tau:s(8,16),scale:s(9e3,14e3),lumpy:s(.75,1),streak:0,halo:0},o.brightness=.32;break;case"altocumulus":o.mid={cover:s(.3,.55),base:s(3200,5200),thick:s(150,300),tau:s(2,5),scale:s(3500,6e3),lumpy:1,streak:s(0,.25),halo:0},t()<.4&&(o.high=i(s(.2,.5))),o.brightness=.55;break;case"cirrus":o.high=i(s(.3,.75)),t()<.3&&(o.high.halo=s(.5,1)),o.wind=s(15,35),o.brightness=.85;break;case"chinook":o.lenses={count:Math.round(s(2,5.4)),base:s(3200,5600)},o.wave={cover:s(.85,1),base:s(3600,4600),thick:s(500,900),tau:s(5,10),scale:s(14e3,22e3),lumpy:s(.2,.45),streak:s(.25,.5),halo:0,band:[s(-3160,3340),s(900,2200)]},t()<.5&&(o.high=i(s(.2,.45))),o.wind=s(20,32),o.windFrom=s(260,290),o.brightness=.6;break;case"overcast":o.low={cover:1,base:s(250,1e3),thick:s(800,1500),tau:s(16,32),scale:s(1e4,16e3),lumpy:s(.2,.4),streak:0,halo:0},o.wind=s(3,8),o.windFrom=s(40,100),o.brightness=.26;break;case"altostratus":o.mid={cover:s(.9,1),base:s(3500,5e3),thick:1e3,tau:s(2.5,5.5),scale:s(16e3,24e3),lumpy:s(.05,.2),streak:s(0,.3),halo:0},t()<.3&&(o.low={cover:s(.25,.5),base:s(1e3,1800),thick:400,tau:s(3,6),scale:s(9e3,14e3),lumpy:.85,streak:0,halo:0}),o.brightness=.42;break}return o}const te=Math.PI/180;function xo(a,e,n,t){let s=a,r=e;r<=2&&(s-=1,r+=12);const o=Math.floor(s/100),i=2-o+Math.floor(o/4);return Math.floor(365.25*(s+4716))+Math.floor(30.6001*(r+1))+n+t/24+i-1524.5}function q1(a,e,n,t,s){const o=(xo(e,n,t,s-a.utcOffset)-2451545)/36525,i=(280.46646+o*(36000.76983+o*3032e-7))%360,l=357.52911+o*(35999.05029-1537e-7*o),c=.016708634-o*(42037e-9+1267e-10*o),f=Math.sin(l*te)*(1.914602-o*(.004817+14e-6*o))+Math.sin(2*l*te)*(.019993-101e-6*o)+Math.sin(3*l*te)*289e-6,d=i+f,u=125.04-1934.136*o,h=d-.00569-.00478*Math.sin(u*te),m=23+(26+(21.448-o*(46.815+o*(59e-5-o*.001813)))/60)/60+.00256*Math.cos(u*te),g=Math.asin(Math.sin(m*te)*Math.sin(h*te)),v=Math.tan(m/2*te)**2,y=4/te*(v*Math.sin(2*i*te)-2*c*Math.sin(l*te)+4*c*v*Math.sin(l*te)*Math.cos(2*i*te)-.5*v*v*Math.sin(4*i*te)-1.25*c*c*Math.sin(2*l*te)),w=((s-a.utcOffset)*60+y+4*a.longitude)%1440,b=(w/4<0?w/4+180:w/4-180)*te,x=a.latitude*te,M=Math.sin(x)*Math.sin(g)+Math.cos(x)*Math.cos(g)*Math.cos(b),z=Math.acos(Math.max(-1,Math.min(1,M)));let A=Math.acos(Math.max(-1,Math.min(1,(Math.sin(x)*Math.cos(z)-Math.sin(g))/(Math.cos(x)*Math.sin(z)))));A=b>0?A+Math.PI:Math.PI-A;const k=(Math.PI/2-z)/te,S=B1(k),L=(k+S)*te;return{dir:[Math.cos(L)*Math.sin(A),Math.sin(L),-Math.cos(L)*Math.cos(A)],altitude:k+S,azimuth:A/te}}function B1(a){const e=t=>1.02/Math.tan((t+10.3/(t+5.11))*te)/60;if(a>=-1)return e(a);const n=(a+4)/3;return n<=0?0:.6466*(3*n*n-2*n*n*n-.7777*(n*n*n-n*n))}function $1(a,e,n,t,s){const r=xo(e,n,t,s-a.utcOffset),o=r-24515435e-1,i=me=>(me%360+360)%360,l=i(125.1228-.0529538083*o)*te,c=5.1454*te,f=i(318.0634+.1643573223*o)*te,d=60.2666,u=.0549,h=i(115.3654+13.0649929509*o)*te;let p=h+u*Math.sin(h)*(1+u*Math.cos(h));for(let me=0;me<5;me++)p-=(p-u*Math.sin(p)-h)/(1-u*Math.cos(p));const m=d*(Math.cos(p)-u),g=d*Math.sqrt(1-u*u)*Math.sin(p),v=Math.atan2(g,m),y=Math.hypot(m,g),w=y*(Math.cos(l)*Math.cos(v+f)-Math.sin(l)*Math.sin(v+f)*Math.cos(c)),b=y*(Math.sin(l)*Math.cos(v+f)+Math.cos(l)*Math.sin(v+f)*Math.cos(c)),x=y*Math.sin(v+f)*Math.sin(c),M=Math.atan2(b,w),z=Math.atan2(x,Math.hypot(w,b)),A=(23.4393-3563e-10*o)*te,_=Math.cos(M)*Math.cos(z),k=Math.sin(M)*Math.cos(z),S=Math.sin(z),L=Math.atan2(k*Math.cos(A)-S*Math.sin(A),_),T=Math.asin(k*Math.sin(A)+S*Math.cos(A)),P=(r-2451545)/36525,O=(i(280.46061837+360.98564736629*(r-2451545)+387933e-9*P*P)+a.longitude)*te-L,U=a.latitude*te,V=Math.asin(Math.sin(T)*Math.sin(U)+Math.cos(T)*Math.cos(U)*Math.cos(O)),F=Math.atan2(-Math.sin(O)*Math.cos(T),Math.cos(U)*Math.sin(T)-Math.sin(U)*Math.cos(T)*Math.cos(O)),j=i(356.047+.9856002585*o)*te,J=i(282.9404+470935e-10*o)*te,K=Math.acos(Math.cos(M-(j+J))*Math.cos(z));return{dir:[Math.cos(V)*Math.sin(F),Math.sin(V),-Math.cos(V)*Math.cos(F)],illum:(1-Math.cos(K))/2}}function V1(a,e,n,t,s){const r=xo(e,n,t,s-a.utcOffset),o=(r-2451545)/36525;return((280.46061837+360.98564736629*(r-2451545)+387933e-9*o*o+a.longitude)%360+360)%360}function G1(a,e,n,t,s){const r=V1(a,e,n,t,s),o=a.latitude*te,i=(l,c)=>{const f=(r-l)*te,d=c*te,u=Math.asin(Math.sin(d)*Math.sin(o)+Math.cos(d)*Math.cos(o)*Math.cos(f)),h=Math.atan2(-Math.sin(f)*Math.cos(d),Math.cos(o)*Math.sin(d)-Math.sin(o)*Math.cos(d)*Math.cos(f));return[Math.cos(u)*Math.sin(h),Math.sin(u),-Math.cos(u)*Math.cos(h),0]};return[i(0,0),i(90,0),i(0,90)]}function j1(a,e,n){return Math.round((Date.UTC(a,e-1,n)-Date.UTC(a,0,1))/864e5)}function Di(a,e){const n=new Date(Date.UTC(a,0,1)+Math.floor(e)*864e5);return{month:n.getUTCMonth()+1,day:n.getUTCDate()}}const K1=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];function Z1(a,e){const n=Di(a,e);return`${K1[n.month-1]} ${n.day}`}function Vn(a){return Math.floor(a.day??a.doy)}const Wi=.12;function Y1(a,e){if(a.hourSpeed){for(a.hour+=a.hourSpeed*e;a.hour>=24;)a.hour-=24,a.doy+=1;for(;a.hour<0;)a.hour+=24,a.doy-=1}a.daySpeed&&(a.doy+=a.daySpeed*e),a.doy=(a.doy%365+365)%365}function Ko(a,e){const{month:n,day:t}=Di(a.year,Vn(a)),s=q1(e,a.year,n,t,a.hour),r=$1(e,a.year,n,t,a.hour),o=G1(e,a.year,n,t,a.hour),i=Zs(-.03,-.2,s.dir[1]),l=Wi*Math.pow(r.illum,3),c=l*Zs(-.04,.06,r.dir[1]),f=l*(1-Zs(2,6,s.altitude)),u=s.altitude>-4?{dir:s.dir,scale:1,moon:!1}:{dir:r.dir,scale:Math.max(c*Zs(-4,-9,s.altitude),1e-6),moon:!0};return{month:n,day:t,utcOffset:e.utcOffset,sun:s,moon:r,moonSky:f,key:u,night:i,eq:o}}function Zs(a,e,n){const t=Math.max(0,Math.min(1,(n-a)/(e-a)));return t*t*(3-2*t)}const X1={teal:{r:.08,g:.75,b:.53},green:{r:.12,g:.95,b:.36},violet:{r:.27,g:.11,b:.75},crown:{r:.66,g:.15,b:.69},hem:{r:.95,g:.3,b:.8}},Q1={teal:{r:.1,g:1,b:.3},green:{r:.1,g:1,b:.3},violet:{r:.55,g:.16,b:1},crown:{r:1,g:.07,b:.14},hem:{r:1,g:.2,b:.55}},Vt={intensity:1.2,frequency:1,day:.4,reach:.62,height:1,speed:1,surges:1,rays:.4,folds:1.35,thickness:48,...X1},sr={"every night":Vt,"havens storm":{...Vt,intensity:1.6,day:.5,reach:.86,height:1.15,speed:1.15,surges:1.6,rays:.7,folds:1.6,thickness:34},emerald:{...Vt,intensity:1.35,reach:.72,height:1.2,rays:1,folds:1.2,thickness:34,teal:{r:.05,g:.9,b:.4},green:{r:.05,g:1,b:.25}},"quiet arc":{...Vt,intensity:.6,day:.15,reach:.45,height:.85,speed:.4,surges:.25,rays:.3,folds:.35,thickness:75},"overhead curtains":{...Vt,intensity:1.4,reach:.92,height:1.05,speed:1,surges:1.2,rays:1.1,folds:1.3,thickness:26},showcase:{...Vt,intensity:1.1,day:.6,reach:.8,height:1.15,speed:1.1,surges:1.6,rays:.6,folds:1.5,thickness:34},earthly:{...Vt,...Q1,intensity:1.1,day:0,reach:.5,height:1.3,speed:.9,surges:1,rays:1,folds:.9,thickness:40},off:{intensity:0}},In=2500,dn=42e3,ar=11e4,gt=16,ds=4096,En=2e4,Zo=120,J1=1800,Yo=200,rr=512,or=48e3,Ys=["low","mid","high","wave"],ir=6;class ef{constructor(e){this.kit=e,this.shadowTex=e.texture({label:"cloudShadow",format:"rgba16float",size:[rr,rr],usage:["render","sample","copy-src"]}),this.shadowDummy=e.texture({label:"cloudShadow.dummy",format:"rgba16float",size:[4,4],usage:["render","sample"]}),this.skyU=e.uniforms(ga.structs.CloudSky,"cloudSky"),this.skyU.set({map:[or,1,1,0]}),this.layersU=e.uniforms(Ks.structs.CloudLayers,"cloudLayers"),this.noise=e.texture({label:"cloudNoise",format:"rgba8unorm",size:[512,512],mips:"full",usage:["storage","sample","render"]}),this.puffBuf=e.storage({label:"cloudPuffs",size:En*gt*4,usage:["storage","copy-dst"]})}settings={weather:"auto",cover:1,height:1,wind:-1,windFrom:-1,shadows:1,seed:0,enabled:!0,fade:1};paint={lit:1,shade:1,belly:[1,1,1]};today={sky:""};cut=!1;morphDecks=null;fadingSkies=[];bornAt=-1/0;keyDay="";shadowTex;skyU;layersU;noise;shadowDummy;puffBuf;data=new Float32Array(En*gt);sorted=new Float32Array(En*gt);bucket=new Uint16Array(En);counts=new Uint32Array(ds+1);order=new Uint32Array(En);n=0;listed={cam:[0,-1e9,0],hour:-1,frames:0,key:"",drift:[0,0]};shadowPass;shadowTick=0;bake=[];baked=0;key="";rec=null;prev=null;cells=new Map;storms=[];lenses=[];cloudT=NaN;lapse=0;lastTs=NaN;lastKit=0;vel=[0,0];phase=[0,0];drift=[0,0];seed=1;dome={cover:0,diffuse:.5,base:2.5,direct:1};over=1;get skyCover(){return this.dome.cover}get shownCover(){return this.dome.cover*this.over}puffBand=2500;get shared(){return{cloudShadowTex:this.shadowTex,cloudSky:this.skyU}}init(){const e=this.kit;this.bake=[e.compute(U1,{label:"clouds.noise",entry:"bake",threads:[512,512],bind:{noiseOut:this.noise.mip(0)}}),new pi(e,this.noise)],this.shadowPass=e.pass({label:"clouds.shadow",color:[{target:this.shadowTex,clear:[1,1,1,6e4]}],shared:{[Es]:{cloudShadowTex:this.shadowDummy}}});const n={color:{srcFactor:"zero",dstFactor:"src",operation:"add"},alpha:{srcFactor:"one",dstFactor:"one",operation:"min"}};this.shadowPass.fullscreen(Ks,{label:"clouds.shadow.layers",fragment:"fsShadow",blend:n,bind:{CL:this.layersU,cloudNoise:this.noise},enabled:()=>this.anyLayer()}),this.shadowPass.draw(Go,{label:"clouds.shadow.puffs",vertex:"vsShadow",fragment:"fsShadow",count:6,instances:()=>this.n,blend:n,cull:"none",bind:{CL:this.layersU,cloudNoise:this.noise,puffs:this.puffBuf},enabled:()=>this.n>0})}attach(e,n){const t={color:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"},alpha:{srcFactor:"zero",dstFactor:"one-minus-src-alpha",operation:"add"}},s={CL:this.layersU,cloudNoise:this.noise,sceneZ:n},r=()=>this.settings.enabled&&this.settings.fade>0&&this.anyLayer();e.fullscreen(Ks,{label:"clouds.layers.far",blend:t,bind:s,constants:{FRONT:0},enabled:r}),e.draw(Go,{label:"clouds.puffs",vertex:"vs",fragment:"fs",count:6,instances:()=>this.n,blend:t,cull:"none",bind:{CL:this.layersU,cloudNoise:this.noise,sceneZ:n,puffs:this.puffBuf},enabled:()=>this.settings.enabled&&this.n>0}),e.fullscreen(Ks,{label:"clouds.layers.near",blend:t,bind:s,constants:{FRONT:1},enabled:r})}anyLayer(){const e=this.morphDecks;return Ys.some(n=>(this.rec?.[n]?.cover??0)>0||(this.prev?.[n]?.cover??0)>0||(e?.decks[n]?.cover??0)>0)}passes(){return this.baked<3?(this.bake[0].pipe.pipeline&&this.baked++,[...this.bake,this.settings.enabled&&this.shadowPass]):[this.settings.enabled&&this.skyOn()&&this.shadowTick++%Q.cloudEvery===0&&this.shadowPass]}skyOn(){return this.n>0||this.anyLayer()}pickSky(e){const n=this.settings,t=Vn(e),s=`${e.year}|${t}|${n.weather}|${n.seed}|${n.cover}|${n.height}`;if(s===this.key)return;this.keyDay===`${e.year}|${t}|${n.seed}`?this.morph(e,!0):(this.cut=!0,this.endMorph()),this.keyDay=`${e.year}|${t}|${n.seed}`,this.key=s;const r=i=>n.weather==="auto"?F1(e.year,i,n.seed):n.weather,o=i=>this.scaled(H1(r(i),Aa(e.year,i,n.seed+11),i));this.rec=o(t),this.prev=n.weather==="auto"?o(t-1):null,this.seed=Aa(e.year,t,n.seed+101),this.today.sky=`${Z1(e.year,t)} · ${this.rec.kind}`,this.cells=new Map,this.buildStorms(t),this.buildLenses()}morph(e,n){if(this.cut){this.endMorph();return}const t=this.kit.time,s=this.prev?he(1,5,e.hour):1,r={low:null,mid:null,high:null,wave:null};for(const i of Ys)r[i]=this.deck(i,s);if(this.morphDecks={at:t,mix:0,decks:r},!n||this.bornAt===t)return;const o=this.fadingSkies.map(i=>({...i,w0:this.weightOf(i),at:t}));o.push({at:t,w0:this.weightOf(null),rec:this.rec,cells:this.cells,storms:this.storms,lenses:this.lenses}),this.fadingSkies=o.filter(i=>i.w0>.02).sort((i,l)=>l.w0-i.w0).slice(0,2),this.bornAt=t}endMorph(){this.morphDecks=null,this.fadingSkies=[],this.bornAt=-1/0}weightOf(e){const n=this.kit.time;return e?e.w0*(1-he(0,ir,n-e.at)):he(0,ir,n-this.bornAt)}scaled(e){const n=this.settings,t=s=>s&&{...s,cover:Math.min(1,s.cover*n.cover),base:s.base*n.height};return{...e,low:t(e.low),mid:t(e.mid),high:t(e.high),wave:t(e.wave),cumulus:e.cumulus&&{...e.cumulus,cover:e.cumulus.cover*n.cover,base:e.cumulus.base*n.height},storms:e.storms&&{...e.storms,count:Math.round(e.storms.count*Math.min(n.cover,2)),base:e.storms.base*n.height},lenses:e.lenses&&{...e.lenses,count:Math.round(e.lenses.count*Math.min(n.cover,2)),base:e.lenses.base*n.height}}}simSeconds(e){return(Vn(e)*24+e.hour)*3600}resync(){this.cloudT=NaN,this.vel=[0,0],this.phase=[0,0],this.cells.clear(),this.listed.frames=1e9,this.cut=!0,this.endMorph()}cloudSeconds(e){const n=this.simSeconds(e),t=this.kit.time,s=Math.max(0,t-this.lastKit),r=n-this.lastTs;return this.lastKit=t,this.lastTs=n,s>0&&Number.isFinite(r)&&(this.lapse+=(he(30,300,Math.abs(r)/s)-this.lapse)*Math.min(1,s/.25)),!Number.isFinite(this.cloudT)||!Number.isFinite(r)||Math.abs(r)>J1?this.cloudT=n:this.cloudT+=Math.max(-Zo*s,Math.min(Zo*s,r)),this.cloudT}setWind(e){const n=this.rec,t=this.settings.wind>=0?this.settings.wind:n.wind,r=((this.settings.windFrom>=0?this.settings.windFrom:n.windFrom)+180)*Math.PI/180,o=[Math.sin(r)*t,-Math.cos(r)*t],i=this.cloudSeconds(e);if(o[0]!==this.vel[0]||o[1]!==this.vel[1]){const l=[this.vel[0]*i+this.phase[0],this.vel[1]*i+this.phase[1]];this.vel=o,this.phase=[l[0]-o[0]*i,l[1]-o[1]*i],this.morph(e,!0),this.cells=new Map,this.buildStorms(Vn(e))}this.drift=[o[0]*i+this.phase[0],o[1]*i+this.phase[1]]}driftAt(e,n,t=1){const s=(e*24+n)*3600;return[(this.vel[0]*s+this.phase[0])*t,(this.vel[1]*s+this.phase[1])*t]}plateauWeight(e,n,t,s){const r=he(1500,6e3,Math.hypot(e,n)),o=1-s+s*r;return t?o*he(4e3,12e3,Math.hypot(e,n)):o}build(e,n,t){const s=this.rec.cumulus;if(!s)return[];const r=Zn(af(e,n,this.seed)),o=[],i=Math.sin(e*.31+this.seed*.001)*Math.cos(n*.23-this.seed*7e-4)+.5*Math.sin((e+n)*.57+1.3),l=.35+1.4*he(-.9,1.2,i),c=s.cover*l*3,f=Math.floor(c)+(r()<c-Math.floor(c)?1:0);for(let d=0;d<f;d++){const u=(e+r())*In,h=(n+r())*In,p=s.end-1-s.start,m=s.start+p*Math.pow(r(),1.25),g=.6+1.6*r(),v=this.driftAt(t,m);if(r()>this.plateauWeight(u+v[0],h+v[1],m<s.start+1.4,s.plateau))continue;const y=he(s.start,s.end-2,m),w=s.size*(.7+1.3*Math.pow(r(),2))*(.85+.35*y),b=w*s.tall*(.55+.55*r())*(.8+.5*y),x={x:u,z:h,base:s.base+(r()-.5)*120,w,h:b,tb:m,life:g,dark:s.dark*(.7+.6*r()),puffs:[],anvil:0,drift:1};tf(x,r),r()<s.virga*(.5+y)&&Xo(x,r,3+Math.floor(r()*4),Math.min(x.base*.7,600+900*r()),.6),x.puffs.sort((M,z)=>z.r-M.r),o.push(x)}return o}buildStorms(e){this.storms=[];const n=this.rec?.storms;if(!n||!this.rec)return;const t=Zn(this.seed^5369127);for(let s=0;s<n.count;s++){const r=n.start+(n.end-n.start-3)*Math.pow(t(),1.4),o=-4160-3e4*t(),i=(t()-.5)*7e4,l=this.driftAt(e,r,.45),c=5e3+4e3*t(),f={x:o-l[0],z:i-l[1],base:n.base+(t()-.5)*200,w:c,h:n.top-n.base,tb:r,life:2.2+1.8*t(),dark:.75,puffs:[],anvil:1,drift:.45};nf(f,t,this.vel),Xo(f,t,8+Math.floor(t()*6),f.base+300,1.6),f.puffs.sort((d,u)=>u.r-d.r),this.storms.push(f)}}buildLenses(){this.lenses=[];const e=this.rec?.lenses;if(!e)return;const n=Zn(this.seed^7797);for(let t=0;t<e.count;t++){const s=-6160-19e3*n(),r=(n()-.5)*5e4,o=Math.PI/2+(n()-.5)*.6,i=4e3+7e3*n(),l=1200+2300*n(),c=220+380*n(),f=1+Math.floor(n()*3);let d=e.base+(n()-.5)*1200;for(let u=0;u<f;u++){const h=1-u*(.15+.15*n());this.lenses.push({x:s+(n()-.5)*600,z:r+(n()-.5)*1200,y:d,a:i*h,b:c*(.8+.4*n()),c:l*h,yaw:o+(n()-.5)*.1,tau:5+9*n(),seed:n()}),d+=c*(2.1+.8*n())}}}update(e,n,t,s,r,o){this.pickSky(e),this.morphDecks&&(this.morphDecks.mix=he(0,ir,this.kit.time-this.morphDecks.at)),this.morphDecks&&this.morphDecks.mix>=1&&(this.morphDecks=null);const i=this.fadingSkies.length>0;i&&this.weightOf(null)>=1&&(this.fadingSkies=[]),this.setWind(e),this.cut=!1;const l=Vn(e),c=e.hour,f=this.listed,d=Math.hypot(n[0]-f.cam[0],n[1]-f.cam[1],n[2]-f.cam[2]);this.settings.enabled?(d>25||Math.abs(c-f.hour)>.003||++f.frames>=(i?3:6)||f.key!==this.key)&&(this.listSprites(n,l,c),f.cam=[n[0],n[1],n[2]],f.hour=c,f.frames=0,f.key=this.key,f.drift=[this.drift[0],this.drift[1]]):this.n=0,this.fillLayers(n,e,s,r,o),this.fillSky(n,t,c)}listSprites(e,n,t){const s=this.data;let r=0,o=0;const i=(v,y,w,b,x,M,z,A,_,k,S,L,T=0,P=0,R=0)=>{if(r>=En)return;const O=r*gt;s[O]=v,s[O+1]=y,s[O+2]=w,s[O+3]=b,s[O+4]=x,s[O+5]=M,s[O+6]=z,s[O+7]=A,s[O+8]=_,s[O+9]=k,s[O+10]=S,s[O+11]=L,s[O+12]=T,s[O+13]=P,s[O+14]=R,s[O+15]=L===1?0:o,r++},l=(v,y)=>((v-e[0])**2+(y-e[2])**2)/(2*6371e3),c=this.fadingSkies.length?this.weightOf(null):1,f=(v,y=dn,w=1)=>{const b=v.life*.35,x=v.life*.3,M=he(v.tb,v.tb+b,t)*(1-he(v.tb+v.life-x,v.tb+v.life,t));if(M<=.01)return;const z=v.x+this.drift[0]*v.drift,A=v.z+this.drift[1]*v.drift;o=v.drift;const _=Math.hypot(z-e[0],v.base-e[1],A-e[2]);if(_>y+v.w)return;const k=(1-he(y*.72,y,_))*w,S=Math.max(1,v.w/1400),L=1-he(13e3*S,19e3*S,_),T=1-he(6e3*S,1e4*S,_),P=.45+.55*M,R=.6+.4*M,O=he(.01,.3,M),U=v.base-l(z,A);for(let V=0;V<v.puffs.length;V++){const F=v.puffs[V],j=V<10?1:V<24?L:T,J=k*j*O*this.settings.fade*he(F.rel-.25,F.rel+.05,M*1.15);if(J<=.003)continue;if(F.kind===2){const ue=J*he(.6,.9,M);ue>.003&&i(z+F.dx,U+20,A+F.dz,F.r,F.len*(.5+.5*M),0,0,U,F.seed,ue,v.dark,2);continue}const K=v.anvil&&F.dy>v.h*.84?.35+.65*he(.5,1,M):1;i(z+F.dx*K,U+F.dy*P,A+F.dz*K,F.r*R,F.dx/(v.w*.5),F.dy/Math.max(v.h,1),F.dz/(v.w*.5),U,F.seed,J,v.dark,0,F.ceil?U+F.ceil*P:0)}};if(this.rec?.cumulus){const v=e[0]-this.drift[0],y=e[2]-this.drift[1],w=Math.floor((v-dn)/In),b=Math.floor((v+dn)/In),x=Math.floor((y-dn)/In),M=Math.floor((y+dn)/In),z=new Set;for(let A=w;A<=b;A++)for(let _=x;_<=M;_++){const k=`${A},${_}`;z.add(k);let S=this.cells.get(k);S||(S=this.build(A,_,n),this.cells.set(k,S));for(const L of S)f(L,dn,c)}for(const A of this.cells.keys())z.has(A)||this.cells.delete(A)}for(const v of this.storms)f(v,ar,c);const d=(n*24+t)*3600,u=(v,y)=>{const w=Math.hypot(v.x-e[0],v.y-e[1],v.z-e[2]);if(w>9e4)return;const b=1+.05*Math.sin(d/1100+v.seed*40),x=v.a*b,M=v.c*b;i(v.x,v.y-l(v.x,v.z),v.z,Math.max(x,M,v.b),x,v.b,M,v.y,v.seed,(1-he(6e4,9e4,w))*y*this.settings.fade,0,1,Math.cos(v.yaw),Math.sin(v.yaw),v.tau)};for(const v of this.lenses)u(v,c);for(const v of this.fadingSkies){const y=this.weightOf(v);for(const w of v.cells.values())for(const b of w)f(b,dn,y);for(const w of v.storms)f(w,ar,y);for(const w of v.lenses)u(w,y)}const h=this.bucket,p=this.counts,m=this.order;p.fill(0);for(let v=0;v<r;v++){const y=v*gt,w=Math.hypot(s[y]-e[0],s[y+1]-e[1],s[y+2]-e[2]),b=ds-1-Math.min(ds-1,Math.floor(Math.sqrt(w/ar)*ds));h[v]=b,p[b+1]++}for(let v=0;v<ds;v++)p[v+1]+=p[v];for(let v=0;v<r;v++)m[p[h[v]]++]=v;const g=this.sorted;for(let v=0;v<r;v++)g.set(s.subarray(m[v]*gt,m[v]*gt+gt),v*gt);this.n=r,r&&this.puffBuf.write(g.subarray(0,r*gt))}fillLayers(e,n,t,s,r){const o=this.prev?he(1,5,n.hour):1,i=((this.settings.windFrom>=0?this.settings.windFrom:this.rec.windFrom)+180)*Math.PI/180,l=[Math.sin(i),-Math.cos(i)],c=this.drift[0]*l[0]+this.drift[1]*l[1],f=l[0]*this.drift[1]-l[1]*this.drift[0],d=[];Ys.forEach((u,h)=>{const p=Qo(this.deck(u,o),this.settings.fade);if(!p||!this.settings.enabled){d.push([0,0,0,0],[1,0,0,0],[0,0,0,0],[0,0,0,0]);return}const m=e[1]<p.base?p.base<this.puffBand:e[1]<p.base+p.thick||p.base>this.puffBand,g=p.scale;d.push([p.base,p.thick,p.cover,p.tau],[g,p.lumpy,p.streak,p.halo],[Jo(c,g*Yo),Jo(f,g*Yo),p.band?p.band[0]:0,p.band?p.band[1]:0],[m?1:0,h*.37+.13,1,0])}),this.layersU.set({L:[0,1,2,3].map(u=>({a:d[u*4],b:d[u*4+1],c:d[u*4+2],d:d[u*4+3]})),wind:[l[0],l[1],this.drift[0]-this.listed.drift[0],this.drift[1]-this.listed.drift[1]],misc:[r,2*Math.tan(t/2)/Math.max(s,1),0,0],paint:[this.paint.lit,this.paint.shade,0,0],belly:[...this.paint.belly,0]})}deck(e,n){const t=this.rec?.[e]??null,s=n<1?this.prev?.[e]??null:null,r=n<1?Hi(s,t,n):t,o=this.morphDecks;return o?sf(o.decks[e],r,o.mix):r}fillSky(e,n,t){const s=n;let r=[s[2],0,-s[0]];const o=Math.hypot(r[0],r[2]);r=o<1e-4?[1,0,0]:[r[0]/o,0,r[2]/o];const i=[r[1]*s[2]-r[2]*s[1],r[2]*s[0]-r[0]*s[2],r[0]*s[1]-r[1]*s[0]],l=or/rr,c=Math.floor((e[0]*r[0]+e[1]*r[1]+e[2]*r[2])/l)*l,f=Math.floor((e[0]*i[0]+e[1]*i[1]+e[2]*i[2])/l)*l,d=Math.max(s[1],.05);let u=1,h=1,p=0,m=0,g=0;const v=this.prev?he(1,5,t):1;let y=1e9,w=0;for(const _ of Ys){const k=Qo(this.deck(_,v),this.settings.fade);if(!k||k.cover<=0)continue;w=Math.max(w,k.base+k.thick);const S=k.cover*(1-Math.exp(-k.tau*.6));u*=1-S,h*=1-k.cover*(1-Math.exp(-.28*k.tau*.9/d));const L=.113*k.tau/(1+.113*k.tau);p+=S,m+=S*(1-L),g+=S*k.base,y=Math.min(y,k.base)}const b=(_,k)=>{const S=_?.cumulus,L=this.settings.fade;if(S){const P=he(S.start,S.start+2.5,t)*(1-he(S.end-1.5,S.end,t))*L,R=Math.min(.6,S.cover*P*(S.size/1e3)**2*.22*(1+S.tall))*k;u*=1-R,h*=1-R*.9,p+=R,m+=R*_.brightness,g+=R*S.base,y=Math.min(y,S.base)}const T=_?.storms;if(T){const P=he(T.start,T.start+2,t)*(1-he(T.end-1,T.end,t))*L,R=Math.min(.35,T.count*.07*P)*k;u*=1-R,h*=1-R,p+=R,m+=R*.1,g+=R*T.base}if(_?.lenses){const P=Math.min(.2,_.lenses.count*.03)*L*k;u*=1-P,p+=P,m+=P*.6,g+=P*_.lenses.base}};b(this.rec,this.fadingSkies.length?this.weightOf(null):1);for(const _ of this.fadingSkies)b(_.rec,this.weightOf(_));const x=this.rec?.cumulus;x&&(w=Math.max(w,x.base+3e3)),this.rec?.storms&&(w=Math.max(w,13e3)),this.rec?.lenses&&(w=Math.max(w,this.rec.lenses.base+1500)),this.over=1-he(w+1e3,w+3e3,e[1]);const M=this.settings.enabled,z=M?1-u:0;this.puffBand=x?x.base+1e3:this.rec?.lenses?this.rec.lenses.base:2500,this.dome={cover:z,diffuse:p>0?m/p:.5,base:p>0?g/p:2e3,direct:M?h:1};const A=this.settings.shadows;this.skyU.set({e1:[...r,c],e2:[...i,f],map:[or,A,this.dome.direct,M&&this.skyOn()?1:0],dome:[z*this.over,this.dome.diffuse,1.8488+this.dome.base/1e3,this.lapse]})}light(e,n){const t=this.dome.cover*this.over,s=this.settings.shadows*this.over,r=1-(1-this.dome.direct)*s,o=(e+n)*this.dome.diffuse;return e*r+n*(1-t)+o*t}static kinds(){return["auto",...Fi]}}function tf(a,e){const n=a.w,t=a.h,s=e()*Math.PI,r=Math.cos(s),o=Math.sin(s),i=.55+.45*e(),l=(u,h)=>[(u*r-h*i*o)*n*.5,(u*o+h*i*r)*n*.5],c=Math.max(7,Math.round(n/70));for(let u=0;u<c;u++){const h=e()*Math.PI*2,p=.1+.85*Math.sqrt(e()),[m,g]=l(Math.cos(h)*p,Math.sin(h)*p),v=n*(.15+.09*e())*(1-.3*p);a.puffs.push({dx:m,dy:v*.45,dz:g,r:v,seed:e(),rel:0,kind:0,len:0})}const f=Math.max(6,Math.round(n/50*Math.min(1.8,.6+a.h/n))),d=[(e()-.5)*.4,(e()-.5)*.4];for(let u=0;u<f;u++){const h=e()*Math.PI*2,p=Math.pow(e(),.7)*.72,[m,g]=l(Math.cos(h)*p+d[0],Math.sin(h)*p+d[1]),v=Math.pow(Math.max(0,1-p*p*1.6),.7),y=t*v*(.4+.6*e()),w=n*(.08+.09*e())*(1-.3*y/Math.max(t,1)),b=Math.max(y,w*.7);a.puffs.push({dx:m,dy:b,dz:g,r:w,seed:e(),rel:Math.min(1,b/Math.max(t,1)),kind:0,len:0})}}function nf(a,e,n){const t=a.w,s=a.h,r=Math.hypot(n[0],n[1])||1,o=n[0]/r,i=n[1]/r;for(let l=0;l<40;l++){const c=e()*Math.PI*2,f=Math.sqrt(e())*.5,d=t*(.1+.07*e());a.puffs.push({dx:Math.cos(c)*f*t,dy:d*.4,dz:Math.sin(c)*f*t,r:d,seed:e(),rel:0,kind:0,len:0})}for(let l=0;l<170;l++){const c=Math.pow(e(),.8),f=t*.42*(1-.3*c),d=e()*Math.PI*2,u=Math.sqrt(e()),h=t*(.08+.07*e())*(1-.25*c);a.puffs.push({dx:Math.cos(d)*u*f+o*c*t*.25,dy:s*.85*c,dz:Math.sin(d)*u*f+i*c*t*.25,r:h,seed:e(),rel:c*.85,kind:0,len:0})}for(let l=0;l<90;l++){const c=-.3+2.4*Math.pow(e(),.8),f=(e()-.5)*(1.1+.6*c),d=t*(.13+.1*e()),u=(o*c-i*f)*t,h=(i*c+o*f)*t;a.puffs.push({dx:u,dy:s*(.86+.06*e())-d*.15*c,dz:h,r:d,seed:e(),rel:.6+.2*e(),kind:0,len:0,ceil:s*.96})}}function Xo(a,e,n,t,s){for(let r=0;r<n;r++){const o=e()*Math.PI*2,i=Math.sqrt(e())*.35;a.puffs.push({dx:Math.cos(o)*i*a.w,dy:0,dz:Math.sin(o)*i*a.w,r:a.w*(.06+.06*e())*s,seed:e(),rel:.5,kind:2,len:t*(.7+.5*e())})}}function Qo(a,e){return!a||e>=1?a:{...a,cover:a.cover*Math.sqrt(e),tau:a.tau*e}}function Hi(a,e,n){if(!a&&!e)return null;if(!a)return{...e,cover:e.cover*n};if(!e)return{...a,cover:a.cover*(1-n)};if(n>=1)return e;const t=(s,r)=>s+(r-s)*n;return{cover:t(a.cover,e.cover),base:t(a.base,e.base),thick:t(a.thick,e.thick),tau:t(a.tau,e.tau),scale:n<.5?a.scale:e.scale,lumpy:t(a.lumpy,e.lumpy),streak:t(a.streak,e.streak),halo:t(a.halo,e.halo),band:n<.5?a.band:e.band}}function sf(a,e,n){if(a&&e&&(a.base<150||e.base<150)){const r=Math.max(a.cover,e.cover),o=(c,f)=>c+(f-c)*n,i=Math.max(a.tau*a.cover/r,.001),l=Math.max(e.tau*e.cover/r,.001);return{...n<.5?a:e,cover:r,base:o(a.base,e.base),thick:o(a.thick,e.thick),tau:Math.exp(o(Math.log(i),Math.log(l)))}}if(a&&e)return Hi(a,e,n);const t=a??e;if(!t)return null;const s=a?1-n:n;return t.base<150?{...t,tau:t.tau*s*s*s}:{...t,cover:t.cover*(.5+.5*s),tau:t.tau*s*s}}const af=(a,e,n)=>(Math.imul(a,73856093)^Math.imul(e,19349663)^Math.imul(n,83492791))>>>0,Jo=(a,e)=>(a%e+e)%e;function he(a,e,n){const t=Math.min(1,Math.max(0,(n-a)/(e-a)));return t*t*(3-2*t)}const rf={name:"Curtain",size:48,align:16,fields:[{name:"a",offset:0,size:16,type:"vec4f"},{name:"b",offset:16,size:16,type:"vec4f"},{name:"p",offset:32,size:16,type:"vec4f"}]},of={name:"AuroraU",size:416,align:16,fields:[{name:"frame",offset:0,size:16,type:"vec4f"},{name:"clock",offset:16,size:16,type:"vec4f"},{name:"shape",offset:32,size:16,type:"vec4f"},{name:"teal",offset:48,size:16,type:"vec4f"},{name:"green",offset:64,size:16,type:"vec4f"},{name:"violet",offset:80,size:16,type:"vec4f"},{name:"crown",offset:96,size:16,type:"vec4f"},{name:"hem",offset:112,size:16,type:"vec4f"},{name:"curtains",offset:128,size:288,type:"array",array:{count:6,stride:48,elem:"struct",elemStruct:"Curtain"}}]},lf={name:"RibbonOut",size:80,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"along",offset:16,size:4,type:"f32"},{name:"alt",offset:20,size:4,type:"f32"},{name:"rel",offset:32,size:12,type:"vec3f"},{name:"nrm",offset:48,size:12,type:"vec3f"},{name:"k",offset:60,size:4,type:"u32"},{name:"layer",offset:64,size:4,type:"f32"},{name:"ends",offset:68,size:4,type:"f32"},{name:"broad",offset:72,size:4,type:"f32"},{name:"dome",offset:76,size:4,type:"f32"}]},cf={name:"RibbonPoint",size:48,align:16,fields:[{name:"rel",offset:0,size:12,type:"vec3f"},{name:"nrm",offset:16,size:12,type:"vec3f"},{name:"along",offset:28,size:4,type:"f32"},{name:"alt",offset:32,size:4,type:"f32"},{name:"ends",offset:36,size:4,type:"f32"},{name:"broad",offset:40,size:4,type:"f32"}]},ff=`struct Frame {
  viewProj: mat4x4f,
  _p1: mat4x4f,
  _p2: mat4x4f,
  _p3: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f, _p8: f32,
  _p9: vec3f, _p10: f32,
  _p11: vec3f, _p12: f32,
  _p13: vec3f, frame: u32,
}`,df=`struct World {
  _p0: vec3f, _p1: f32,
  _p2: vec3f, _p3: f32,
  _p4: vec4f,
  _p5: array<mat4x4f, 4>,
  _p6: vec4f,
  _p7: vec4f,
  site: vec4f,
}`,uf=`struct AuroraU {
  frame: vec4f,
  clock: vec4f,
  shape: vec4f,
  teal: vec4f,
  green: vec4f,
  violet: vec4f,
  crown: vec4f,
  hem: vec4f,
  curtains: array<Curtain, 6>,
}`,hf=`struct RibbonOut {
  @builtin(position) pos: vec4f,
  @location(0) along: f32,
  @location(1) alt: f32,
  @location(2) rel: vec3f,
  @location(3) nrm: vec3f,
  @location(4) @interpolate(flat) k: u32,
  @location(5) @interpolate(flat) layer: f32,
  @location(6) ends: f32,
  @location(7) broad: f32,
  @location(8) @interpolate(flat) dome: f32,
}`,pf=`fn vn(x: f32) -> f32 {
  let i = floor(x);
  let f = fract(x);
  return mix(h11(i), h11(i + 1.0), f * f * (3.0 - 2.0 * f));
}`,mf=`fn fold(c: Curtain, a: f32, layer: f32) -> f32 {
  let t = c.p.y;
  let s = c.a.z * 37.0 + layer * 1.3;
  var y = sin(a * 0.0041 + s + t * 0.011) * 30.0 + sin(a * 0.0113 - s * 1.7 - t * 0.027) * 15.0;
  let ph = 6.2832 * vn(a * 0.0043 + s * 2.3);
  y += sin(a * 0.105 + s * 3.1 + t * 0.22 + ph) * 10.0 * (0.4 + 0.9 * vn(a * 0.011 + s)) + sin(a * 0.047 - s + t * 0.1) * 7.0;
  y += sin(a * 0.31 + s * 5.3 - t * 0.68 + 2.0 * ph) * 3.5 * (0.35 + AU.clock.z) * vn(a * 0.023 - s);
  return y * c.b.x;
}`,gf=`fn ribbonPoint(vi: u32, ii: u32) -> RibbonPoint {
  let k = ii / LAYERS;
  let layer = f32(ii % LAYERS);
  let c = AU.curtains[k];
  let east = vec3f(AU.frame.x, 0.0, AU.frame.y);
  let north = vec3f(AU.frame.z, 0.0, AU.frame.w);
  let camA = dot(frame.camPos.xz, AU.frame.xy) * 0.001;
  let camN = dot(frame.camPos.xz, AU.frame.zw) * 0.001;
  let u = f32(vi / 2u) / f32(COLS - 1u) * 2.0 - 1.0;
  let cN = max(c.a.x + 40.0 - camN, 40.0);
  let oval = max(OVAL * (0.75 + 0.5 * fract(c.a.z * 7.31)), 1300.0 * 1300.0 / (2.0 * cN));
  let half = max(AU.green.w, 1.7 * sqrt(2.0 * oval * cN));
  let a = camA + half * sign(u) * pow(abs(u), 1.6);
  let flat = mix(0.25, 1.0, smoothstep(600.0, 120.0, abs(a - camA)));
  let n = c.a.x + layer * 7.0 + fold(c, a, layer) * flat + a * a / (2.0 * oval);
  let slope = (fold(c, a + 0.5, layer) - fold(c, a - 0.5, layer)) * flat + a / oval;
  let base = c.b.w - 12.0;
  let top = c.b.w + 300.0 * AU.shape.x;
  let alt = select(base, top, (vi & 1u) == 1u);
  let camR = R_EARTH + altitudeKm(frame.camPos);
  let g = normalize(vec3f(0.0, R_EARTH, 0.0) + east * (a - camA) + north * (n - camN));
  var p: RibbonPoint;
  p.rel = g * (R_EARTH + alt) - vec3f(0.0, camR, 0.0);
  p.nrm = normalize(north - east * slope);
  p.along = a;
  p.alt = alt;
  let da = max(abs(a - camA), 1.0);
  let turnAt = atan(2.0 * cN / sqrt(2.0 * oval * cN));
  let above = atan2(max(n - camN, 0.0), da);
  p.ends = smoothstep(half, 0.7 * half, da) * mix(1.0, smoothstep(turnAt, turnAt + 0.21, above), smoothstep(0.0, 80.0, c.a.x - camN));
  p.broad = abs(dot(normalize(north - east * (a / oval)), normalize(vec3f(p.rel.x, 0.0, p.rel.z) + vec3f(1e-5, 0.0, 0.0))));
  return p;
}`,vf=`fn ribbonOut(p: RibbonPoint, ii: u32, pos: vec4f, dome: f32) -> RibbonOut {
  var o: RibbonOut;
  o.pos = pos;
  o.dome = dome;
  o.along = p.along;
  o.alt = p.alt;
  o.rel = p.rel;
  o.nrm = p.nrm;
  o.k = ii / LAYERS;
  o.layer = f32(ii % LAYERS);
  o.ends = p.ends;
  o.broad = p.broad;
  return o;
}`,xf=`fn _weft_orig_vs(vi: u32, ii: u32) -> RibbonOut {
  let p = ribbonPoint(vi, ii);
  let clip = frame.viewProj * vec4f(frame.camPos + p.rel * 1000.0, 1.0);
  return ribbonOut(p, ii, vec4f(clip.xy, 0.0, clip.w), 0.0);
}`,yf=`fn _weft_orig_vsDome(vi: u32, ii: u32) -> RibbonOut {
  let p = ribbonPoint(vi, ii);
  let d = normalize(p.rel);
  let r = acos(clamp(d.y, -1.0, 1.0)) / (PI * 0.5);
  let q = normalize(vec2f(d.x, d.z) + vec2f(1e-6, 0.0)) * r;
  return ribbonOut(p, ii, vec4f(q.x, -q.y, 0.0, 1.0), 1.0);
}`,wf=`fn rayComb(x: f32, cell: f32, t: f32, seed: f32, fw: f32) -> f32 {
  let ci = floor(x / cell);
  var sum = 0.0;
  for (var j = -1; j <= 1; j++) {
    let c = ci + f32(j);
    let h = h11(c * 1.37 + seed);
    let centre = (c + 0.15 + 0.7 * h) * cell;
    let w = cell * (0.08 + 0.22 * h11(c * 2.71 + seed * 1.9));
    let ww = max(w, fw * 0.8);
    let tt = t * (0.25 + 0.5 * h) + h * 9.0;
    let amp = mix(h11(c * 3.1 + floor(tt) + seed), h11(c * 3.1 + floor(tt) + 1.0 + seed), smoothstep(0.0, 1.0, fract(tt)));
    let d = (x - centre) / ww;
    sum += amp * amp * exp(-d * d) * (w / ww);
  }
  return sum;
}`,bf=`@fragment fn fs(i: RibbonOut) -> @location(0) vec4f {
  let c = AU.curtains[i.k];
  let t = AU.clock.x;
  let surge = AU.clock.y * c.a.w;
  let H = AU.shape.x;
  let s = c.a.z * 91.7 + i.layer * 17.0;
  let fw = max(fwidth(i.along), 1e-4);
  let topK = mix(0.12, 1.0, smoothstep(0.02, 0.5, i.broad)) * mix(0.12, 1.0, smoothstep(0.05, 0.9, i.ends));
  let x0 = i.alt - c.b.w;
  if (i.ends < 0.002 || x0 < -9.0 || x0 > 300.0 * H * topK) { return vec4f(0.0); }
  let ax = i.along - c.p.x;
  let fine = rayComb(ax, 4.0, c.p.z, s, fw);
  let wide = rayComb(ax * 0.35 + 50.0, 4.0, t * 0.4, s + 3.0, fw * 0.35);
  let bundles = smoothstep(0.1, 0.8, vn(ax * 0.018 + s));
  let R = (fine * 0.9 + wide * 1.1) * (0.4 + 0.9 * bundles);
  let dayK = AU.teal.w;
  let m = mix(1.0, 0.6 + 2.0 * R, AU.shape.y * mix(0.35, 1.0, smoothstep(0.05, 0.6, i.broad)) * (1.0 - 0.85 * dayK));
  let base = c.b.w;
  let x = max(i.alt - base, 0.0);
  let soft = min(1.0 + length(i.rel) * 0.003, 3.0) * (1.0 + 8.0 * dayK);
  let edge = smoothstep(base - 1.8 * soft, base + 0.6, i.alt);
  let topH = (55.0 + 100.0 * wide * (0.5 + bundles)) * H;
  let rise = 1.0 - exp(-(x + 0.3) / ((0.8 + 6.0 * dayK) * H));
  let hem = 1.0 + (2.0 + 1.5 * surge) * exp(-x / (1.8 * H)) * (1.0 - 0.8 * dayK);
  let sheet = 0.85 * rise * exp(-x / (45.0 * H)) * hem;
  let streamer = rise * exp(-x / max(topH, 1.0));
  let cap = smoothstep(300.0 * H * topK, 200.0 * H * topK, x);
  let green = edge * (sheet * (0.55 + 0.45 * m) + streamer * m * 0.55 * AU.shape.y);
  let vz = (x - (135.0 + 30.0 * bundles) * H) / (45.0 * H);
  let violet = edge * exp(-vz * vz) * (0.3 + 0.7 * streamer * m) * 0.13;
  let crown = smoothstep(110.0 * H, 175.0 * H, x) * exp(-max(x - 175.0 * H, 0.0) / (60.0 * H)) * (0.09 + 0.16 * surge) * (0.85 + 0.15 * m) * (1.0 + 1.5 * dayK);
  let pink = edge * exp(-x / (3.0 * soft)) * (0.015 + 0.12 * surge * surge) * (0.7 + 0.3 * m);
  let v = normalize(i.rel);
  let nv = dot(normalize(i.nrm), v);
  let dist = length(i.rel);
  let th = mix(max(AU.shape.w, 0.12), 0.45, dayK);
  let eps2 = th * th + dist * dist / 1.5e6;
  let path = 1.0 / sqrt(nv * nv + eps2);
  let body = mix(AU.teal.rgb, AU.green.rgb, smoothstep(1.0, 40.0 * H, x));
  let col = (body * green + AU.hem.rgb * pink) * path + AU.violet.rgb * violet * pow(path, 0.6) * 1.6 + AU.crown.rgb * crown * pow(path, 0.35) * 2.4;
  let broadside = smoothstep(0.05, 0.6, i.broad);
  let patches = mix(0.55, (0.3 + 0.7 * smoothstep(0.2, 0.8, vn(i.along * 0.0065 + s + t * 0.005))) * smoothstep(0.22, 0.5, vn(i.along * 0.0021 + s * 3.0 + t * 0.0015)), broadside);
  let wave = 1.0 + broadside * surge * 0.8 * pow(max(sin(i.along * 0.018 - t * 1.1 - c.p.y * 0.3 + s), 0.0), 4.0);
  let pc = floor(i.along / 45.0);
  let pf = fract(i.along / 45.0);
  let pp = h11(pc * 3.7 + s);
  let pulse = 1.0 + broadside * (0.12 + 0.3 * surge) * smoothstep(0.35, 1.0, sin(t * (0.6 + 2.5 * pp) + pp * 6.2832)) * step(0.55, h11(pc + s * 1.3)) * smoothstep(0.0, 0.3, pf) * smoothstep(1.0, 0.7, pf);
  let flame = 1.0 + 0.7 * surge * pow(max(sin(x * 0.16 - t * 9.0 + 6.2832 * vn(ax / 12.0 + s)), 0.0), 6.0) * smoothstep(5.0, 30.0, x) * smoothstep(130.0 * H, 70.0 * H, x);
  let flick = 0.85 + 0.15 * vn(i.along * 0.021 + c.p.w + s * 0.3);
  let camAlt = altitudeKm(frame.camPos);
  let tr = mix(transmittanceToSpace(camAlt, v.y), vec3f(1.0), smoothstep(60.0, 100.0, camAlt));
  let thin = mix(1.0, 0.2, (1.0 - broadside) * smoothstep(100.0, 600.0, dist));
  let b = c.a.y * (1.0 - 0.5 * i.layer) * AU.clock.w * thin;
  let veil = mix(1.0, 0.12, dayK * (1.0 - i.dome));
  return vec4f(col * cap * patches * wave * flick * pulse * flame * i.ends * tr * b * veil, 0.0);
}`,_f="@vertex fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> RibbonOut { var _wo = _weft_orig_vs(vi, ii); _wo.pos = _weft_ibias(_wo.pos, ii); return _wo; }",kf="@vertex fn vsDome(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> RibbonOut { var _wo = _weft_orig_vsDome(vi, ii); _wo.pos = _weft_ibias(_wo.pos, ii); return _wo; }",lr=ce({id:"worlds/eric-ember-havens/havens/world/aurora.wgsl",label:"aurora",code:ff+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(2) var samp_linear: sampler;
`+df+`
@group(0) @binding(1) var<uniform> world: World;
@group(3) @binding(0) var transmittanceLut: texture_2d<f32>;
const PI = 3.14159265359;
const R_BOTTOM = 6360.0;
const R_TOP = 6460.0;
fn altitudeKm(p: vec3f) -> f32 { return world.site.x + p.y * 0.001; }
`+Xe+`
`+tt+`
struct Curtain {
  a: vec4f,
  b: vec4f,
  p: vec4f,
}
`+uf+`
@group(2) @binding(0) var<uniform> AU: AuroraU;
const COLS = 1024u;
const LAYERS = 2u;
const R_EARTH = 6360.0;
const OVAL = 2600.0;
`+hf+`
fn h11(x: f32) -> f32 { return fract(sin(x * 127.1 + 311.7) * 43758.5453); }
`+pf+`
`+mf+`
struct RibbonPoint { rel: vec3f, nrm: vec3f, along: f32, alt: f32, ends: f32, broad: f32 }
`+gf+`
`+vf+`
`+xf+`
`+yf+`
`+wf+`
`+bf+`
override WEFT_INST_BIAS: f32 = 0.0;
`+Et+`
`+_f+`
`+kf,files:["worlds/eric-ember-havens/havens/world/aurora.wgsl","worlds/eric-ember-havens/havens/world/world.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-ember-havens/havens/world/cloudsky.wgsl","worlds/eric-ember-havens/havens/weather/weather.wgsl"],runs:[1,2,4,13,2,29,16,1,9,24,1,36,26,1,39,27,1,49,28,1,54,30,1,60,31,1,72,40,1,83,42,1,87,50,0,13,67,0,32,70,0,36,71,0,38,83,0,51,84,0,53,89,0,61,93,0,66,98,0,73,99,0,75,105,0,82,107,0,85,108,0,89,112,0,96,115,0,100,118,0,104,125,0,113,132,0,121,146,0,136,148,0,139,151,0,144,158,0,155,174,0,172,181,0,182,182,0,184,184,0,188,189,0,195,191,0,200,193,0,203,196,0,207,197,0,209,204,0,218,205,0,220,206,0,225,212,0,232,214,0,239,217,0,244,223,0,252,225,0,256,227,0,260,230,0,264],reflect:{structs:{Frame:ve,World:Pe,CloudSky:Ie,WeatherU:Ee,Curtain:rf,AuroraU:of,RibbonOut:lf,RibbonPoint:cf},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},world:{name:"world",group:0,binding:1,kind:"uniform",type:"World",struct:"World"},cloudSky:{name:"cloudSky",group:3,binding:9,kind:"uniform",type:"CloudSky",struct:"CloudSky"},weatherU:{name:"weatherU",group:3,binding:11,kind:"uniform",type:"WeatherU",struct:"WeatherU"},AU:{name:"AU",group:2,binding:0,kind:"uniform",type:"AuroraU",struct:"AuroraU"},skyIrradiance:{name:"skyIrradiance",group:3,binding:5,kind:"storage",type:"array<vec4f,4>",elem:"vec4f",access:"read"},transmittanceLut:{name:"transmittanceLut",group:3,binding:0,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},multiScatLut:{name:"multiScatLut",group:3,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},skyViewLut:{name:"skyViewLut",group:3,binding:2,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},aerialLut:{name:"aerialLut",group:3,binding:3,kind:"texture",type:"texture_3d<f32>",texture:{dim:"3d",sample:"float",multisampled:!1}},shadowMap:{name:"shadowMap",group:3,binding:4,kind:"texture",type:"texture_depth_2d_array",texture:{dim:"2d-array",sample:"depth",multisampled:!1}},heights:{name:"heights",group:3,binding:6,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},terrainShadow:{name:"terrainShadow",group:3,binding:7,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},auroraDome:{name:"auroraDome",group:3,binding:10,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},cloudShadowTex:{name:"cloudShadowTex",group:3,binding:8,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs",stage:"vertex",resources:["AU","frame","world"],overrides:["WEFT_INST_BIAS"]},{name:"vsDome",stage:"vertex",resources:["AU","frame","world"],overrides:["WEFT_INST_BIAS"]},{name:"fs",stage:"fragment",resources:["AU","frame","world","transmittanceLut","samp_linear"],overrides:[],targets:1,targetLocations:[0]}],overrides:{WEFT_INST_BIAS:{type:"f32"}}}}),e0=512,us=6,t0=1024,n0=8*Math.PI/180,zf=1700,qi=.0055*60,Mf=qi*4;class Sf{constructor(e){this.kit=e,this.dome=e.texture({label:"aurora.dome",format:"rgba16float",size:[e0,e0],mips:"full",usage:["render","sample"]}),this.domeDummy=e.texture({label:"aurora.dome.dummy",format:"rgba16float",size:[4,4],usage:["sample"]}),this.u=e.uniforms(lr.structs.AuroraU,"aurora"),this.mips=new pi(e,this.dome)}settings=Af(Vt);dome;tonight={label:""};strength=0;nightStrength=0;brightness=0;surge=0;domeDummy;u;domePass;mips;clock=0;storms=[];nextStorm=20;stormSeed=7;nightKey="";activity=1;layout=[];phase=Array.from({length:us},()=>[0,0,0,0]);init(){this.domePass=this.kit.pass({label:"aurora.dome",color:[{target:this.dome.mip(0),clear:[0,0,0,0]}],shared:{[Es]:{auroraDome:this.domeDummy}}}),this.domePass.draw(lr,{label:"aurora.dome",vertex:"vsDome",fragment:"fs",topology:"triangle-strip",count:t0*2,instances:us*2,blend:"add",cull:"none",bind:{AU:this.u}})}draw(e){e.draw(lr,{label:"aurora",vertex:"vs",fragment:"fs",topology:"triangle-strip",count:t0*2,instances:us*2,blend:"add",cull:"none",depthWrite:!1,depthCompare:"greater-equal",bind:{AU:this.u},enabled:()=>this.brightness>0})}passes(){return this.brightness>0&&this.domeTick++%Q.cloudEvery===0?[this.domePass,this.mips]:[]}domeTick=0;restart(){this.clock=0,this.storms=[],this.nextStorm=20;for(const e of this.phase)e.fill(0)}surgeNow(e=1){this.storms.push({t:this.clock,size:e}),this.storms.sort((n,t)=>n.t-t.t)}update(e,n,t,s){const r=this.settings,o=e*r.speed;this.clock+=o,this.pickNight(n);const i=s0(.55,1,t),l=1-i;this.nightStrength=r.intensity*this.activity*i;const c=r.intensity*this.activity*r.day*l;if(this.strength=this.nightStrength+c,this.brightness=(this.nightStrength*qi+c*Mf)/Math.max(s,1e-6),this.surge=this.substorms(r.surges),this.brightness<=0)return;const f=this.surge,d=this.clock,u=this.storms.reduce((b,x)=>Math.max(b,x.size*s0(0,3,d-x.t)*Math.exp(-Math.max(d-x.t-3,0)/22)),0),h=Math.min(1,r.reach*(.8+.25*this.activity)),m=1100*(1-(h+(Math.max(h,.9)-h)*l))-50*f,g=this.layout.map((b,x)=>{const M=Math.pow(.72,x),z=this.substorms(r.surges,x*4)*M,A=18*Math.sin(d*.011+b.seed*9)+10*Math.sin(d*.027+b.seed*4),_=1+2.2*z,k=(2.5+2*b.seed)*(.7+.6*z),S=f*M,L=this.phase[x];return L[0]+=o*k*(1+2*S),L[1]+=o*_,L[2]+=o*(1+S),L[3]+=o*(.9+2.5*S),{a:[m+b.gap+A,b.bright*(1+.6*z),b.seed,M],b:[r.folds*(.55+.2*x/us+.45*z),_,k,b.edge-7*z],p:[...L]}}),v=(b,x=0)=>[b.r,b.g,b.b,x],y=Math.cos(n0),w=Math.sin(n0);this.u.set({frame:[y,w,w,-y],clock:[d,f,u,this.brightness],shape:[Math.max(r.height,.2),Math.min(r.rays,1.6),r.folds,Math.min(.45,Math.max(.035,r.thickness/380))],teal:v(r.teal,l),green:v(r.green,zf),violet:v(r.violet),crown:v(r.crown),hem:v(r.hem),curtains:g})}get light(){return this.nightStrength*12e-6*(1+1.7*this.surge)*(.5+this.settings.reach)}get world(){const e=this.settings;return{aurora0:[this.brightness,e.reach,e.height,this.clock],aurora1:[e.green.r,e.green.g,e.green.b,e.rays],aurora2:[e.crown.r,e.crown.g,e.crown.b,e.folds],aurora3:[e.hem.r,e.hem.g,e.hem.b,e.thickness]}}pickNight(e){const n=this.settings,t=Math.floor(Vn(e)+(e.hour-12)/24),s=`${e.year}|${t}|${n.frequency}`;if(s===this.nightKey)return;this.nightKey=s,this.restart();const r=a0(e.year*977+t*131>>>0),o=r(),i=r();n.frequency>=1?this.activity=1:this.activity=o<n.frequency?.55+.75*i*i:0,this.tonight.label=this.activity<=0?"none tonight":this.activity>1.05?"a strong one tonight":this.activity>.8?"active tonight":"a quiet one tonight",this.layout=[];let l=0;for(let c=0;c<us;c++)this.layout.push({gap:l,bright:c===0?1:(.3+.45*r())*Math.pow(.85,c),seed:r(),edge:98+9*r()}),l+=40+90*r();this.stormSeed=t*7919+e.year>>>0}substorms(e,n=0){const t=this.clock-n;if(e>0){const r=a0(this.stormSeed+this.storms.length*31);for(this.nextStorm<this.clock-300&&(this.nextStorm=this.clock+(20+60*r())/e);this.nextStorm<this.clock+1;)this.storms.push({t:this.nextStorm,size:.6+.6*r()}),this.nextStorm+=(55+130*r())/e}for(;this.storms.length&&this.storms[0].t<this.clock-300;)this.storms.shift();let s=0;for(const r of this.storms){const o=t-r.t;o<0||(s=Math.max(s,r.size*(1-Math.exp(-o/1.1))*Math.exp(-Math.max(o-3,0)/45)))}return s}}function Af(a){return{...a,teal:{...a.teal},green:{...a.green},violet:{...a.violet},crown:{...a.crown},hem:{...a.hem}}}function s0(a,e,n){const t=Math.min(1,Math.max(0,(n-a)/(e-a)));return t*t*(3-2*t)}function a0(a){let e=a>>>0||1;return()=>(e=Math.imul(e,1664525)+1013904223>>>0,e/4294967296)}class Lf{constructor(e,n){this.aurora=e,this.clouds=n}saved=null;showcase(e=!0){const n=this.aurora.settings;if(e===!1){if(!this.saved)return;this.clouds.settings.weather=this.saved.weather,Object.assign(n,this.saved.aurora),this.saved=null;return}const t=e===!0?{}:e;this.saved||(this.saved={weather:this.clouds.settings.weather,aurora:r0(n)}),this.clouds.settings.weather=t.weather??"clear",this.preset(typeof t.aurora=="string"&&!sr[t.aurora]?"showcase":t.aurora??"showcase"),this.aurora.restart(),this.clouds.resync()}preset(e){const n=typeof e=="string"?sr[e]:e;n?Object.assign(this.aurora.settings,r0(n)):console.warn(`aurora: no preset '${e}' (${Object.keys(sr).join(", ")})`)}surge(e=1){this.aurora.surgeNow(e)}}function r0(a){const e={...a};for(const n of["teal","green","violet","crown","hem"])a[n]&&(e[n]={...a[n]});return e}const _e=Math.PI/180,Xs=23.43928*_e,Tf={mercury:[[.38709927,.20563593,7.00497902,252.2503235,77.45779628,48.33076593],[37e-8,1906e-8,-.00594749,149472.67411175,.16047689,-.12534081]],venus:[[.72333566,.00677672,3.39467605,181.9790995,131.60246718,76.67984255],[39e-7,-4107e-8,-7889e-7,58517.81538729,.00268329,-.27769418]],earth:[[1.00000261,.01671123,-1531e-8,100.46457166,102.93768193,0],[562e-8,-4392e-8,-.01294668,35999.37244981,.32327364,0]],mars:[[1.52371034,.0933941,1.84969142,-4.55343205,-23.94362959,49.55953891],[1847e-8,7882e-8,-.00813131,19140.30268499,.44441088,-.29257343]],jupiter:[[5.202887,.04838624,1.30439695,34.39644051,14.72847983,100.47390909],[-11607e-8,-13253e-8,-.00183714,3034.74612775,.21252668,.20469106]],saturn:[[9.53667594,.05386179,2.48599187,49.95424423,92.59887831,113.66242448],[-.0012506,-50991e-8,.00193609,1222.49362201,-.41897216,-.28867794]],uranus:[[19.18916464,.04725744,.77263783,313.23810451,170.9542763,74.01692503],[-.00196176,-4397e-8,-.00242939,428.48202785,.40805281,.04240589]],neptune:[[30.06992276,.00859048,1.77004347,-55.12002969,44.96476227,131.78422574],[26291e-8,5105e-8,35372e-8,218.45945325,-.32241464,-.00508664]]},Bi={mercury:{H:-.42,d1:6.74,pole:[281.01,61.42],flat:0,color:[.62,.56,.5]},venus:{H:-4.4,d1:16.92,pole:[272.76,67.16],flat:0,color:[.95,.9,.78]},mars:{H:-1.52,d1:9.36,pole:[317.681,52.887],flat:.006,color:[.85,.42,.22]},jupiter:{H:-9.4,d1:196.94,pole:[268.057,64.495],flat:.065,color:[.86,.78,.66]},saturn:{H:-8.88,d1:165.6,pole:[40.589,83.537],flat:.098,color:[.9,.8,.6]},uranus:{H:-7.19,d1:70.48,pole:[257.311,-15.175],flat:.023,color:[.62,.85,.9]},neptune:{H:-6.87,d1:68.3,pole:[299.36,43.46],flat:.017,color:[.4,.55,.95]}},Er=Object.keys(Bi),Cf=a=>((a+180)%360+360)%360-180;function o0(a,e){const[n,t]=Tf[a],s=n.map((z,A)=>z+t[A]*e),[r,o,i,l,c,f]=s,d=c-f,u=Cf(l-c),h=o/_e;let p=u+h*Math.sin(u*_e);for(let z=0;z<8;z++){const A=u-(p-h*Math.sin(p*_e));p+=A/(1-o*Math.cos(p*_e))}const m=r*(Math.cos(p*_e)-o),g=r*Math.sqrt(1-o*o)*Math.sin(p*_e),v=Math.cos(d*_e),y=Math.sin(d*_e),w=Math.cos(f*_e),b=Math.sin(f*_e),x=Math.cos(i*_e),M=Math.sin(i*_e);return[(v*w-y*b*x)*m+(-y*w-v*b*x)*g,(v*b+y*w*x)*m+(-y*b+v*w*x)*g,y*M*m+v*M*g]}const i0=a=>[a[0],a[1]*Math.cos(Xs)-a[2]*Math.sin(Xs),a[1]*Math.sin(Xs)+a[2]*Math.cos(Xs)],l0=a=>{const e=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/e,a[1]/e,a[2]/e]},Nf=(a,e)=>[Math.cos(e*_e)*Math.cos(a*_e),Math.cos(e*_e)*Math.sin(a*_e),Math.sin(e*_e)];function Pf(a){const e=(a-2451545)/36525,n=o0("earth",e);return Er.map(t=>{const s=o0(t,e),r=[s[0]-n[0],s[1]-n[1],s[2]-n[2]],o=Math.hypot(r[0],r[1],r[2]),i=Math.hypot(s[0],s[1],s[2]),l=Bi[t],c=(s[0]*r[0]+s[1]*r[1]+s[2]*r[2])/(i*o),f=Math.acos(Math.max(-1,Math.min(1,c)));let d=l.H+5*Math.log10(i*o);d+=t==="venus"||t==="mercury"?.012*(f/_e)+4e-6*(f/_e)**3:t==="mars"?.016*(f/_e):.005*(f/_e);const u=l0(i0(r)),h=Nf(l.pole[0],l.pole[1]),p=Math.asin(Math.max(-1,Math.min(1,-(h[0]*u[0]+h[1]*u[1]+h[2]*u[2]))));return t==="saturn"&&(d+=-2.6*Math.abs(Math.sin(p))+1.2*Math.sin(p)**2),{name:t,dir:u,mag:d,diameter:l.d1/o,phase:(1+Math.cos(f))/2,sunDir:l0(i0(s.map(m=>-m))),pole:h,tilt:p,flat:l.flat,color:l.color,distance:o}})}function If(a,e,n,t,s){return Date.UTC(a,e-1,n)/864e5+24405875e-1+(t-s)/24}const Gn=Math.PI/180,On=8,Ef=7,Of={mercury:.9,venus:.78,mars:1.45,jupiter:.85,saturn:1.05,uranus:.55,neptune:.4};class yo{buffer;count;planetAt;jd=-1;planetData=new Float32Array(Er.length*On);constructor(e,n,t){this.planetAt=t,this.count=t+Er.length;const s=new Float32Array(this.count*On);s.set(n),this.buffer=e.storage({label:"stars",data:s})}static async load(e){let n;try{n=Rf(await(await fc("telescope/sky.bin")).arrayBuffer())}catch(s){console.warn("stars: no catalogue, using the bright list and a made-up field",s),n=[...Uf,...Ff(5e3)]}const t=new Float32Array(n.length*On);return n.forEach(([s,r,o,i],l)=>{const c=s*15*Gn,f=r*Gn;t.set([Math.cos(f)*Math.cos(c),Math.cos(f)*Math.sin(c),Math.sin(f),o,i,l*.618034%1,0,0],l*On)}),new yo(e,t,n.length)}update(e,n,t,s,r){const o=If(e,n,t,s,r);Math.abs(o-this.jd)<1/1440||(this.jd=o,Pf(o).forEach((i,l)=>{this.planetData.set([i.dir[0],i.dir[1],i.dir[2],i.mag,Of[i.name]??.8,-1,0,0],l*On)}),this.buffer.write(this.planetData,this.planetAt*On*4))}}function Rf(a){const e=new DataView(a);if(e.getUint32(0,!0)!==827935571)throw new Error("not a SKY1 catalogue");const n=e.getUint32(4,!0),t=[],s=new Uint16Array(a,8,n),r=new Int16Array(a,8+n*2,n),o=new Uint8Array(a,8+n*4,n),i=new Int8Array(a,8+n*5,n);for(let l=0;l<n;l++){const c=o[l]/20-2;if(c>Ef)break;t.push([s[l]/65536*24,r[l]/32767*90,c,i[l]/60])}if(t.length<1e3)throw new Error("short catalogue");return t}const Uf=[[6.752,-16.716,-1.46,0],[14.261,19.182,-.05,1.23],[18.616,38.784,.03,0],[5.278,45.998,.08,.8],[5.242,-8.202,.13,-.03],[7.655,5.225,.34,.42],[5.919,7.407,.5,1.85],[19.846,8.868,.76,.22],[4.599,16.509,.86,1.54],[16.49,-26.432,.96,1.83],[13.42,-11.161,.97,-.23],[7.755,28.026,1.14,1],[22.961,-29.622,1.16,.09],[20.69,45.28,1.25,.09],[10.14,11.967,1.35,-.11],[6.977,-28.972,1.5,-.21],[7.577,31.888,1.58,.03],[17.56,-37.104,1.62,-.22],[5.419,6.35,1.64,-.22],[5.438,28.608,1.65,-.13],[5.604,-1.202,1.69,-.18],[5.679,-1.943,1.77,-.21],[5.533,-.299,2.23,-.22],[12.9,55.96,1.76,-.02],[11.062,61.751,1.79,1.07],[3.405,49.861,1.79,.48],[7.14,-26.393,1.83,.68],[18.403,-34.385,1.85,-.03],[13.792,49.313,1.86,-.19],[5.992,44.948,1.9,.08],[6.629,16.399,1.92,0],[6.378,-17.956,1.98,-.24],[2.53,89.264,1.98,.6],[9.46,-8.659,1.98,1.44],[2.12,23.463,2,1.15],[.727,-17.987,2.02,1.02],[18.921,-26.297,2.05,-.13],[5.796,-9.67,2.06,-.18],[.14,29.091,2.06,-.11],[1.162,35.621,2.05,1.58],[17.582,12.56,2.07,.15],[14.845,74.156,2.08,1.47],[3.136,40.956,2.1,-.05],[11.818,14.572,2.13,.09],[2.065,42.33,2.1,1.37],[13.399,54.925,2.04,.02],[11.031,56.383,2.37,-.02],[11.897,53.695,2.44,0],[12.257,57.033,3.31,.08],[.153,59.15,2.27,.34],[.675,56.537,2.24,1.17],[.945,60.717,2.15,-.15],[1.43,60.235,2.68,.13],[1.907,63.67,3.37,-.15],[21.31,62.585,2.45,.22],[21.736,9.875,2.39,1.52],[23.063,28.083,2.42,1.67],[23.079,15.205,2.48,-.04],[.22,15.184,2.83,-.23],[20.37,40.257,2.23,.67],[20.77,33.97,2.48,1.03],[19.512,27.96,3.05,1.13],[17.943,51.489,2.23,1.52],[17.507,52.301,2.79,.98],[15.578,26.715,2.23,-.02],[14.75,27.074,2.37,.97],[15.738,6.426,2.63,1.17],[14.848,-16.042,2.75,.15],[17.173,-15.725,2.43,.06],[3.038,4.09,2.53,1.64],[3.791,24.105,2.87,-.09],[3.763,24.367,3.7,-.07],[3.772,23.948,3.87,-.1],[3.749,24.113,4.18,-.1],[3.819,24.053,3.62,-.08],[5.627,21.142,3,-.19],[5.545,-17.822,2.58,.21],[5.471,-20.759,2.84,.81],[22.096,-.32,2.95,.98],[21.526,-5.571,2.9,.83],[21.784,-16.127,2.85,.18],[13.036,10.959,2.85,.94],[12.694,-1.449,2.74,.36],[10.333,19.842,2,1.13],[11.235,20.524,2.56,.12],[13.911,18.398,2.68,.58],[12.934,38.318,2.88,-.12],[14.073,64.376,3.65,-.05],[15.345,71.834,3,.05],[16.504,21.49,2.77,.94],[16.688,31.603,2.81,.65],[19.771,10.613,2.72,1.5],[19.75,45.131,2.87,-.03],[18.835,33.363,3.5,0],[18.982,32.69,3.25,-.05],[18.35,-29.828,2.7,1.38],[19.044,-29.88,2.6,.08],[18.466,-25.422,2.8,1.04],[16.006,-22.622,2.3,-.12],[16.091,-19.806,2.6,-.07],[17.622,-42.998,1.86,.4],[18.097,-30.424,2.98,1],[17.244,14.39,3.1,1.16],[17.725,4.567,2.76,1.17],[1.629,-57.237,.46,-.16],[22.137,-46.961,1.74,-.07],[.438,-42.306,2.4,1.09],[9.133,-43.433,2.21,1.66],[4.33,15.627,3.65,.99],[4.477,15.871,3.4,.17],[4.382,17.543,3.84,.98],[3.964,40.01,2.9,-.2],[3.715,47.788,3,-.13],[23.655,77.632,3.21,1.03],[21.478,70.561,3.23,-.2],[20.188,-.821,3.2,1.3],[10.123,16.763,3.5,-.03],[9.764,23.774,2.98,.81],[11.161,44.498,3,1.14],[10.372,41.499,3.45,.03],[8.976,11.858,4.25,1.08],[8.275,9.186,3.52,1.48],[7.302,16.54,3.58,-.1],[6.383,22.507,2.87,1.64],[6.248,22.514,3.31,1.62],[7.335,21.982,3.53,0],[7.721,28.884,3.57,1.12],[19.425,3.115,3.36,.32]];function Ff(a){let e=1234567;const n=()=>(e=e*1664525+1013904223>>>0,e/4294967296),t=[192.85948*Gn,27.12825*Gn],s=[Math.cos(t[1])*Math.cos(t[0]),Math.cos(t[1])*Math.sin(t[0]),Math.sin(t[1])],r=[];for(;r.length<a;){const o=n()*2-1,i=n()*Math.PI*2,l=Math.sqrt(1-o*o),c=[l*Math.cos(i),l*Math.sin(i),o],f=Math.asin(c[0]*s[0]+c[1]*s[1]+c[2]*s[2]);if(n()>.25+.75*Math.exp(-(f*f)/.08))continue;const d=(Math.atan2(c[1],c[0])/Gn+360)%360/15,u=Math.asin(o)/Gn,h=3.6+Math.pow(n(),.55)*2.6;r.push([d,u,h,n()*1.6-.2])}return r}const Df={havens:.75,dust:1,sky:8,skyLight:1.3,clouds:2.4,dayCard:.5,nightCard:.065},Qs=[[0,.09,.55],[4.5,.09,.4],[6.2,.12,.25],[8.5,.1,.55],[12,.12,.95],[15,.15,1.25],[18,.18,1.4],[20,.13,1],[24,.09,.55]],Wf=[1,.76,.45],Hf=[.45,.55,1.5],qf=[.82,1,.8],Bf=[1.12,1,1.36],$f=[1.9,1,1.7],Vf=[1.14,.92,1.08],Gf=[.72,.84,1.24],jf=[1.04,1,.84],Kf=[.62,.84,1.5],Zf=[.94,.96,1.12],Yf=[1.04,.94,1.16],Xf=[1.12,.86,1.3];function Qf(a,e,n){const t=(a%24+24)%24;let s=0;for(;s<Qs.length-2&&Qs[s+1][0]<=t;)s++;const r=Qs[s],o=Qs[s+1],i=(t-r[0])/(o[0]-r[0]),l=i*i*(3-2*i),c=Ve(5,45,e),f=Ve(-2,35,e),d=Ve(-16,-6,e)*(1-Ve(-2,4,e)),u=Ve(-1,5,e)*(1-Ve(12,24,e)),h=Ve(-15,-9,e)*(1-Ve(-6,-2,e)),p=qf.map((b,x)=>(1+(n.sky-1)*c)*(1+(b-1)*f)*(1+($f[x]-1)*d)*(1+(Vf[x]-1)*u)*(1+1.5*h)),m=Ve(-6,10,e),g=Ve(-6,2,e)*(1-Ve(10,22,e)),v=t<12,y=Bf.map((b,x)=>(1+(n.skyLight*b-1)*m)*(1+((v?Kf:Zf)[x]-1)*g)),w=(v?Gf:jf).map(b=>1+(b-1)*g);return{havens:n.havens,dust:(r[1]+(o[1]-r[1])*l)*n.dust,dustHeight:r[2]+(o[2]-r[2])*l,dustColor:Wf,night:Hf,paint:p,farKm:10,shade:y,haze:w}}function Jf(a,e){const n=Ve(-4,20,a),t=Ve(-6,2,a)*(1-Ve(8,25,a)),s=Yf.map((r,o)=>1+(r+(Xf[o]-r)*t-1)*Ve(-6,0,a));return{lit:1+(e.clouds-1)*n,shade:1+(e.clouds*.7-1)*n,belly:s}}function Ve(a,e,n){const t=Math.max(0,Math.min(1,(n-a)/(e-a)));return t*t*(3-2*t)}function ed(a,e,n){const t=n.dayCard*Math.pow(a/.3,.14),s=n.nightCard*Math.pow(a/.012,.16);return Math.exp(Math.log(t)*(1-e)+Math.log(s)*e)}const le=Math.PI/180,Se=-73.5,oe=0,q={cx:0,cz:0,points:8,rTip:800,rIn:540,rot:0,tipRound:40,notchRound:60,wander:12},Kt={w:32,crest:[8,13],building:36},B={cx:0,cz:0,r:300,wander:16,foot:318,topY:31.1,ring:{r:327,width:18}},rv={cx:B.cx,cz:B.cz,topY:B.topY,r:B.r},jn={x:B.cx,z:B.cz,y:B.topY,baseR:64,baseH:26,petals:6,petalH:58,needleH:128},Za=[0,45,90,135,180,225,270,315].map(a=>a+q.rot),Js=(a,e)=>({kind:"top",a0:(a+q.rot)*le,a1:(e+q.rot)*le,r0:92,r1:170,steps:3,drop:4}),ea=(a,e)=>({kind:"flank",a0:(a+q.rot)*le,a1:(e+q.rot)*le,r0:92,r1:B.r,steps:6,drop:5.2}),fn={rampWidth:6,wedges:[Js(4,41),ea(49,83),Js(97,131),ea(139,176),Js(184,221),ea(229,266),Js(274,311),ea(319,356)]},Or=fn.rampWidth/2+.55,Hn=fn.wedges[1],td=a=>Hn.r0+(Hn.r1-Hn.r0)/Hn.steps*(Hn.steps+.6-a),c0=(90+q.rot)*le,f0=(a,e)=>[Math.round(Math.cos(c0)*a*10)/10,Math.round(Math.sin(c0)*a*10)/10,e],ye={width:14,landings:[f0(B.ring.r-1,oe),...[1,2,3,4,5,6].map(a=>f0(td(a),Math.round((B.topY-Hn.drop*(6-a))*10)/10))]},La={x:B.cx,z:B.cz,floorY:-24,ceilY:14,r:110,portal:{angle:112.5+q.rot,y:oe}},$i={landing:2},nd={half:11,z0:ye.landings[ye.landings.length-1][1]-10},cr={x:0,z:462,paved:92},sd={x0:-38,x1:38,z1:372},d0={x:0,z:580,yaw:Math.PI,height:38,close:{x0:-58,x1:58,z0:-66,z1:54}},va={x:470,z:0,yaw:-Math.PI/2,spireH:95,close:{x0:-90,x1:74,z0:-64,z1:80}},at={x:-500,z:0,rx:110,rz:100},Kn=1/Math.cos(Math.PI/16),Le={x:760,z:0,width:14,towerR:7.5},we={canal:[[534,0],[600,0]],tank:{x:645,z:0,rx:45,rz:18},width:8,bed:-1.6,cascade:[-.45,-23,-48.9,-74.3],plain:{path:[[830,0],[1150,25],[1600,-15],[2300,40],[3200,0],[4400,60],[6e3,20]],halfWidth:7,level:Se-.8,bed:Se-2}},fe={ring:{r0:B.ring.r-B.ring.width/2,r1:B.ring.r+B.ring.width/2},avenue:16,foot:{half:18,r:B.ring.r+B.ring.width/2+18},tip:{half:22,r:690},lookout:{r:728,radius:10}},rt=Za.flatMap(a=>[0,9,16,22.5,29,36].map(e=>a+e)),ad=["east","se","south","sw","west","nw","n","ne"],Te=Za.map(a=>{const e=ad[Math.round((a%360+360)%360/45)%8];return{name:e,tip:a,role:e==="south"?"civic":e==="east"?"palace":e==="west"?"market":"homes"}});[...Te.map(a=>a.name)];function de(a,e){return[q.cx+a*Math.cos(e*le),q.cz+a*Math.sin(e*le)]}function Be(a,e,n){const t=Math.cos(a.tip*le),s=Math.sin(a.tip*le);return[q.cx+t*e-s*n,q.cz+s*e+t*n]}function Jn(a,e,n){const t=Math.cos(a.tip*le),s=Math.sin(a.tip*le),r=e-q.cx,o=n-q.cz;return[t*r+s*o,-s*r+t*o]}function Vi(a,e,n){const t=Math.max(n-Math.abs(a-e),0)/n;return Math.min(a,e)-t*t*n*.25}const rd=(a,e,n)=>-Vi(-a,-e,n),Gi=Math.PI/q.points,Os=Math.cos(Gi),Rs=Math.sin(Gi),u0=Math.cos(-0*le),h0=Math.sin(-0*le),Rr=q.rTip,ji=q.rIn*Os,Ki=q.rIn*Rs,Yt=(()=>{const a=ji-Rr,e=Ki,n=Math.hypot(a,e);return[e/n,-a/n]})(),p0=(()=>{const a=-Yt[0]*Rs+Yt[1]*Os;return[Yt[0]+2*a*Rs,Yt[1]-2*a*Os]})();function et(a,e){let n=a-q.cx,t=e-q.cz;const s=u0*n-h0*t;if(t=h0*n+u0*t,n=Math.abs(s),t=Math.abs(t),t>n){const c=n;n=t,t=c}const r=-n*Rs+t*Os;r>0&&(n+=2*r*Rs,t-=2*r*Os);const o=(n-Rr)*Yt[0]+t*Yt[1],i=(n-Rr)*Yt[0]-t*Yt[1],l=(n-ji)*p0[0]+(t-Ki)*p0[1];return Vi(rd(o,i,q.tipRound),l,q.notchRound)}function xa(a,e=0){const n=Math.cos(a*le),t=Math.sin(a*le);let s=0,r=q.rTip+100;for(let o=0;o<48;o++){const i=(s+r)/2;et(q.cx+n*i,q.cz+t*i)<-e?s=i:r=i}return(s+r)/2}function Ur(a){const{x0:e,x1:n,z0:t,z1:s}=a.close,r=Math.cos(a.yaw),o=Math.sin(a.yaw);return[[e,t],[n,t],[n,s],[e,s]].map(([i,l])=>[a.x+r*i+o*l,a.z-o*i+r*l])}function Zi(a){let e=a>>>0;return()=>{e=e+1831565813>>>0;let n=e;return n=Math.imul(n^n>>>15,n|1),n^=n+Math.imul(n^n>>>7,n|61),((n^n>>>14)>>>0)/4294967296}}const st=(a,e,n)=>e+(n-e)*a(),Us=a=>1.3*a+4,od={civic:{fork:470,pts:[[500,138],[562,100]]},palace:{fork:470,pts:[[520,128],[588,92]]},market:{fork:470,pts:[[500,146],[546,120]]},homes:{fork:420,pts:[[500,100],[600,40]]}};function id(){const a=Zi(20903),e=[],n=[];for(let t=0;t<8;t++){const s=q.rot+22.5+45*t,r=st(a,-3,3);n.push(e.length),e.push({kind:"trunk",parent:-1,district:"land",hw:[20,14],crest:[14,9],pts:[de(B.foot,s+r),de(430,s+r*.4+st(a,-1,1)),de(q.rIn+6,s)]})}for(const t of Te){const s=od[t.role];for(const r of[-1,1]){const o=((Math.round((t.tip-q.rot)/45)+(r>0?0:-1))%8+8)%8,i=e[n[o]],l=Yi(i.pts,s.fork),c=()=>st(a,-4,4),f=[l,...s.pts.map(([L,T])=>Be(t,L+c(),r*(T+c())))],d=e.length;e.push({kind:"branch",parent:n[o],district:t.name,hw:[12,7],crest:[9,4],pts:f});const u=t.role==="homes",h=u?.62:.94,p=Qi(f,h),m=Ji(f,h),g=r*55*le*(u?1:1.15),v=Math.cos(g),y=Math.sin(g),[w,b]=[m[0]*v-m[1]*y,m[0]*y+m[1]*v],[x,M]=Jn(t,p[0],p[1]),[z,A]=Jn(t,p[0]+w,p[1]+b),_=Math.sign(M)*(A-M)>0?1:-1,k=u?50:34,S=Be(t,x+(z-x)*k*_,M+(A-M)*k*_);e.push({kind:"twig",parent:d,district:t.name,hw:[7,4],crest:[5,2],pts:[p,S]})}}return e}function Yi(a,e){for(let n=0;n<a.length-1;n++){const t=a[n],s=a[n+1],r=Math.hypot(t[0]-q.cx,t[1]-q.cz),o=Math.hypot(s[0]-q.cx,s[1]-q.cz);if((e-r)*(e-o)<=0){const i=(e-r)/(o-r);return[t[0]+(s[0]-t[0])*i,t[1]+(s[1]-t[1])*i]}}return a[a.length-1]}function cs(a){let e=0;for(let n=1;n<a.length;n++)e+=Math.hypot(a[n][0]-a[n-1][0],a[n][1]-a[n-1][1]);return e}function Xi(a,e){const n=cs(a)*e;let t=0;for(let s=1;s<a.length;s++){const r=Math.hypot(a[s][0]-a[s-1][0],a[s][1]-a[s-1][1]);if(t+r>=n||s===a.length-1)return[s-1,Math.min(1,(n-t)/r)];t+=r}return[0,0]}function Qi(a,e){const[n,t]=Xi(a,e),s=a[n],r=a[n+1];return[s[0]+(r[0]-s[0])*t,s[1]+(r[1]-s[1])*t]}function Ji(a,e){const[n]=Xi(a,e),t=a[n],s=a[n+1],r=Math.hypot(s[0]-t[0],s[1]-t[1]);return[(s[0]-t[0])/r,(s[1]-t[1])/r]}const Nt=id(),Ya=Nt.flatMap((a,e)=>{if(a.kind==="trunk"){const n=Yi(a.pts,B.ring.r);return[{ridge:e,along:Math.hypot(n[0]-a.pts[0][0],n[1]-a.pts[0][1]),at:n,width:22}]}return a.kind==="branch"?[{ridge:e,along:cs(a.pts)*.36,at:Qi(a.pts,.36),width:12}]:[]}),Fr=(a,e)=>Nt[a].hw[0]+(Nt[a].hw[1]-Nt[a].hw[0])*e;function m0(a,e,n){const t=Nt[a],s=cs(t.pts);let r=1/0,o=0;for(let i=0;i<t.pts.length-1;i++){const l=t.pts[i],c=t.pts[i+1],f=c[0]-l[0],d=c[1]-l[1],u=f*f+d*d,h=Math.sqrt(u),p=Math.max(0,Math.min(1,((e-l[0])*f+(n-l[1])*d)/u)),m=Math.hypot(l[0]+f*p-e,l[1]+d*p-n)-Us(Fr(a,(o+p*h)/s));r=Math.min(r,m),o+=h}return r}function Qt(a){let e=0;for(let n=0,t=a.length-1;n<a.length;t=n++)e+=a[t][0]*a[n][1]-a[n][0]*a[t][1];return e/2}function ot(a){let e=1/0,n=1/0,t=-1/0,s=-1/0;for(const[r,o]of a)r<e&&(e=r),r>t&&(t=r),o<n&&(n=o),o>s&&(s=o);return[e,n,t,s]}const Vs=(a,e,n=0)=>a[0]<e[2]+n&&e[0]<a[2]+n&&a[1]<e[3]+n&&e[1]<a[3]+n;function es(a,e,n,t){const s=[],r=o=>{const i=(n[0]-e[0])*(o[1]-e[1])-(n[1]-e[1])*(o[0]-e[0]);return t?i:-i};for(let o=0;o<a.length;o++){const i=a[o],l=a[(o+1)%a.length],c=r(i),f=r(l);if(c>=0&&s.push(i),c>=0!=f>=0){const d=c/(c-f);s.push([i[0]+(l[0]-i[0])*d,i[1]+(l[1]-i[1])*d])}}return s}const ke=a=>Qt(a)>=0?a:[...a].reverse();function el(a,e){let n=ke(a);const t=ke(e);for(let s=0;s<t.length&&n.length>=3;s++)n=es(n,t[s],t[(s+1)%t.length],!0);return n.length>=3?n:[]}function wo(a,e){if(!Vs(ot(a),ot(e)))return[a];if(Math.abs(Qt(el(a,e)))<1e-6)return[a];const n=[];let t=ke(a);const s=ke(e);for(let r=0;r<s.length&&t.length>=3;r++){const o=s[r],i=s[(r+1)%s.length],l=es(t,o,i,!1);l.length>=3&&Math.abs(Qt(l))>1e-6&&n.push(l),t=es(t,o,i,!0)}return n}function bo(a){const e=[...a].sort((r,o)=>r[0]-o[0]||r[1]-o[1]),n=(r,o,i)=>(o[0]-r[0])*(i[1]-r[1])-(o[1]-r[1])*(i[0]-r[0]),t=[],s=[];for(const r of e){for(;t.length>=2&&n(t[t.length-2],t[t.length-1],r)<=0;)t.pop();t.push(r)}for(let r=e.length-1;r>=0;r--){const o=e[r];for(;s.length>=2&&n(s[s.length-2],s[s.length-1],o)<=0;)s.pop();s.push(o)}return ke([...t.slice(0,-1),...s.slice(0,-1)])}const Dr=(a,e,n=16,t=0)=>Array.from({length:n},(s,r)=>[a[0]+Math.cos(t+r/n*Math.PI*2)*e,a[1]+Math.sin(t+r/n*Math.PI*2)*e]),Ta=(a,e,n=8,t=0)=>Dr(a,e/Math.cos(Math.PI/n),n,t);function ld(a,e,n){const t=e[0]-a[0],s=e[1]-a[1],r=Math.hypot(t,s),o=-s/r*n,i=t/r*n;return ke([[a[0]+o,a[1]+i],[e[0]+o,e[1]+i],[e[0]-o,e[1]-i],[a[0]-o,a[1]-i]])}const _t=(a,e,n,t,s)=>ke([Be(a,e,t),Be(a,n,t),Be(a,n,s),Be(a,e,s)]);function gn(a,e){const n=Math.cos(a*le),t=Math.sin(a*le);return{o:[q.cx-t*e,q.cz+n*e],d:[n,t]}}const fr=a=>({o:[a,q.cz],d:[0,1]});function Ca(a,e,n,t){const s=[];for(const r of t)for(let o=Math.floor(e/360)-1;o<=Math.ceil(n/360)+1;o++){const i=r+360*o;i>e+1e-7&&i<n-1e-7&&s.push(i)}return[...new Set(s)].sort((r,o)=>r-o).map(r=>de(a,r))}function vn(a,e,n){const t=[...new Set(n.map(o=>(o%360+360)%360))].sort((o,i)=>o-i);let s=null,r=1/0;for(let o=0;o<t.length;o++){const i=de(e,t[o]),l=de(e,o+1<t.length?t[o+1]:t[0]+360),c=l[0]-i[0],f=l[1]-i[1],d=a.d[0]*f-a.d[1]*c;if(Math.abs(d)<1e-12)continue;const u=((i[0]-a.o[0])*f-(i[1]-a.o[1])*c)/d,h=Math.abs(c)>Math.abs(f)?(a.o[0]+a.d[0]*u-i[0])/c:(a.o[1]+a.d[1]*u-i[1])/f;u>0&&h>=-1e-9&&h<=1+1e-9&&u<r&&(r=u,s=[a.o[0]+a.d[0]*u,a.o[1]+a.d[1]*u])}if(!s)throw new Error("layout: a ray missed a ring");return s}const ts=a=>Math.atan2(a[1]-q.cz,a[0]-q.cx)/le;function ft(a,e,n,t,s,r){const o=vn(n,a,s),i=vn(t,a,s),l=vn(n,e,r),c=vn(t,e,r),f=(m,g)=>{const v=ts(m);let y=ts(g);for(;y<v;)y+=360;return[v,y]},[d,u]=f(o,i),[h,p]=f(l,c);return[o,...Ca(a,d,u,s),i,c,...Ca(e,h,p,r).reverse(),l]}const Oe=Array.from({length:144},(a,e)=>q.rot+e*2.5);function Ke(a,e){for(let n=0;n<a.length-1;n++){const t=a[n],s=a[n+1];if((e-t[0])*(e-s[0])<=0&&t[0]!==s[0])return t[1]+(e-t[0])/(s[0]-t[0])*(s[1]-t[1])}throw new Error("layout: off the chord")}const Xa=a=>[de(a,60),...Ca(a,60,120,rt),de(a,120)];function cd(a,e=0,n=_o){const t=n[a],s=Math.cos(t.rot),r=Math.sin(t.rot),o=24;return Array.from({length:o},(i,l)=>{const c=l/o*Math.PI*2,f=Math.cos(c)*(t.rx+e),d=Math.sin(c)*(t.rz+e);return[t.x+s*f-r*d,t.z+r*f+s*d]})}const fd=[-3,45],dr=[-3,16],Z=(a,e,n,t,s,r)=>({id:a,district:e,owner:n,kind:t,poly:s,y:r}),ur=92,Rn=118,Bt=B.r-4,dt=fe.ring.r0,hs={depth:24,z0:ye.landings[4][1]-11},Wr=8;function tl(){const a=ye.landings[$i.landing],e=a[2]+.6+.3;return{x0:-11-8.5,z0:a[1]-4.5,z1:a[1]+4.5,y0:e-1.2,y1:e+5.5}}const Hr=a=>Math.abs(ut(a,90+q.rot))<1;function ut(a,e){let n=(a-e)%360;return n>180&&(n-=360),n<=-180&&(n+=360),n}const dd=(a,e,n)=>{const t=ut(a,e),s=ut(n,e);return t>=0&&t<=(s<0?s+360:s)},g0=(a,e)=>{let n=e-a;for(;n<0;)n+=360;return a+n/2};function nl(){const a=Xa(dt),e=ye.landings[0][1]+18;return[ke([[-18,Ke(a,-18)],[0,Ke(a,0)],[0,e],[-18,e]]),ke([[0,Ke(a,0)],[18,Ke(a,18)],[18,e],[0,e]])]}function ud(){const a=[],e="citadel",n=B.topY,t=La,s=[t.ceilY+8,n+14],r=[-3,n+14],o=[t.ceilY+1,n+14];a.push(Z("citadel/temple",e,"temple","build",Oe.map(p=>de(ur,p)),[t.ceilY+8,n+215]));const i=p=>Hr(p)?[fr(nd.half),fr(-11)]:[gn(p,-Or),gn(p,Or)];for(const p of Za){const[m,g]=i(p),v=Hr(p),y=v?"stair":"causeways",w=v?"citadel/stair":`citadel/causeway-${Math.round(p)}`;a.push(Z(`${w}-in`,e,y,"way",ft(ur,Rn,m,g,Oe,Oe),s)),a.push(Z(w,e,y,"way",ft(Rn,dt,m,g,Oe,rt),r))}nl().forEach((p,m)=>a.push(Z(`citadel/stair-foot-${m}`,e,"stair","way",p,[-3,12])));const l=fn.wedges.map(p=>({w:p,a0:p.a0/le,a1:p.a1/le}));l.forEach(({w:p,a0:m,a1:g},v)=>{const y=l[(v+l.length-1)%l.length],w=l[(v+1)%l.length],b=i(g0(y.a1,m))[1],x=i(g0(g,w.a0))[0];if(a.push(Z(`citadel/terraces-${v}-in`,e,"terraces","build",ft(ur,Rn,b,x,Oe,Oe),s)),p.kind==="flank"){a.push(Z(`citadel/terraces-${v}`,e,"terraces","build",ft(Rn,dt,b,x,Oe,rt),r));return}let M=ft(Rn,Bt,b,x,Oe,Oe);if(b.o[0]===-11&&b.d[0]===0){const A=-11-hs.depth,_=vn(fr(A),Bt,Oe),k=M.findIndex((T,P)=>P>0&&Math.hypot(T[0],T[1])>Rn+1),S=M.slice(0,k),L=M.slice(k).filter(T=>T[0]<A-1e-6);M=[...S,...L,_,[A,hs.z0],[-11,hs.z0]]}a.push(Z(`citadel/terraces-${v}`,e,"terraces","build",M,o));const z=t.portal.angle;if(dd(z,m,g)){const A=gn(z,-Wr),_=gn(z,Wr);a.push(Z(`citadel/dwellings-skin-${v}-a`,e,"dwellings","build",ft(Bt,dt,b,A,Oe,rt),[-3,n+4])),a.push(Z(`citadel/dwellings-skin-${v}-b`,e,"dwellings","build",ft(Bt,dt,_,x,Oe,rt),[-3,n+4])),a.push(Z("citadel/caverns-portal",e,"caverns","build",ft(Bt,dt,A,_,Oe,rt),[-3,n+4])),a.push(Z("citadel/caverns-tunnel",e,"caverns","build",ft(t.r-10,Bt,A,_,Oe,Oe),[t.floorY-3,6])),a.push(Z("citadel/caverns-tunnel-rock",e,"caverns","keep",ft(t.r+2,Bt,A,_,Oe,Oe),[6,t.ceilY]))}else a.push(Z(`citadel/dwellings-skin-${v}`,e,"dwellings","build",ft(Bt,dt,b,x,Oe,rt),[-3,n+4]))});const c=tl(),f=Xa(dt),d=-11-hs.depth,u=-11,h=(p,m,g=d,v=u)=>[[g,p],[v,p],[v,m],[g,m]];return a.push(Z("citadel/dwellings-notch-n",e,"dwellings","build",h(hs.z0,c.z0),[-3,n+4])),a.push(Z("citadel/dwellings-notch-s",e,"dwellings","build",[[d,c.z1],[u,c.z1],[u,Ke(f,u)],...Ca(dt,ts([u,Ke(f,u)]),ts([d,Ke(f,d)]),rt),[d,Ke(f,d)]],[-3,n+4])),a.push(Z("citadel/dwellings-notch-under",e,"dwellings","build",h(c.z0,c.z1),[-3,c.y0])),a.push(Z("citadel/dwellings-notch-over",e,"dwellings","build",h(c.z0,c.z1),[c.y1,n+4])),a.push(Z("citadel/dwellings-notch-behind",e,"dwellings","build",h(c.z0,c.z1,d,c.x0),[c.y0,c.y1])),a.push(Z("citadel/room",e,"room","build",h(c.z0,c.z1,c.x0,u),[c.y0,c.y1])),a.push(Z("citadel/caverns",e,"caverns","build",Dr([t.x,t.z],t.r,48),[t.floorY-3,t.ceilY])),a.push(Z("citadel/caverns-rock",e,"caverns","keep",Dr([t.x,t.z],t.r+2,48),[t.ceilY,t.ceilY+8])),a}function sl(a){const e=[],n=Te.find(_=>_.role==="palace"),t=Te.find(_=>_.role==="market"),s=(_,k,S)=>Jn(_,k,S)[0],r=[...rt].sort((_,k)=>_-k),o=nl();let i=0;for(let _=0;_<r.length;_++){const k=r[_],S=_+1<r.length?r[_+1]:r[0]+360;let L=[ke([de(fe.ring.r0,k),de(fe.ring.r0,S),de(fe.ring.r1,S),de(fe.ring.r1,k)])];for(const T of o)L=L.flatMap(P=>wo(P,T));for(const T of L)e.push(Z(`ways/ring-${i++}`,"ways","streets","way",T,dr))}const l=fe.foot,c=fe.tip,f=fe.avenue/2,d=s(t,at.x,at.z);for(const _ of Te){if(_.role==="civic")continue;e.push(Z(`ways/foot-${_.name}`,"ways","streets","way",_t(_,l.r-l.half,l.r+l.half,-18,l.half),dr)),(_.role==="palace"?[[l.r+l.half,al(va)]]:_.role==="market"?[[l.r+l.half,d-at.rx*Kn],[d+at.rx*Kn,c.r-c.half]]:[[l.r+l.half,c.r-c.half]]).forEach(([S,L],T)=>e.push(Z(`ways/avenue-${_.name}${T?"-out":""}`,"ways","streets","way",_t(_,S,L,-f,f),dr)))}const u=Ur(d0),h=Math.min(...u.map(_=>_[1]));e.push(Z("south/plaza","south","plaza","build",es(ke(Ta([cr.x,cr.z],cr.paved,16,Math.PI/16)),[1,h],[0,h],!0),[-3,22]));const p=Xa(fe.ring.r1),m=sd,g=ye.landings[0][1]+18;e.push(Z("south/stair-square-w","south","plaza","build",ke([[-18,Ke(p,-18)],[m.x0,Ke(p,m.x0)],[m.x0,m.z1],[-18,m.z1]]),[-3,22])),e.push(Z("south/stair-square-m","south","plaza","build",ke([[-18,g],[18,g],[18,m.z1],[-18,m.z1]]),[-3,22])),e.push(Z("south/stair-square-e","south","plaza","build",ke([[m.x1,Ke(p,m.x1)],[18,Ke(p,18)],[18,m.z1],[m.x1,m.z1]]),[-3,22])),e.push(Z("south/hall","south","hall","build",ke(u),[-3,d0.height+10])),e.push(Z("east/palace","east","palace","build",ke(Ur(va)),[-3,va.spireH+8]));const v=we.width/2+1.5,y=Le.towerR+(Le.width/2-v),w=s(n,Le.x,Le.z);e.push(Z("east/gate-n","east","gate","build",_t(n,w-15,w+15,-v-2*y-.5,-v),[-5,60])),e.push(Z("east/gate-s","east","gate","build",_t(n,w-15,w+15,v,v+2*y+.5),[-5,60])),e.push(Z("west/market","west","market","build",ke(hd(at.x,at.z,at.rx*Kn,at.rz*Kn,16)),[-3,25]));for(const _ of Te){if(_.role==="palace")continue;const k=fe.lookout;e.push(Z(`${_.name}/rim`,_.name,"rim","build",bo([..._t(_,c.r-c.half,c.r+c.half,-22,c.half),...Ta(Be(_,k.r,0),k.radius,8)]),[-5,60]))}a.forEach((_,k)=>{_.kind==="pool"&&e.push(Z(`water/pool-${k}`,"water","pools","build",qr(_),[-4,8]))});const b=a.findIndex(_=>_.kind==="tank"),x=a[b],M=12,z=s(n,x.x,x.z);e.push(Z("water/canal","water","canal","build",_t(n,s(n,...we.canal[0]),z-x.rx+4,-M,M),[-4,10])),e.push(Z("water/tank","water","canal","build",qr(x),[-4,10])),e.push(Z("water/sluice","water","canal","build",_t(n,z+x.rx-4,w-15,-M,M),[-4,10])),e.push(Z("water/gate","water","canal","build",_t(n,w-15,w+15,-v,v),[-4,10])),e.push(Z("water/cascade","water","canal","build",_t(n,w+15,s(n,...we.plain.path[0])+10,-M,M),[Se-5,14]));const A=we.plain;for(let _=0;_<A.path.length-1;_++)e.push(Z(`water/plain-${_}`,"water","canal","build",ld(A.path[_],A.path[_+1],A.halfWidth+6),[Se-5,Se+10]));return e}const v0=4;function qr(a){const n=1/Math.cos(Math.PI/12),t=Math.cos(a.rot),s=Math.sin(a.rot);return ke(Array.from({length:12},(r,o)=>{const i=o/12*Math.PI*2,l=Math.cos(i)*(a.rx+v0)*n,c=Math.sin(i)*(a.rz+v0)*n;return[a.x+t*l-s*c,a.z+s*l+t*c]}))}const al=a=>{const e=Te.reduce((n,t)=>Math.abs(ut(t.tip,ts([a.x,a.z])))<Math.abs(ut(n.tip,ts([a.x,a.z])))?t:n);return Math.min(...Ur(a).map(([n,t])=>Jn(e,n,t)[0]))},hd=(a,e,n,t,s)=>Array.from({length:s},(r,o)=>[a+Math.cos(o/s*Math.PI*2)*n,e+Math.sin(o/s*Math.PI*2)*t]);function pd(){const a=[];return Nt.forEach((e,n)=>{const t=cs(e.pts);let s=0;for(let r=0;r<e.pts.length-1;r++){const o=e.pts[r],i=e.pts[r+1],l=Math.hypot(i[0]-o[0],i[1]-o[1]),c=[(i[0]-o[0])/l,(i[1]-o[1])/l],f=Us(Fr(n,s/t)),d=Us(Fr(n,(s+l)/t));let u=[bo([...Ta(o,f,8,Math.PI/8),...Ta(i,d,8,Math.PI/8)])];if(e.kind==="trunk"){const p=(g=>[q.cx+c[0]*g,q.cz+c[1]*g])(fe.ring.r1+2),m=[-c[1],c[0]];u=u.map(g=>es(g,[p[0]-m[0],p[1]-m[1]],[p[0]+m[0],p[1]+m[1]],!1)).filter(g=>g.length>=3)}for(const h of Ya.filter(p=>p.ridge===n&&e.kind!=="trunk")){const p=Ji(e.pts,h.along/t),m=[-p[1],p[0]],g=h.width/2,v=400,y=ke([[h.at[0]-p[0]*g+m[0]*v,h.at[1]-p[1]*g+m[1]*v],[h.at[0]+p[0]*g+m[0]*v,h.at[1]+p[1]*g+m[1]*v],[h.at[0]+p[0]*g-m[0]*v,h.at[1]+p[1]*g-m[1]*v],[h.at[0]-p[0]*g-m[0]*v,h.at[1]-p[1]*g-m[1]*v]]);u=u.flatMap(w=>wo(w,y))}u.forEach((h,p)=>a.push(Z(`land/${e.kind}-${n}-${r}${u.length>1?`-${p}`:""}`,"land","ridges","keep",ke(h),[-3,40]))),s+=l}}),a}function md(a){const e=[],n=a.filter(t=>t.district!=="citadel"||t.id.startsWith("citadel/stair-foot"));for(const t of n)if(!Br(t.poly))throw new Error(`layout: ${t.id} must be convex to be cut out of the town`);for(const t of Te){let s=[];const r=rt.filter(o=>Math.abs(ut(o,t.tip))<=22.500001).map(o=>t.tip+ut(o,t.tip)).sort((o,i)=>o-i);for(let o=0;o<r.length-1;o++){const i=r[o],l=r[o+1],c=es(ke([de(fe.ring.r1,i),de(fe.ring.r1,l),x0(t,l),x0(t,i)]),Be(t,fe.tip.r,-1),Be(t,fe.tip.r,1),!0);c.length>=3&&s.push(ke(c))}for(const o of n){const i=ot(o.poly);s=s.flatMap(l=>Vs(ot(l),i)?wo(l,o.poly):[l])}gd(s.filter(o=>Math.abs(Qt(o))>.001)).filter(o=>Math.abs(Qt(o))>12).forEach((o,i)=>e.push(Z(`${t.name}/town-${i}`,t.name,"town","build",o,fd)))}return e}function gd(a){const e=a.map(n=>({q:n,a:Math.abs(Qt(n)),box:ot(n),alive:!0}));for(let n=!0;n;){n=!1;for(let t=0;t<e.length;t++)if(e[t].alive)for(let s=t+1;s<e.length;s++){if(!e[s].alive||!Vs(e[t].box,e[s].box,1e-6))continue;const r=bo([...e[t].q,...e[s].q]),o=Math.abs(Qt(r));o<=(e[t].a+e[s].a)*(1+1e-9)+1e-6&&(e[t]={q:vd(r),a:o,box:ot(r),alive:!0},e[s].alive=!1,n=!0)}}return e.filter(n=>n.alive).map(n=>n.q)}function vd(a){const e=a.filter((n,t)=>{const s=a[(t-1+a.length)%a.length],r=a[(t+1)%a.length],o=(n[0]-s[0])*(r[1]-s[1])-(n[1]-s[1])*(r[0]-s[0]);return Math.abs(o)>1e-6*(1+Math.hypot(r[0]-s[0],r[1]-s[1])**2)});return e.length>=3?e:a}function x0(a,e){const n=ut(e,a.tip)>=0?1:-1,t=de(q.rTip,a.tip),s=de(q.rIn,a.tip+n*22.5),r=s[0]-t[0],o=s[1]-t[1],i=Math.hypot(r,o);let l=o/i,c=-r/i;l*(q.cx-t[0])+c*(q.cz-t[1])<0&&(l=-l,c=-c);const f=Kt.building,d=[t[0]+l*f,t[1]+c*f],u=gn(e,0),h=u.d[0]*o-u.d[1]*r,p=((d[0]-u.o[0])*o-(d[1]-u.o[1])*r)/h;return[u.o[0]+u.d[0]*p,u.o[1]+u.d[1]*p]}function Br(a){let e=0;for(let n=0;n<a.length;n++){const t=a[n],s=a[(n+1)%a.length],r=a[(n+2)%a.length],o=(s[0]-t[0])*(r[1]-s[1])-(s[1]-t[1])*(r[0]-s[0]);if(!(Math.abs(o)<1e-7*(1+Math.hypot(r[0]-t[0],r[1]-t[1])**2))){if(e===0)e=Math.sign(o);else if(Math.sign(o)!==e)return!1}}return!0}const ps=8;function xd(a){const e=Zi(36865),n=[],t=a.filter(i=>i.district!=="citadel").map(i=>({poly:i.poly,box:ot(i.poly)})),s=i=>{const l=Math.max(i.rx,i.rz)+ps;if(et(i.x,i.z)>-36-Math.min(i.rx,i.rz)-ps||Math.hypot(i.x-q.cx,i.z-q.cz)<fe.ring.r1+Math.min(i.rx,i.rz)+ps)return!1;const c=[];for(let u=0;u<Nt.length;u++){const h=m0(u,i.x,i.z);if(h<Math.min(i.rx,i.rz)+ps)return!1;h<l&&c.push(u)}const f=cd(0,ps,[i]),d=ot(f);for(const[u,h]of f){if(et(u,h)>-36||Math.hypot(u-q.cx,h-q.cz)<fe.ring.r1)return!1;for(const p of c)if(m0(p,u,h)<0)return!1}for(const u of t)if(Vs(d,u.box)&&y0(f,u.poly)>.01)return!1;for(const u of n)if(y0(f,qr(u))>.01)return!1;return!0},r=(i,l,c,f,d,u=40)=>{const h=(i.tip+st(e,-30,30))*le;for(let p=0;p<=u;p+=4){const m=p===0?1:Math.ceil(2*Math.PI*p/6),g=e()*Math.PI*2;for(let v=0;v<m;v++){const y=g+v/m*Math.PI*2,[w,b]=Be(i,l+Math.cos(y)*p,c+Math.sin(y)*p),x={x:w,z:b,rx:f,rz:d,rot:h,kind:"pool",district:i.name};if(s(x))return n.push(x),!0}}return!1};for(const i of Te)if(i.role==="homes"){for(const l of[-1,1])r(i,486,l*150,st(e,11,15),st(e,8,10)),r(i,574,l*104,st(e,10,13),st(e,7,9));r(i,646,(e()<.5?-1:1)*32,st(e,9,11),st(e,6,8))}else if(i.role==="civic")for(const l of[-1,1])r(i,440,l*150,13,9,50),r(i,596,l*96,10,7,30);else if(i.role==="palace")for(const l of[-1,1])r(i,450,l*140,13,9,50),r(i,600,l*70,11,8,30);else{for(const l of[-1,1])r(i,440,l*150,13,9,50),r(i,600,l*70,10,7,30);r(i,646,(e()<.5?-1:1)*32,10,7)}for(let i=0;i<8;i++){const l=q.rot+22.5+45*i;for(const c of[-1,1]){const f=Te.find(p=>Math.abs(ut(p.tip,l+c*22.5))<1),d=de(368,l+c*9.5),[u,h]=Jn(f,d[0],d[1]);r(f,u,h,st(e,9,11),st(e,6.5,8),24)}}const o=we.tank;return n.push({x:o.x,z:o.z,rx:o.rx,rz:o.rz,rot:0,kind:"tank",district:"water"}),n}function y0(a,e){if(!Vs(ot(a),ot(e)))return 0;if(Br(a)&&Br(e))return Math.abs(Qt(el(a,e)));const[n,t,s,r]=ot(a),[o,i,l,c]=ot(e),f=Math.max(n,o),d=Math.min(s,l),u=Math.max(t,i),h=Math.min(r,c),p=.5;let m=0;for(let g=f+p/2;g<d;g+=p)for(let v=u+p/2;v<h;v+=p)w0(a,g,v)&&w0(e,g,v)&&m++;return m*p*p}function w0(a,e,n){let t=!1;for(let s=0,r=a.length-1;s<a.length;r=s++){const[o,i]=a[s],[l,c]=a[r];i>n!=c>n&&e<(l-o)*(n-i)/(c-i)+o&&(t=!t)}return t}const _o=xd(sl([{...we.tank,rot:0,kind:"tank",district:"water"}]));function yd(a){const e=[];let n=!1;const t=()=>(n||(n=!0,e.push(...a())),e);return new Proxy(e,{get:(s,r)=>{const o=t(),i=Reflect.get(o,r,o);return typeof i=="function"?i.bind(o):i},has:(s,r)=>Reflect.has(t(),r),ownKeys:()=>Reflect.ownKeys(t()),getOwnPropertyDescriptor:(s,r)=>Reflect.getOwnPropertyDescriptor(t(),r)})}yd(()=>{const a=[...ud(),...sl(_o),...pd()];return[...a,...md(a)]});(()=>{const a=[],e=(d,u,h,p,m,g)=>{const v=Math.hypot(g[0],g[1]);a.push({id:d,between:u,p:[h[0],p,h[1]],width:m,dir:[g[0]/v,g[1]/v]})},n=d=>[Math.cos(d*le),Math.sin(d*le)],t=d=>[-Math.sin(d*le),Math.cos(d*le)];for(let d=0;d<8;d++){const u=q.rot+22.5+45*d,h=Te.find(g=>Math.abs(ut(g.tip,u-22.5))<1),p=Te.find(g=>Math.abs(ut(g.tip,u+22.5))<1),m=Ya.find(g=>g.ridge===d);e(`cut/${h.name}-${p.name}`,[h.name,p.name],m.at,oe,B.ring.width,t(u))}for(const d of Za)Hr(d)||e(`citadel/spoke-${Math.round(d)}`,["citadel","ways"],vn(gn(d,0),dt,rt),oe,2*Or,n(d));const s=ye.landings[0][1]+18;e("citadel/stair-ring-w",["citadel","ways"],[-18,B.ring.r],oe,B.ring.width,[-1,0]),e("citadel/stair-ring-e",["citadel","ways"],[18,B.ring.r],oe,B.ring.width,[1,0]),e("citadel/stair-foot",["citadel","south"],[0,s],oe,36,[0,1]);const r=Xa(fe.ring.r1);e("south/ring-w",["ways","south"],[-28,Ke(r,-28)],oe,20,[0,1]),e("south/ring-e",["ways","south"],[28,Ke(r,28)],oe,20,[0,1]);const o=La.portal.angle;e("citadel/portal",["ways","citadel"],vn(gn(o,0),dt,rt),La.portal.y,2*Wr,[-Math.cos(o*le),-Math.sin(o*le)]);const i=ye.landings[$i.landing];e("citadel/room-door",["citadel","citadel"],[-11,i[1]-3.3],tl().y0+1.2,1.6,[-1,0]);const l=Te.find(d=>d.role==="palace"),c=Te.find(d=>d.role==="market");e("east/palace-front",["ways","east"],Be(l,al(va),0),oe,fe.avenue,n(l.tip)),e("east/canal-head",["east","water"],Be(l,we.canal[0][0],0),oe,24,n(l.tip)),e("east/water-gate",["east","water"],[Le.x,Le.z],oe,Le.width,n(l.tip));const f=Jn(c,at.x,at.z)[0];e("west/market-in",["ways","west"],Be(c,f-at.rx*Kn,0),oe,fe.avenue,n(c.tip)),e("west/market-out",["west","ways"],Be(c,f+at.rx*Kn,0),oe,fe.avenue,n(c.tip));for(const d of Te)(d.role==="homes"||d.role==="market")&&e(`${d.name}/tip`,["ways",d.name],Be(d,fe.tip.r-fe.tip.half,0),oe,fe.avenue,n(d.tip));return a})();[...Te.filter(a=>a.role==="homes").map(a=>({district:a.name,triangles:115e3,lights:250,colliders:30}))];const rl=8,wd=La.portal.angle*Math.PI/180,Na=wd+Math.PI/2,b0=[Math.cos(Na),Math.sin(Na)],Pa=[-Math.sin(Na),Math.cos(Na)],ns=20,ta=(a,e)=>[jn.x+b0[0]*(a-ns)+Pa[0]*e,jn.z+b0[1]*(a-ns)+Pa[1]*e],_0=a=>rl+a,Me=-24,na=1.6,ss={back:-296,half:8,floor:oe+.02-rl},k0=(Me-ss.floor)/4,Zt={u0:15.5,u1:24.5,flights:[-282,-232,-182,-132].map((a,e)=>({v0:a,v1:a+8.5,y0:ss.floor+e*k0,y1:ss.floor+(e+1)*k0})),foot:-54.5,ceil:5.4},Fs={name:"colonnade",u0:10,u1:30,v0:-52.9,v1:-31.5,floor:Me,ceil:Me+11},Lt={name:"hall",u0:2,u1:38,v0:-29.5,v1:6,floor:Me,ceil:Me+15},Ia={name:"grotto",u0:-28,u1:-4,v0:-26,v1:2,floor:Me-1.5,ceil:Me+9.5},Ea={name:"shrine",u0:44,u1:56,v0:-20,v1:-4,floor:Me+1.2,ceil:Me+10.5},bd=[Fs,Lt,Ia,Ea],_d={v1:Lt.v1+3.6},kd={v0:Lt.v1-8.5,v1:Lt.v1,floor:Me-1};Zt.u0,Zt.u1,Zt.foot,Fs.v0,Me+8.4,ns-5,ns+5,Fs.v1,Lt.v0,Me+8.4,Ia.u1,Lt.u0,Ia.floor,Lt.floor,Me+6,Lt.u1,Ea.u0,Lt.floor,Ea.floor,Me+6.5;const hr=2.5,_s={u0:Ia.u0-na-hr,u1:Ea.u1+na+hr,v0:Fs.v0-na-hr,v1:_d.v1+na+2,y0:Me-4,y1:Me+18},z0={u0:Zt.u0-2,u1:Zt.u1+2,v0:Zt.flights[0].v0+12,v1:Zt.foot+4,y0:Me-4,y1:ss.floor+Zt.ceil+1,fade:24},zd={u0:_s.u0-1,u1:_s.u1+1,v0:_s.v0-1,v1:_s.v1+1},M0=ss.half-.8,Md={u0:ns-M0,u1:ns+M0,v0:ss.back-.5,v1:Fs.v0};Math.min(...bd.map(a=>a.floor),kd.floor)-.8;function Sd(){const a=n=>{const t=[ta(n.u0,n.v0),ta(n.u1,n.v0),ta(n.u1,n.v1),ta(n.u0,n.v1)];return[Math.min(...t.map(s=>s[0])),Math.min(...t.map(s=>s[1])),Math.max(...t.map(s=>s[0])),Math.max(...t.map(s=>s[1]))]},e=(n,t,s,r)=>{const[o,i,l,c]=a(n),[f,d,u,h]=a(r);return[[o,_0(n.y0),i,t],[l,_0(n.y1),c,1],[...s,0],[f,d,u,h]]};return[...e(_s,0,[0,0,0],zd),...e(z0,z0.fade,[-Pa[0],0,-Pa[1]],Md)]}const S0={latitude:33.2,longitude:-111.6,utcOffset:-7},A0=1.1,sa={year:2026,doy:j1(2026,8,28),hour:16,seconds:1200},Ad=Sd();class Ld{constructor(e,n){this.kit=e,this.terrain=n,this.world=e.uniforms(ga.structs.World,"world"),e.setGlobals(this.world),this.atmo=new r1(e),this.shadows=new c1(e,ma),this.clouds=new ef(e),this.aurora=new Sf(e),this.sky=new Lf(this.aurora,this.clouds),this.weatherU=e.uniforms(ga.structs.WeatherU,"weather"),e.shareGroup(Es,ga,{transmittanceLut:this.atmo.transmittance,multiScatLut:this.atmo.multiScat,skyViewLut:this.atmo.skyView,aerialLut:this.atmo.aerial,shadowMap:this.shadows.map,skyIrradiance:this.atmo.irradiance,heights:n.heightTex,terrainShadow:this.shadows.terrain,...this.clouds.shared,weatherU:this.weatherU,auroraDome:this.aurora.dome},"world"),this.shadows.init(),this.clouds.init(),this.aurora.init(),n.onChange.push(()=>this.shadows.invalidate());let s=Ba(e,[0,0,0,0],1,"milkyway.none");this.milky=new Qn(()=>s);const o=new Promise(i=>{this.later=i}).then(()=>pc(e,qa("sky/milkyway.webp"),{mips:!0,label:"milkyway"})).then(i=>{s=i},i=>console.warn("sky: no milky way",i));this.starsLoad=yo.load(e),this.loaded=Promise.all([o,this.starsLoad]).then(()=>{})}world;atmo;shadows;clouds;aurora;sky;weatherU;stars=null;time={year:sa.year,doy:sa.doy,hour:sa.hour,hourSpeed:24/sa.seconds,daySpeed:0};look={haze:.6,rayleigh:1.4,ambient:1,sun:1,wind:3.5};daylight={...Df};night={stars:1,milkyWay:1,glow:1,ambient:4e-4,moonSize:9};windDir=[.8,.6];lamps=[];exposure=8;resetExposure=!0;exposureGain=1;state=Ko(this.time,S0);milky;starsLoad;loaded;later=()=>{};tLut=null;tLutVersion=-1;skyUp=.05;reading=!1;readHour=-1;frame=0;lastScrub=-1e9;clockWas=[this.time.hour,this.time.doy];async draw(e,n){n("sky",()=>e.fullscreen(Lc,{label:"sky",depthCompare:"greater-equal",depthWrite:!1,bind:{milkyTex:this.milky}})),n("aurora",()=>this.aurora.draw(e));const t=this.stars=await this.starsLoad;n("stars",()=>e.draw(Fc,{label:"stars",topology:"triangle-strip",count:4,instances:t.count,cull:"none",blend:"add",depthWrite:!1,depthCompare:"greater-equal",bind:{stars:t.buffer},enabled:()=>this.state.night>.001}))}update(e,n){const t=this.time,s=this.kit;Math.abs(t.hour-this.clockWas[0])+Math.abs(t.doy-this.clockWas[1])*24>.02&&(this.lastScrub=performance.now()),Y1(t,e),this.clockWas=[t.hour,t.doy];const r=this.state=Ko(t,S0);this.stars?.update(t.year,r.month,r.day,t.hour,r.utcOffset),this.atmo.setLights(r.sun.dir,this.look.sun,r.moon.dir,r.moonSky*this.look.sun),this.atmo.setAir(Qf(t.hour,r.sun.altitude,this.daylight)),this.clouds.paint=Jf(r.sun.altitude,this.daylight);const o=r.key,i=o.scale*this.look.sun,l=r.night;this.clouds.update(t,n.position,o.dir,n.fovY,s.size.render[1],this.night.glow*.001);const c=this.sunTransmittance(o.dir[1],n.position[1]),f=(.2126*c[0]+.7152*c[1]+.0722*c[2])*i,d=this.clouds.light(f*Math.max(o.dir[1],0)/Math.PI,Math.max(this.skyUp,0)*this.look.ambient)+this.night.ambient*.6*l+this.aurora.light,u=Math.max(d,1e-7),h=ed(u,l,this.daylight)/u*this.exposureGain,p=performance.now()-this.lastScrub<400;this.exposure=this.frame<3||this.resetExposure?h:Math.exp(Math.log(this.exposure)+(Math.log(h)-Math.log(this.exposure))*Math.min(1,e*(p?20:2.5))),this.resetExposure=!1,this.shadows.update(n,o.dir),this.aurora.update(e,t,l,this.exposure);const m=Array.from({length:16},()=>[0,0,0,0]);this.lamps.slice(0,16).forEach((x,M)=>{m[M]=x});const g=q.cx-n.position[0],v=q.cz-n.position[2],y=Math.hypot(g,v),w=.00455*this.night.moonSize,b=Math.min(1,Math.max(0,(y-650)/850));this.world.set({sunDir:o.dir,sunCos:o.dir[1],moonDir:r.moon.dir,exposure:this.exposure,wind:[this.windDir[0],this.windDir[1],this.look.wind,s.time],cascades:this.shadows.matrices,splits:this.shadows.splits,shadowParams:[this.shadows.texelSize0,2e-5,1.6,o.dir[1]>-.05&&i>1e-4?this.shadows.count:0],site:[A0,6371,s.time,t.hour/24],haze:[this.look.haze,this.look.rayleigh,this.look.ambient,i],...this.terrain.world,sunTrue:[...r.sun.dir,l],moon:[r.moon.illum,w,o.moon?1:0,Wi*this.look.sun/(Math.PI*w*w)],night:[this.night.stars,this.night.milkyWay,this.night.glow,this.night.ambient*l],eqX:r.eq[0],eqY:r.eq[1],eqZ:r.eq[2],...this.aurora.world,lamps:m,glow:[y>1?g/y:0,b,y>1?v/y:0,1],cave:Ad})}passes(){const e=this.state.key.dir;return[...this.atmo.passes(),...this.shadows.terrainPasses(e),...this.shadows.passes,...this.clouds.passes(),...this.aurora.passes()]}after(){if(this.frame++,this.reading)return;const e=this.atmo.version;if(e>0&&e!==this.tLutVersion&&this.frame>2){this.reading=!0,this.atmo.transmittance.read().then(t=>{const s=new Uint16Array(t),r=new Float32Array(s.length);for(let o=0;o<s.length;o++)r[o]=Td(s[o]);this.tLut=r,this.tLutVersion=e,this.reading=!1});return}const n=performance.now()-this.lastScrub<400;(this.frame%(n?2:10)===0||Math.abs(this.time.hour-this.readHour)>.002)&&(this.reading=!0,this.readHour=this.time.hour,this.atmo.irradiance.read(0,64).then(t=>{const s=new Float32Array(t),r=[s[0]+s[4],s[1]+s[5],s[2]+s[6]];this.skyUp=.2126*r[0]+.7152*r[1]+.0722*r[2],this.reading=!1}))}sunTransmittance(e,n){const t=this.tLut;if(!t)return[.8,.75,.6];const s=6360,r=6460,o=s+A0+n/1e3,i=Math.sqrt(r*r-s*s),l=Math.sqrt(Math.max(0,o*o-s*s)),c=o*o*(e*e-1)+r*r,d=(Math.max(0,-o*e+Math.sqrt(Math.max(c,0)))-(r-o))/(l+i-(r-o)),u=l/i,h=Math.min(255,Math.max(0,d*256-.5)),p=Math.min(63,Math.max(0,u*64-.5)),m=Math.floor(h),g=Math.floor(p),v=Math.min(255,m+1),y=Math.min(63,g+1),w=h-m,b=p-g,x=-Math.sqrt(Math.max(0,1-(s/o)**2)),M=Math.min(1,Math.max(0,(e-x+.0045)/.009)),z=M*M*(3-2*M),A=(k,S,L)=>t[(S*256+k)*4+L],_=k=>(A(m,g,k)*(1-w)+A(v,g,k)*w)*(1-b)+(A(m,y,k)*(1-w)+A(v,y,k)*w)*b;return[_(0)*z,_(1)*z,_(2)*z]}}function Td(a){const e=(a&32768)>>15,n=(a&31744)>>10,t=a&1023;return(e?-1:1)*(n===0?6103515625e-14*(t/1024):n===31?t?NaN:1/0:2**(n-15)*(1+t/1024))}const L0=8,D={bark:0,stem:1,blade:2,leaf:3,petal:4,disc:5,bract:6,needle:7,frond:8,pad:9,fruit:10,pot:11,soil:12,mass:13},N=(a,e)=>[a[0]+e[0],a[1]+e[1],a[2]+e[2]],Re=(a,e)=>[a[0]-e[0],a[1]-e[1],a[2]-e[2]],C=(a,e)=>[a[0]*e,a[1]*e,a[2]*e],Gt=(a,e)=>a[0]*e[0]+a[1]*e[1]+a[2]*e[2],xe=(a,e)=>[a[1]*e[2]-a[2]*e[1],a[2]*e[0]-a[0]*e[2],a[0]*e[1]-a[1]*e[0]],ol=a=>Math.hypot(a[0],a[1],a[2]),E=a=>{const e=ol(a)||1;return[a[0]/e,a[1]/e,a[2]/e]},G=(a,e,n)=>a+(e-a)*n,ee=(a,e,n)=>[a[0]+(e[0]-a[0])*n,a[1]+(e[1]-a[1])*n,a[2]+(e[2]-a[2])*n],pe=(a,e,n)=>Math.max(e,Math.min(n,a)),T0=(a,e,n)=>{const t=pe((n-a)/(e-a),0,1);return t*t*(3-2*t)};function Ze(a){return E(xe(a,Math.abs(a[1])<.9?[0,1,0]:[1,0,0]))}function ks(a,e,n){const t=Math.cos(n),s=Math.sin(n);return N(N(C(a,t),C(xe(e,a),s)),C(e,Gt(e,a)*(1-t)))}function Ne(a){let e=a>>>0||2654435769;const n=()=>(e^=e<<13,e>>>=0,e^=e>>>17,e^=e<<5,e>>>=0,e/4294967296);return{next:n,range:(t,s)=>t+(s-t)*n(),int:(t,s)=>Math.floor(t+(s-t+1)*n()),sign:()=>n()<.5?-1:1,pick:t=>t[Math.min(t.length-1,Math.floor(n()*t.length))]}}function il(...a){let e=2166136261;for(const n of a)e^=Math.floor(n*1e3)|0,e=Math.imul(e,16777619)>>>0,e^=e>>>15;return e>>>0||1}function $(a){const e=parseInt(a.slice(1),16),n=t=>{const s=t/255;return s<=.04045?s/12.92:Math.pow((s+.055)/1.055,2.4)};return[n(e>>16&255),n(e>>8&255),n(e&255)]}const ya=a=>a<=.0031308?a*12.92:1.055*Math.pow(Math.max(a,0),1/2.4)-.055,Cd=a=>a<=.04045?a/12.92:Math.pow((a+.055)/1.055,2.4);function ne(a,e,n=.12,t=.04){const s=1+e.range(-n,n);return[0,1,2].map(r=>Cd(pe(ya(a[r])*s+e.range(-t,t),0,1)))}const ll=new Float32Array(1),Nd=new Uint32Array(ll.buffer);function pr(a){ll[0]=a;const e=Nd[0],n=e>>>16&32768;let t=(e>>>23&255)-127+15,s=e&8388607;return t<=0?t<-10?n:(s=(s|8388608)>>>1-t,n|s+4096>>>13):t>=31||(s+=4096,s&8388608&&(s=0,t+=1,t>=31))?n|31744:n|t<<10|s>>>13}const kt=a=>Math.round(pe(a,0,1)*255);function Pd(a){const e=n=>Math.round(pe(n*.5+.5,0,1)*1023);return(e(a[0])<<20|e(a[1])<<10|e(a[2]))>>>0}const Id={pivot:[0,0,0],phase:0};class He{P=[];N=[];C=[];A=[];W=[];I=[];sway=Id;skip=!1;hangs=!1;get vertexCount(){return this.P.length/3}get triangleCount(){return this.I.length/3}on(e,n,t){const s=this.sway;this.sway={pivot:e,phase:n},t(),this.sway=s}vert(e,n,t,s,r,o,i,l){if(this.skip)return 0;this.P.push(e[0],e[1],e[2]);const c=E(n);this.N.push(c[0],c[1],c[2]),this.C.push(t[0],t[1],t[2],s),this.A.push(r,o,i,l);const f=this.sway;return this.W.push(f.pivot[0],f.pivot[1],f.pivot[2],f.phase),this.P.length/3-1}tri(e,n,t){this.skip||this.I.push(e,n,t)}quad(e,n,t,s){this.tri(e,n,t),this.tri(e,t,s)}strip(e,n,t){const s=[];for(const r of e){if(ol(r.across)<1e-5){const o=this.vert(r.p,r.n,r.col,r.ao,n,r.flex,r.flutter,t);s.push([o,o]);continue}s.push([this.vert(Re(r.p,r.across),r.n,r.col,r.ao,n,r.flex,r.flutter,t),this.vert(N(r.p,r.across),r.n,r.col,r.ao,n,r.flex,r.flutter,t)])}for(let r=0;r<s.length-1;r++){const[o,i]=s[r],[l,c]=s[r+1];l===c?this.tri(o,i,l):o===i?this.tri(o,c,l):this.quad(o,i,c,l)}}blade(e,n,t,s,r,o,i,l,c,f={}){let d=E(n),u=f.side?E(f.side):Ze(d);const h=f.taper??1,p=f.flex0??0,m=f.flex1??1,g=f.ao0??.55,v=f.ao1??1;let y=e;const w=[];for(let b=0;b<=o;b++){const x=b/o,M=s*(h>=1?(1-x*.94)*Math.min(1,.55+x*3):1-x*h*.9);u=E(Re(u,C(d,Gt(u,d))));const z=E(xe(u,d));if(w.push({p:y,across:C(u,b===o&&h>=1?0:M/2),n:z,col:ee(l,c,x),ao:G(g,v,x),flex:G(p,m,x*x),flutter:(f.flutter??.3)*x}),b===o)break;d=E(N(d,[0,-r*(.4+x)/o,0])),f.twist&&(u=ks(u,d,f.twist/o)),y=N(y,C(d,t/o))}return this.strip(w,i,f.rand??.5),y}leaf(e,n,t,s,r,o,i,l={}){const c=l.segs??3,f=l.shape??(_=>Math.sin(Math.PI*Math.pow(_,.75)));let d=E(n),u=E(Re(t,C(d,Gt(t,d))));const h=l.curl??0,p=l.cup??0,m=l.fold??0,g=l.flex0??.2,v=l.flex1??1,y=l.flutter??1,w=l.ao0??.7,b=l.ao1??1,x=l.rand??.5,M=c>1;let z=e;const A=[];for(let _=0;_<=c;_++){const k=_/c,S=E(xe(d,u)),L=r/2*f(k),T=G(w,b,k),P=G(g,v,k),R=y*k,O=C(u,L*p),U=C(u,L*m),V=E(N(u,C(S,p*.6+m*.6))),F=E(N(u,C(S,-(p*.6+m*.6))));if(_===c||L<1e-4){const K=this.vert(z,u,i(k,0),T,o,P,R,x);A.push(M?[K,K,K]:[K,K])}else M?A.push([this.vert(N(N(z,C(S,-L)),N(O,U)),F,i(k,1),T,o,P,R,x),this.vert(z,u,i(k,0),T,o,P,R,x),this.vert(N(N(z,C(S,L)),N(O,U)),V,i(k,1),T,o,P,R,x)]):A.push([this.vert(N(N(z,C(S,-L)),O),u,i(k,1),T,o,P,R,x),this.vert(N(N(z,C(S,L)),O),u,i(k,1),T,o,P,R,x)]);if(_===c)break;const j=E(xe(d,u)),J=h*(.5+k)/c;d=E(ks(d,j,-J)),u=E(ks(u,j,-J)),l.bend&&(d=E(N(d,C(l.bend,1/c))),u=E(Re(u,C(d,Gt(u,d))))),z=N(z,C(d,s/c))}for(let _=0;_<A.length-1;_++){const k=A[_],S=A[_+1];M?S[0]===S[1]?(this.tri(k[0],k[1],S[1]),this.tri(k[1],k[2],S[1])):(this.quad(k[0],k[1],S[1],S[0]),this.quad(k[1],k[2],S[2],S[1])):S[0]===S[1]?this.tri(k[0],k[1],S[0]):this.quad(k[0],k[1],S[1],S[0])}}tube(e,n,t,s,r,o,i,l={}){const c=e.length;if(c<2)return;let f=Ze(E(Re(e[1],e[0])));const d=[];for(let u=0;u<c;u++){const h=E(u===0?Re(e[1],e[0]):u===c-1?Re(e[c-1],e[c-2]):Re(e[u+1],e[u-1]));f=E(Re(f,C(h,Gt(f,h))));const p=xe(h,f),m=[];for(let g=0;g<t;g++){const v=g/t*Math.PI*2,y=N(C(f,Math.cos(v)),C(p,Math.sin(v)));m.push(this.vert(N(e[u],C(y,n[u])),y,r(u),o(u),s,i(u),l.flutter??0,l.rand??.5))}d.push(m)}for(let u=0;u<c-1;u++)for(let h=0;h<t;h++){const p=(h+1)%t;this.quad(d[u][h],d[u][p],d[u+1][p],d[u+1][h])}if(l.cap){const u=E(Re(e[c-1],e[c-2])),h=this.vert(e[c-1],u,r(c-1),o(c-1),s,i(c-1),l.flutter??0,l.rand??.5);for(let p=0;p<t;p++)this.tri(d[c-1][p],d[c-1][(p+1)%t],h)}}lathe(e,n,t,s,r,o,i=0){const l=[];for(let c=0;c<n.length;c++){const[f,d]=n[c],u=n[Math.max(0,c-1)],h=n[Math.min(n.length-1,c+1)],p=h[0]-u[0],m=h[1]-u[1],g=[];for(let v=0;v<t;v++){const y=v/t*Math.PI*2,w=Math.cos(y),b=Math.sin(y);g.push(this.vert([e[0]+w*f,e[1]+d,e[2]+b*f],[m*w,-p,m*b],r(c),o(c),s,i,0,.5))}l.push(g)}for(let c=0;c<l.length-1;c++)for(let f=0;f<t;f++){const d=(f+1)%t;this.quad(l[c][f],l[c+1][f],l[c+1][d],l[c][d])}}fan(e,n,t,s,r,o,i={}){const l=E(n),c=Ze(l),f=xe(l,c),d=i.n??8,u=this.vert(N(e,C(l,(i.dome??0)*t)),l,r,i.ao??1,s,i.flex??.5,0,i.rand??.5),h=[];for(let p=0;p<d;p++){const m=p/d*Math.PI*2,g=N(C(c,Math.cos(m)),C(f,Math.sin(m)));h.push(this.vert(N(e,C(g,t)),E(N(l,C(g,.5*(i.dome??0)))),o,i.ao??1,s,i.flex??.5,0,i.rand??.5))}for(let p=0;p<d;p++)this.tri(u,h[p],h[(p+1)%d])}mass(e,n,t,s,r,o,i,l={}){const c=l.rings??6,f=l.segs??8,d=l.lump??.15,[u,h]=l.ao??[.45,1],p=l.lean??.5,m=[];for(let x=0;x<7;x++)m.push({d:E([i.range(-1,1),i.range(-.5,1),i.range(-1,1)]),k:i.range(.5,1)*d,w:i.range(2.5,5)});const g=x=>{let M=1;for(const _ of m)M+=_.k*Math.max(0,Math.pow(Math.max(0,Gt(x,_.d)),_.w)-.15);M*=1+i.range(-d,d)*.35;const z=l.pinch?1-l.pinch*Math.max(0,x[1]):1;let A=[e[0]+x[0]*n*M*z,e[1]+x[1]*t*M,e[2]+x[2]*s*M*z];return l.bottom!==void 0&&A[1]<l.bottom&&(A=[A[0],l.bottom,A[2]]),[A,E(N(x,[0,p,0]))]};let y=[(()=>{const[x,M]=g([0,1,0]);return this.vert(x,M,o([0,1,0],i),h,r,l.flex??.3,l.flutter??.15,i.next())})()];for(let x=1;x<c;x++){const M=x/c*Math.PI,z=[];for(let A=0;A<f;A++){const _=(A+x%2*.5)/f*Math.PI*2,k=[Math.cos(_)*Math.sin(M),Math.cos(M),Math.sin(_)*Math.sin(M)],[S,L]=g(k),T=.5+.5*Math.cos(M);z.push(this.vert(S,L,o(k,i),G(u,h,Math.pow(T,.7)),r,(l.flex??.3)*(.5+.5*T),(l.flutter??.15)*T,i.next()))}for(let A=0;A<f;A++){const _=(A+1)%f;y.length===1?this.tri(y[0],z[_],z[A]):this.quad(y[A],y[_],z[_],z[A])}y=z}const[w]=g([0,-1,0]),b=this.vert(w,[0,-1,0],C(o([0,-1,0],i),.7),u,r,(l.flex??.3)*.5,0,i.next());for(let x=0;x<f;x++)this.tri(y[x],y[(x+1)%f],b)}ball(e,n,t,s,r={}){const o=r.squash??1,l=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].map(f=>this.vert(N(e,[f[0]*n,f[1]*n*o,f[2]*n]),f,t,r.ao??1,s,r.flex??.5,r.flutter??0,r.rand??.5)),c=[[0,2,4],[4,2,1],[1,2,5],[5,2,0],[4,3,0],[1,3,4],[5,3,1],[0,3,5]];for(const f of c)this.tri(l[f[0]],l[f[1]],l[f[2]])}flake(e,n,t,s,r,o={}){const i=E(n),l=ks(Ze(i),i,o.spin??0),c=xe(i,l),f=o.bent?E(ee(i,o.bent,o.bend??.7)):i,d=t/2,u=o.long??1,h=o.ao??1,p=o.flex??.6,m=o.flutter??1,g=o.rand??.5,y=[N(e,C(l,d*u)),N(e,N(C(l,d*.5*u),C(c,d*.85))),N(e,N(C(l,-d*.5*u),C(c,d*.85))),N(e,C(l,-d*u)),N(e,N(C(l,-d*.5*u),C(c,-d*.85))),N(e,N(C(l,d*.5*u),C(c,-d*.85)))].map(w=>this.vert(w,f,s,h,r,p,m,g));this.tri(y[0],y[1],y[2]),this.tri(y[0],y[2],y[3]),this.tri(y[0],y[3],y[4]),this.tri(y[0],y[4],y[5])}diamond(e,n,t,s,r,o,i,l={}){const c=E(n),f=E(Re(t,C(c,Gt(t,c)))),d=E(xe(c,f)),u=l.at??.4,h=l.lift??.12,p=l.bent?E(ee(f,l.bent,l.bend??.6)):f,m=l.ao??1,g=l.flex??.6,v=l.flutter??1,y=l.rand??.5,w=N(e,C(c,s*u)),b=this.vert(e,p,o,m*.9,i,g*.9,v*.3,y),x=this.vert(N(w,C(d,-r/2)),p,o,m,i,g,v*.7,y),M=this.vert(N(w,C(d,r/2)),p,o,m,i,g,v*.7,y),z=this.vert(N(N(e,C(c,s)),C(f,s*h)),p,l.tipCol??o,m,i,g,v,y);this.tri(b,M,z),this.tri(b,z,x)}build(){const e=this.vertexCount,n=[1/0,1/0,1/0],t=[-1/0,-1/0,-1/0];let s=0;for(let l=0;l<e;l++){for(let c=0;c<3;c++)n[c]=Math.min(n[c],this.P[l*3+c]),t[c]=Math.max(t[c],this.P[l*3+c]);s=Math.max(s,Math.hypot(this.P[l*3],this.P[l*3+2]))}const r=this.hangs?Math.max(.001,-n[1]):Math.max(.001,t[1]),o=new Uint32Array(e*L0),i=new Float32Array(o.buffer);for(let l=0;l<e;l++){const c=l*L0;i[c]=this.P[l*3],i[c+1]=this.P[l*3+1],i[c+2]=this.P[l*3+2],o[c+3]=Pd([this.N[l*3],this.N[l*3+1],this.N[l*3+2]]);const f=l*4;o[c+4]=(kt(ya(this.C[f]))|kt(ya(this.C[f+1]))<<8|kt(ya(this.C[f+2]))<<16|kt(this.C[f+3])<<24)>>>0;const d=this.P[l*3+1],u=this.hangs?pe(-d/r,0,1):pe(d/r,0,1);o[c+5]=(this.A[f]|kt(this.A[f+1])<<8|kt(u)<<16|kt(this.A[f+3])<<24)>>>0,o[c+6]=(pr(this.W[f])|pr(this.W[f+1])<<16)>>>0,o[c+7]=(pr(this.W[f+2])|kt(this.A[f+2])<<16|kt(this.W[f+3]%1)<<24)>>>0}return{data:o,indices:new Uint32Array(this.I),vertices:e,triangles:this.I.length/3,height:r,radius:s,bounds:[n,t]}}}const I={lawnRoot:$("#3d6a2a"),lawnMid:$("#679a3c"),lawnTip:$("#a9cf5e"),lawnDry:$("#b9c06a"),leaf:$("#4f8a37"),leafLight:$("#7fb04c"),leafDeep:$("#2f5a2a"),leafBlue:$("#5f8f6a"),leafYellow:$("#9cbc4a"),box:$("#3f7a35"),boxLight:$("#74a548"),boxDeep:$("#24482a"),cypress:$("#27462a"),cypressLight:$("#456c3c"),cypressDeep:$("#112114"),barkBlossom:$("#4a3330"),barkBlossomLight:$("#6e5048"),barkOlive:$("#6c6156"),barkOliveLight:$("#958b7c"),barkPom:$("#6a4b38"),barkCypress:$("#5a4232"),stemGreen:$("#4c7a34"),wood:$("#5d4636"),olive:$("#86937a"),oliveSilver:$("#c3c8b0"),pom:$("#2f5e2a"),pomFlower:$("#e2452f"),pomFruit:$("#b8322a"),frond:$("#5f9440"),frondTip:$("#9cbc52"),frondOld:$("#a59a5c"),palmTrunk:$("#7e5f42"),palmRing:$("#5a4230"),dates:$("#d9822b"),bougLeaf:$("#3e6b32"),pad:$("#4f8a3a"),padLight:$("#7cae4e"),padUnder:$("#7a4a3a"),lotusPod:$("#e3c23c"),discGold:$("#e9b830"),discBrown:$("#6b3a1e"),discOrange:$("#d9762a"),stamen:$("#f2c84a"),anther:$("#9a4a1a"),scrub:$("#868c76"),scrubLight:$("#afb39a"),scrubStem:$("#6b5b48"),tuft:$("#b8ae74"),tuftBase:$("#7e8c52"),agave:$("#6f9a8c"),agaveEdge:$("#c9b96c"),agaveBase:$("#4f7266"),terracotta:$("#b4593a"),bronze:$("#8c6b3a"),creamStone:$("#d8c7a3"),potSoil:$("#3a2a20"),fern:$("#4e8a3e"),fernTip:$("#86b052"),petalTip:[1,1,1],petalBase:$("#e8dcd2"),petalBaseWarm:$("#f3dca0")},C0={pink:["#e58fb0","#f0a6c0","#ea9ab8","#f4b8cc"],white:["#f8f1f0","#f6e6ec","#fbf6f2"]},Ed=.36;function Od(a,e){const n=Ne(a),t=new He,s=150,r=e===0?1:e===1?3:10,o=e===0?2:1,i=e===0?1:e===1?2.2:4.5;for(let l=0;l<s;l++){const c=n.next()*Math.PI*2,f=Ed*Math.sqrt(n.next()),d=[Math.cos(c)*f,-.01,Math.sin(c)*f],u=n.range(.04,.4),h=n.next()*Math.PI*2,p=[Math.cos(h)*Math.sin(u),Math.cos(u),Math.sin(h)*Math.sin(u)],m=n.range(.06,.11),g=n.range(.009,.013),v=n.range(.15,.7),y=n.next(),w=n.next(),b=w<.1?I.lawnDry:ne(ee(I.lawnMid,I.lawnTip,pe(w*1.3,0,1)),n,.08,.02);t.skip=l%r!==0,t.on(d,y,()=>t.blade(d,p,m,g*i,v,o,D.blade,ne(I.lawnRoot,n,.1,.01),b,{flex0:0,flex1:1,flutter:.4,ao0:.45,ao1:1,rand:n.next()}))}return t.skip=!1,t}const Rd={name:"lawn",about:"a tile of garden lawn: dense fine blades, deep at the root to bright tips",variants:3,grow:(a,e)=>Od(a,e),lod:[10,26,48],size:[.08,.13],wind:[.3,1.2,.5,4],look:[.6,.5,.8,.15],yields:1,burn:[1,.6,.85,90],shadows:!1};function bn(a,e){const n=a.next()*Math.PI*2,t=a.range(0,e);return[Math.cos(n)*Math.sin(t),Math.cos(t),Math.sin(n)*Math.sin(t)]}function Ds(a,e,n,t,s,r,o,i){const l=[a];let c=E(e),f=a;const d=n/t,u=[i.range(-1,1),i.range(-1,1),i.range(-1,1)];for(let h=1;h<=t;h++){const p=h/t,m=[u[0]*o,-s*(1-p)+r*p*p,u[2]*o];c=E(N(c,C(m,d/Math.max(n,.1)*2.2))),f=N(f,C(c,d)),l.push(f)}return l}function wa(a,e){const n=pe(e,0,1)*(a.length-1),t=Math.min(a.length-2,Math.floor(n)),s=n-t;return[ee(a[t],a[t+1],s),E(Re(a[t+1],a[t]))]}const cl=(a=!1)=>(e,n)=>ee(a?I.petalBaseWarm:I.petalBase,I.petalTip,Math.min(1,e*1.6+n*.15));function Ud(a,e,n,t){const s=E(n),r=Ze(s),o=xe(s,r);a.fan(e,s,t.discR,D.disc,C(t.disc,1.15),C(t.disc,.75),{n:t.lod===0?8:5,dome:.6,flex:t.flex,ao:1,rand:t.rand});for(let i=0;i<t.rays;i++){const l=i/t.rays*Math.PI*2+t.rand*3,c=N(C(r,Math.cos(l)),C(o,Math.sin(l))),f=E(N(c,C(s,-t.droop+.15*Math.sin(i*2.7)))),d=N(e,C(c,t.discR*.75));t.lod===0?a.leaf(d,f,s,t.petalLen,t.petalW,D.petal,cl(),{segs:2,shape:u=>Math.sin(Math.PI*(.25+.75*u)*.92)*(u<.95?1:.6),cup:.15,curl:t.droop*.6,flex0:t.flex,flex1:t.flex,flutter:.5,ao0:.9,rand:t.rand}):a.diamond(d,f,s,t.petalLen,t.petalW*1.15,I.petalTip,D.petal,{at:.55,lift:.05,flex:t.flex,flutter:.4,rand:t.rand})}}function Fd(a,e,n,t){const s=E(n),r=Ze(s),o=xe(s,r);for(let i=0;i<6;i++){const l=i/6*Math.PI*2+i%2*.12,c=N(C(r,Math.cos(l)),C(o,Math.sin(l))),f=E(N(s,C(c,t.flare))),d=t.petalLen*(i%2?.94:1),u=t.petalW*(i%2?1.1:.9),h=E(Re(s,C(c,.8)));if(t.lod===2){a.diamond(e,f,h,d,u,I.petalTip,D.petal,{at:.45,lift:-.15,flex:t.flex,rand:t.rand});continue}a.leaf(e,f,h,d,u,D.petal,cl(!0),{segs:t.lod===0?4:2,shape:p=>Math.pow(Math.sin(Math.PI*Math.min(1,p*1.05)),.8),cup:.25,curl:t.lod===0?1.6:1.1,flex0:t.flex,flex1:t.flex,flutter:.4,ao0:.75,rand:t.rand})}if(t.lod===0)for(let i=0;i<6;i++){const l=i/6*Math.PI*2+.5,c=E(N(s,C(N(C(r,Math.cos(l)),C(o,Math.sin(l))),.35))),f=a.blade(e,c,t.petalLen*.75,.003,.4,1,D.disc,I.leafLight,I.stamen,{flex0:t.flex,flex1:t.flex,flutter:.3,taper:.2,rand:t.rand});a.ball(f,.0042,I.anther,D.disc,{flex:t.flex,rand:t.rand,squash:1.8})}}function Dd(a,e,n,t){const s=E(n),r=t.size*1.3,o=i=>t.size*(.16+.5*Math.sin(Math.PI*Math.min(1,.1+i*.85))*(1-.3*i)+t.open*.5*i*i);for(let i=0;i<6;i++){const l=i%2===1,c=i/6*Math.PI*2+t.rand*2;if(t.lod===2){const f=Ze(s),d=xe(s,f),u=N(C(f,Math.cos(c)),C(d,Math.sin(c)));l||a.diamond(N(e,C(u,t.size*.15)),E(N(s,C(u,.35))),u,r,t.size*.95,I.petalTip,D.petal,{at:.55,lift:-.2,flex:t.flex,rand:t.rand});continue}fl(a,e,s,c,l?1.3:1.4,r*(l?.96:1),f=>o(f)*(l?.92:1),{rows:t.lod===0?4:2,cols:t.lod===0?3:1,col:(f,d)=>ee(I.petalBase,I.petalTip,Math.min(1,f*1.4+d*.1)),flex:t.flex,ao0:l?.6:.8,rand:t.rand,tipWidth:.15})}}function fl(a,e,n,t,s,r,o,i){const l=E(n),c=Ze(l),f=xe(l,c),d=[];for(let u=0;u<=i.rows;u++){const h=u/i.rows,p=s*Math.pow(Math.sin(Math.PI*(.22+.78*Math.min(h,.999))),.55)*(u===i.rows?i.tipWidth??0:1),m=o(h),g=[];for(let v=0;v<=i.cols;v++){const y=v/i.cols-.5,w=t+y*p,b=N(C(c,Math.cos(w)),C(f,Math.sin(w))),x=N(N(e,C(l,r*h)),C(b,m*(1+.06*Math.abs(y)*2*h))),M=(o(Math.min(1,h+.05))-o(Math.max(0,h-.05)))/.1,z=E(Re(b,C(l,M/Math.max(r,.001))));g.push(a.vert(x,z,i.col(h,Math.abs(y)*2),G(i.ao0??.75,1,h),i.part??D.petal,i.flex,.25*h,i.rand))}d.push(g)}for(let u=0;u<i.rows;u++)for(let h=0;h<i.cols;h++)a.quad(d[u][h],d[u][h+1],d[u+1][h+1],d[u+1][h])}function Wd(a,e,n,t,s,r){const o=E(n),i=Ze(o),l=xe(o,i),c=[[.2,0],[.55,.45],[.8,.8],[1.15,1]],f=[];for(const[d,u]of c){const h=[];for(let p=0;p<r.sides;p++){const m=p/r.sides*Math.PI*2,g=N(C(i,Math.cos(m)),C(l,Math.sin(m))),v=u===1&&p%2===1?.88:1;h.push(a.vert(N(N(e,C(o,t*u*v)),C(g,s*d)),E(N(g,C(o,-.3))),r.col(u),G(.6,1,u),D.petal,r.flex,.2,r.rand))}f.push(h)}for(let d=0;d<f.length-1;d++)for(let u=0;u<r.sides;u++){const h=(u+1)%r.sides;a.quad(f[d][u],f[d][h],f[d+1][h],f[d+1][u])}}function Hd(a,e,n,t,s,r,o){const i=E(n),l=Ze(i),c=xe(i,l);if(o.lod===2){a.flake(e,i,t*2,I.petalTip,D.petal,{flex:o.flex,flutter:.3,rand:o.rand});return}for(let f=0;f<s;f++){const d=f/s*Math.PI*2+o.rand*6,u=N(C(l,Math.cos(d)),C(c,Math.sin(d)));a.diamond(e,E(N(u,C(i,.12))),i,t,t*.75,I.petalTip,D.petal,{at:.6,lift:.08,flex:o.flex,flutter:.3,rand:o.rand,tipCol:I.petalTip})}r&&o.lod===0&&a.ball(N(e,C(i,t*.08)),t*.16,r,D.disc,{flex:o.flex,rand:o.rand,squash:.5})}function qd(a,e,n,t,s){const r=E(n),o=Ze(r),i=xe(r,o),l=s.lod===0?3:2;for(let c=0;c<l;c++){const f=c/l*Math.PI*2+s.rand*5,d=N(C(o,Math.cos(f)),C(i,Math.sin(f)));a.diamond(e,E(N(r,C(d,.7))),E(N(d,C(r,-.3))),t,t*.85,I.petalTip,D.petal,{at:.5,lift:-.25,flex:s.flex,flutter:.3,rand:s.rand,tipCol:I.petalTip})}}function dl(a,e,n,t,s){const r=s.r,o=s.lod===0?8:s.lod===1?5:3,i=Ds(e,n,t,o,s.arch,0,.05,r),l=s.flex0??.1,c=s.flex1??1,f=E(Re([0,1,0],C(E(n),Gt([0,1,0],E(n)))));if(a.strip(i.map((u,h)=>{const[,p]=wa(i,h/o),m=E(xe(p,f));return{p:u,across:C(m,s.rachisW*(1-.8*h/o)*.5),n:E(xe(m,p)),col:ee(s.rachis,s.col1,h/o*.5),ao:G(.6,1,h/o),flex:G(l,c,Math.pow(h/o,1.5)),flutter:.1}}),s.part,r.next()),s.lod===2){for(const u of[-1,1])a.strip(i.map((h,p)=>{const m=p/o,[,g]=wa(i,m),v=E(xe(g,f)),y=s.leafLen*Math.pow(Math.sin(Math.PI*pe((m-(s.start??.1))/(1-(s.start??.1)),0,1)),.6),w=N(C(v,u*y*.5),C(f,y*s.v*.5));return{p:N(h,w),across:w,n:E(N(f,C(v,-u*s.v))),col:ee(s.col0,s.col1,m),ao:G(.7,1,m),flex:G(l,c,Math.pow(m,1.5)),flutter:.5*m}}),s.part,r.next());return i}const d=s.start??.1;for(let u=0;u<s.pairs;u++){const h=d+(1-d)*(u+.5)/s.pairs,[p,m]=wa(i,h),g=E(xe(m,f)),v=E(xe(g,m)),y=s.leafLen*Math.pow(Math.sin(Math.PI*pe((h-d*.5)/(1-d*.5),.05,1)),.55)*(1-(s.ragged??0)*r.next()),w=G(l,c,Math.pow(h,1.5));for(const b of[-1,1]){const x=E(N(N(C(m,s.spread),C(g,b)),C(v,s.v))),M=E(N(v,C(g,-b*.4)));s.lod===0?a.blade(p,x,y,s.leafW,s.droopLeaf??.5,2,s.part,ee(s.col0,s.col1,h*.6),s.col1,{flex0:w,flex1:w,flutter:.9,ao0:G(.65,.95,h),ao1:1,rand:r.next(),side:xe(x,M),taper:.85}):a.diamond(p,x,M,y,s.leafW*1.6,ee(s.col0,s.col1,h*.6),s.part,{at:.3,lift:.04,flex:w,flutter:.8,ao:G(.7,1,h),rand:r.next(),tipCol:s.col1})}}return i}function ko(a,e,n){const t=n.r;for(const s of e){const r=Ze(s.n),o=xe(s.n,r),i=t.next()*Math.PI*2,l=n.col(t,s.n);for(let c=0;c<n.leaves;c++){const f=i+c/n.leaves*Math.PI*2,d=N(C(r,Math.cos(f)),C(o,Math.sin(f))),u=E(N(d,C(s.n,t.range(.6,1.2)))),h=n.size*t.range(.8,1.2);a.diamond(Re(s.p,C(s.n,h*.15)),u,E(N(s.n,C(d,-.6))),h,h*.62,l,n.part??D.leaf,{at:.45,lift:.1,bent:s.n,bend:.55,ao:s.ao,flex:n.flex,flutter:.35,rand:t.next()})}}}function Ws(a,e,n,t,s,r,o=()=>!0,i=.08){const l=[];for(let c=0;c<s;c++){const f=1-2*(c+.5)/s,d=Math.sqrt(Math.max(0,1-f*f)),u=c*2.39996323+r.range(-.3,.3),h=E([Math.cos(u)*d+r.range(-i,i),f+r.range(-i,i),Math.sin(u)*d+r.range(-i,i)]);if(!o(h))continue;const p=1+r.range(-.04,.04);l.push({p:[a[0]+h[0]*e*p,a[1]+h[1]*n*p,a[2]+h[2]*t*p],n:E([h[0]/e,h[1]/n,h[2]/t]),ao:G(.5,1,Math.pow(.5+.5*h[1],.8))})}return l}function zs(a,e,n,t,s,r,o,i,l,c){c.core&&a.mass(e,n*.78,t*.78,n*.78,c.core.part,f=>i(l,f,.45+.35*(.5+.5*f[1])),l,{rings:Math.max(3,c.core.segs-3),segs:c.core.segs,lump:.32,flex:c.flex,flutter:.2,ao:[c.aoIn??.45,.95],lean:.45});for(let f=0;f<s;f++){const d=E([l.range(-1,1),l.range(-.6,1)+(c.up??.2),l.range(-1,1)]),u=c.shell?l.range(c.shell[0],c.shell[1]):c.core?l.range(.78,1.12):Math.pow(l.next(),.35),h=[e[0]+d[0]*n*u,e[1]+d[1]*t*u,e[2]+d[2]*n*u],p=E(N(E(Re(h,c.crown)),[0,.35,0])),m=E(N(d,[l.range(-.6,.6),l.range(-.3,.6),l.range(-.6,.6)])),g=G(c.aoIn??.5,1,u)*G(.75,1,.5+.5*d[1]),v=i(l,d,u);c.diamond?a.diamond(h,Ze(m),m,r*l.range(.8,1.25),r*.7*l.range(.8,1.2),v,o,{at:.5,lift:.15,bent:p,bend:.75,ao:g,flex:c.flex,flutter:1,rand:l.next()}):a.flake(h,m,r*l.range(.75,1.25),v,o,{bent:p,bend:.75,ao:g,flex:c.flex,flutter:1,rand:l.next(),spin:l.next()*3,long:c.long})}}function Bd(a,e){const n=[],t=[],s=a.stems??1;for(let o=0;o<s;o++){const i=e.next()*Math.PI*2,l=s>1?e.range(.15,.35):a.lean??.05,c=E([Math.cos(i)*l,1,Math.sin(i)*l]),f=s>1?[Math.cos(i)*.08,-.05,Math.sin(i)*.08]:[0,-.05,0],d=Ds(f,c,a.trunkH*e.range(.85,1.1),6,0,0,a.twist??.3,e),u=a.trunkR/Math.sqrt(s),h={pts:d,radii:d.map((v,y)=>u*(1+.45*Math.exp(-y*1.6))*(1-.25*y/6)),depth:0,pivot:[0,0,0],phase:e.next(),flex:d.map(()=>0),root:n.length};n.push(h);const p=d[d.length-1],m=e.int(a.limbs[0],a.limbs[1]),g=e.next()*Math.PI*2;for(let v=0;v<m;v++){const y=g+v/m*Math.PI*2+e.range(-.4,.4),w=Math.PI/2-a.spread*e.range(.75,1.15),b=E([Math.cos(y)*Math.cos(w),Math.sin(w),Math.sin(y)*Math.cos(w)]);r(p,b,a.limbLen*e.range(.8,1.15),u*.62,1,p,e.next(),0,n.length)}}function r(o,i,l,c,f,d,u,h,p){const m=Math.max(3,Math.round(l/.35)),g=Ds(o,i,l,m,a.droop,a.upturn,a.wander,e),v=g.map((x,M)=>pe(h+M/m*(.35+.25*f),0,1)),y={pts:g,radii:g.map((x,M)=>c*(1-.55*M/m)),depth:f,pivot:d,phase:u,flex:v,root:p};n.push(y);const w=g[g.length-1],b=E(Re(g[g.length-1],g[g.length-2]));if(f<=a.forks){const x=f===a.forks?2:e.int(2,3);for(let M=0;M<x;M++){const z=M===0?1:e.range(.55,.85),[A,_]=wa(g,z),k=ks(Ze(_),_,e.next()*Math.PI*2),S=E(N(_,C(k,e.range(.45,.9))));r(A,E(N(S,[0,.15,0])),l*a.shorten*e.range(.8,1.1),c*.6,f+1,d,u,v[Math.round(z*m)],p)}}else t.push({p:w,d:b,limb:y})}return{limbs:n,tips:t}}function $d(a,e,n,t,s,r,o=.012){for(const i of e){if(t===2&&i.depth>1||t===1&&i.depth>2||i.radii[0]<o)continue;const l=t===0?i.depth===0?9:i.depth===1?7:5:t===1&&i.depth===0?6:4,c=t===0?1:2,f=i.pts.map((p,m)=>m).filter(p=>p%c===0||p===i.pts.length-1),d=f.map(p=>i.pts[p]),u=f.map(p=>i.radii[p]),h=f.map(p=>i.flex[p]);a.on(i.pivot,i.phase,()=>a.tube(d,u,l,D.bark,p=>ee(s,r,pe(d[p][1]/n,0,1)*.5),p=>G(.45,.85,pe(d[p][1]/n,0,1)),p=>h[p],{cap:i.depth>0}))}}const Vd=[12,40,450];function Qa(a,e,n,t,s,r=.15,o=.008){const i=[n[0]*.03,-.02,n[2]*.03];return[a.blade(i,n,t,o*(s===0?1:1.6),r,s===0?3:2,D.stem,C(I.stemGreen,.75),I.stemGreen,{flex0:0,flex1:.85,flutter:.1,ao0:.45,taper:.4,rand:e.next()}),E(N(n,[0,.4-r,0]))]}function Ja(a,e,n,t,s,r,o={}){const i=o.col??I.leaf,[l,c]=o.lean??[.5,1.2];for(let f=0;f<n;f++){const d=f/n*Math.PI*2*2.618+e.range(-.3,.3),u=G(l,c,e.next()),h=[Math.cos(d)*Math.sin(u),Math.cos(u),Math.sin(d)*Math.sin(u)],p=t*e.range(.7,1.15),m=ne(i,e,.12,.025),g=a.skip;a.skip=g||r===1&&f%2===1||r===2&&f%3!==0;const v=u<G(l,c,.4),y=v?C(m,1.12):m;o.strap?a.blade([0,0,0],h,p,s*(r===0?1:1.3),o.curl??.8,r===0?3:r===1?2:1,D.blade,C(y,.65),C(y,1.15),{flex0:0,flex1:.6,flutter:.4,ao0:.4,rand:e.next(),twist:o.twist?e.range(-o.twist,o.twist):0}):a.leaf([0,.01,0],h,[0,1,0],p,s,D.leaf,(w,b)=>C(y,G(.7,1.1,w)*(1-.12*b)),{segs:r===0?3:2,cup:.25,fold:.15,curl:o.curl??.8,flex0:0,flex1:.5,flutter:.6,ao0:.4,ao1:v?1:.85,rand:e.next()}),a.skip=g}}function zo(a,e,n,t){a.mass([0,t*.42,0],n,t*.58,n,D.mass,s=>ne(ee(I.leafDeep,I.leaf,.55+.45*s[1]),e,.06,.01),e,{rings:4,segs:7,lump:.18,bottom:0,flex:.3,ao:[.45,1]})}function ul(a,e,n,t,s,r){for(let o=0;o<n;o++){const i=o/n*Math.PI*2+e.next(),l=t*Math.sqrt(e.next());a.flake([Math.cos(i)*l,s*e.range(.88,1.04)-l*.3,Math.sin(i)*l],[Math.cos(i)*l*2,1,Math.sin(i)*l*2],r*e.range(.85,1.15),I.petalTip,D.petal,{flex:.7,flutter:.3,rand:e.next()})}}const N0=[{disc:I.discGold,rays:16,petalLen:.052,petalW:.016,discR:.017,droop:.05,heads:12,H:.38},{disc:I.discBrown,rays:13,petalLen:.058,petalW:.019,discR:.022,droop:.6,heads:9,H:.44},{disc:I.discGold,rays:18,petalLen:.036,petalW:.008,discR:.012,droop:.12,heads:15,H:.34}];function Gd(a,e,n){const t=Ne(a),s=new He,r=N0[n%N0.length],o=r.H*t.range(.9,1.1);if(Ja(s,t,34,.2,.05,e,{lean:[.25,1.25],curl:.9}),e===2)return zo(s,t,.17,o*.5),ul(s,t,10,.2,o*.95,r.petalLen*2.6),s;for(let i=0;i<r.heads;i++){const l=bn(t,.6);s.skip=e===1&&i%2===1,s.on([0,0,0],t.next(),()=>{const[c,f]=Qa(s,t,l,o*t.range(.72,1.04),e,.18);for(let u=0;u<2;u++){const h=t.range(.3,.6),p=s.skip;s.skip=p||e>0,s.leaf(C(c,h),E([Math.cos(u*3+i),.5,Math.sin(u*3+i)]),[0,1,0],.06,.016,D.leaf,()=>I.leaf,{segs:2,flex0:h,flex1:h,rand:t.next()}),s.skip=p}const d=E(N(f,[t.range(-.3,.3),1.2,t.range(-.3,.3)]));Ud(s,c,d,{rays:e===0?r.rays:Math.max(8,Math.round(r.rays*.55)),petalLen:r.petalLen*t.range(.9,1.1),petalW:r.petalW,discR:r.discR,disc:r.disc,droop:r.droop,lod:e,rand:t.next(),flex:.9})})}return s.skip=!1,s}function jd(a,e,n){const t=Ne(a),s=new He,r=n%2===1,o=t.range(.5,.62);Ja(s,t,18,.3,.026,e,{strap:!0,lean:[.35,1.15],curl:1.1,col:I.leaf,twist:.6}),e===2&&zo(s,t,.15,o*.4);const i=t.int(4,6);for(let l=0;l<i;l++){const c=bn(t,.35);s.skip=e===1&&l%2===1||e===2&&l>2,s.on([0,0,0],t.next(),()=>{const[f,d]=Qa(s,t,c,o*t.range(.8,1.05),e,.08,.009);for(let h=0;h<6;h++){const p=.22+h*.11,m=s.skip;s.skip=m||e>0,s.blade(C(f,p),E([Math.cos(h*2.4+l),.45,Math.sin(h*2.4+l)]),.1,.013,.6,2,D.blade,I.leaf,I.leafLight,{flex0:p*.8,flex1:p,flutter:.4,rand:t.next()}),s.skip=m}const u=t.int(1,2);for(let h=0;h<u;h++){const p=s.skip;s.skip=p||e>0&&h>0;const m=t.next()*Math.PI*2,g=E(N(d,[Math.cos(m)*.9,r?.05:.4,Math.sin(m)*.9])),v=N(f,[Math.cos(m)*.025*h,-.05*h,Math.sin(m)*.025*h]);Fd(s,v,g,{petalLen:(r?.12:.1)*t.range(.9,1.1),petalW:r?.034:.032,flare:r?.45:1,lod:e,rand:t.next(),flex:.9}),s.skip=p}})}return s.skip=!1,s}function Kd(a,e,n){const t=Ne(a),s=new He,r=t.range(.3,.38),o=n%2===1?.35:.08;Ja(s,t,9,.24,.07,e===2?1:e,{strap:!0,lean:[.3,.85],curl:.9,col:I.leafBlue,twist:.9});const i=t.int(7,10);for(let l=0;l<i;l++){const c=bn(t,.3);s.skip=e===1&&l%3===2||e===2&&l%2===1,s.on([0,0,0],t.next(),()=>{const[f,d]=Qa(s,t,c,r*t.range(.8,1.1),e,.04,.01);Dd(s,N(f,C(d,-.01)),E(N(d,[0,1.8,0])),{size:.06*t.range(.9,1.1),open:o*t.range(.6,1.4),lod:e,rand:t.next(),flex:.9})})}return s.skip=!1,s}function Zd(a,e,n){const t=Ne(a),s=new He,r=n%2===1,o=t.range(.25,.3),i=t.range(.14,.18),l=[0,i*.42,0];if(s.mass(l,o*.84,i*.68,o*.84,D.mass,d=>ne(ee(I.leafDeep,I.leaf,.35+.4*d[1]),t,.05,.01),t,{rings:e===0?6:4,segs:e===0?11:7,lump:.2,bottom:0,flex:.3,ao:[.3,.8]}),e===2)return ul(s,t,9,o*.85,i*1.05,.12),s;ko(s,Ws(l,o*.95,i*.75,o*.95,e===0?110:34,t,d=>d[1]>-.3),{leaves:e===0?3:2,size:.048*(e===0?1:1.35),col:d=>ne(ee(I.leaf,I.leafLight,d.next()*.45),d,.1,.02),r:t,flex:.4});const c=Ws(l,o,i*.8,o,16,t,d=>d[1]>.05,.2),f=r?16:10;return c.forEach((d,u)=>{for(let h=0;h<f;h++){const p=E(N(d.n,[t.range(-.32,.32),t.range(-.1,.25),t.range(-.32,.32)])),m=[l[0]+p[0]*o*1,l[1]+p[1]*i*.84+(r?.012*(1-h/f):0),l[2]+p[2]*o*1],g=s.skip;s.skip=e===1&&h%3!==0,r?s.flake(m,E(N(p,[0,.7,0])),.022*(e===0?1:1.6),I.petalTip,D.petal,{flex:.5,flutter:.3,rand:t.next()+u}):Hd(s,m,E(N(p,[0,.6,0])),.022*(e===0?1:1.5),5,I.discGold,{rand:t.next()+u,flex:.5,lod:e}),s.skip=g}}),s}function Yd(a,e,n){const t=Ne(a),s=new He,r=n%2===1;Ja(s,t,26,r?.15:.2,r?.04:.065,e,{lean:[.25,1.3],curl:.75,col:r?I.leafBlue:I.leaf}),e===2&&zo(s,t,.15,r?.16:.2);const o=r?t.int(9,12):t.int(3,5),i=r?t.range(.4,.5):t.range(.7,.88),l=t.next()*Math.PI*2;for(let c=0;c<o;c++){const f=bn(t,r?.4:.22);s.skip=e===1&&r&&c%2===1,s.on([0,0,0],t.next(),()=>{const d=i*t.range(.8,1.05),[u]=Qa(s,t,f,d,e,.03,r?.006:.011),h=E(u);if(e===2){const m=C(u,r?.45:.38);for(const g of[[Math.cos(c),0,Math.sin(c)],[-Math.sin(c),0,Math.cos(c)]])s.blade(m,h,d*.6,r?.04:.09,.02,1,D.petal,I.petalBase,I.petalTip,{flex0:.5,flex1:.9,flutter:.2,side:g,rand:t.next()});return}if(r){for(let g=0;g<28;g++){const v=g/28,y=s.skip;s.skip=y||e===1&&g%2===1;const w=C(u,G(.45,.98,v)),b=E([Math.cos(g*2.4+c),.45,Math.sin(g*2.4+c)]),x=.018*G(1.1,.55,v)*(e===0?1:1.4);v>.88?s.ball(N(w,C(b,x*.3)),x*.4,I.petalBase,D.petal,{flex:G(.5,.95,v),rand:t.next()}):qd(s,N(w,C(b,x*.2)),b,x,{rand:t.next(),flex:pe(G(.5,.95,v),0,1),lod:e}),s.skip=y}return}const p=15;for(let m=0;m<p;m++){const g=m/p,v=s.skip;s.skip=v||e===1&&m%2===1;const y=C(u,G(.42,.9,g)),w=l+t.range(-1.3,1.3),b=E([Math.cos(w),-.75,Math.sin(w)]),x=.045*G(1.1,.7,g)*(e===0?1:1.25);Wd(s,N(y,C([Math.cos(w),0,Math.sin(w)],.008)),b,x,x*.42,{sides:e===0?5:3,col:M=>ee(I.petalBase,I.petalTip,M),flex:pe(G(.5,.95,g),0,1),rand:t.next()}),s.skip=v}for(let m=0;m<4;m++){const g=s.skip;s.skip=g||e>0,s.ball(N(C(u,.92+m*.025),[t.range(-.01,.01),0,t.range(-.01,.01)]),.009-m*.0015,I.petalBase,D.petal,{flex:.95,rand:t.next()}),s.skip=g}})}return s.skip=!1,s}const Gs=(a,e,n,t,s)=>({name:a,about:e,variants:n,grow:t,lod:Vd,size:s,wind:[1,1,1,3],look:[.55,.45,.7,.1],yields:.9,burn:[.9,1,.7,150],shadows:!1}),Xd=Gs("daisy","daisies: shasta and coreopsis rays, drooping coneflowers, fine asters",3,Gd,[.4,.6]),Qd=Gs("lily","lilies over arching straps: open recurved stars and long trumpets",2,jd,[.58,.85]),Jd=Gs("tulip","tulips: egg-shaped goblets of six petals over broad blue-green straps",2,Kd,[.36,.5]),eu=Gs("starflower","a cushion of small stars in drifts (phlox, alyssum) over a mound of leaf",2,Zd,[.2,.32]),tu=Gs("spire","spires: foxglove bells hanging from one side, and salvia wands",2,Yd,[.5,1.05]),hl=(a,e)=>ne(ee(I.box,I.boxLight,pe(.25+.55*e[1]+.25*a.next(),0,1)),a,.08,.015),pl=(a,e)=>ne(ee(I.boxDeep,I.box,.45+.45*a[1]),e,.05,.01);function mr(a,e,n,t,s){const r=new He,o=[0,t*.95,0];if(r.mass(o,n*.93,t*.93,n*.93,D.mass,pl,a,{rings:e===0?8:e===1?6:4,segs:e===0?12:e===1?9:7,lump:s.lump,pinch:s.pinch,bottom:.02,flex:.2,flutter:.05,ao:[.3,.9]}),e===2)return r;const i=s.pinch??0,l=Ws(o,n,t,n,e===0?s.points:Math.round(s.points*.25),a,c=>o[1]+c[1]*t>.06,.06).map(c=>{const f=1-i*Math.max(0,c.n[1]),d=s.loose?1+a.range(-.05,.12):1;return{p:[c.p[0]*f*d,c.p[1],c.p[2]*f*d],n:c.n,ao:c.ao}});return ko(r,l,{leaves:e===0?3:2,size:s.leaf*(e===0?1:1.7),col:hl,r:a,flex:.3}),r}function nu(a,e,n){const t=Ne(a);return n%3===1?mr(t,e,.42,.78,{lump:.04,pinch:.85,leaf:.068,points:300}):n%3===2?mr(t,e,.62,.42,{lump:.26,leaf:.1,points:260,loose:!0}):mr(t,e,.5,.47,{lump:.05,leaf:.068,points:300})}function su(a,e,n,t,s,r,o){const i=[],l=[[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[0,0,1],[1,0,0]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[0,1,0],[1,0,0]]],c=2/s,f=d=>Math.sign(d)*Math.pow(Math.abs(d),c);for(const[d,u,h]of l){if(d[1]<0)continue;const p=[];for(let m=0;m<=r;m++){const g=[];for(let v=0;v<=r;v++){const y=m/r*2-1,w=v/r*2-1,b=E(N(d,N(C(u,y),C(h,w)))),x=[f(b[0]),f(b[1]),f(b[2])],M=1+e.range(-.025,.025),z=[n[0]+x[0]*t[0]*M,Math.max(.02,n[1]+x[1]*t[1]*M),n[2]+x[2]*t[2]*M],A=E([Math.sign(x[0])*Math.pow(Math.abs(x[0])+1e-6,s-1)/t[0],Math.sign(x[1])*Math.pow(Math.abs(x[1])+1e-6,s-1)/t[1],Math.sign(x[2])*Math.pow(Math.abs(x[2])+1e-6,s-1)/t[2]]),_=.5+.5*A[1];g.push(a.vert(z,E(N(A,[0,.3,0])),pl(A,e),G(.3,.9,_),D.mass,.15*_,.05,e.next())),m>0&&v>0&&m<r&&v<r&&i.push({p:z,n:A,ao:G(.5,1,_)})}p.push(g)}for(let m=0;m<r;m++)for(let g=0;g<r;g++)a.quad(p[m][g],p[m+1][g],p[m+1][g+1],p[m][g+1])}return i}function au(a,e,n){const t=Ne(a),s=new He,r=n%2===1?.95:.65,o=n%2===1?.6:.5,i=[.62,r/2,o/2],l=su(s,t,[0,r/2,0],i,e===2?4:5,e===0?5:e===1?3:2);if(e===2)return s;const c=[],f=e===0?330:70;for(let d=0;d<f;d++){const u=t.next();let h,p;if(u<.4)h=[0,1,0],p=[t.range(-.58,.58),r,t.range(-o/2+.03,o/2-.03)];else{const g=u<.7?1:-1;h=[0,0,g],p=[t.range(-.58,.58),t.range(.06,r-.03),g*o/2]}const m=E(N(h,[t.range(-.15,.15),t.range(-.1,.15),t.range(-.15,.15)]));c.push({p,n:m,ao:G(.55,1,p[1]/r)})}return ko(s,[...l.filter((d,u)=>e===0||u%3===0),...c],{leaves:e===0?3:2,size:.066*(e===0?1:1.6),col:hl,r:t,flex:.2}),s}const ru={name:"boxball",about:"clipped box: a ball, a cone, and a loose leafy mound",variants:3,grow:nu,lod:[20,80,1200],size:[.55,1.5],wind:[.25,.3,.5,4],look:[.2,.35,.85,.2],yields:.35,burn:[.6,.5,.35,300],shadows:!0},ou={name:"hedge",about:"a clipped box hedge, 1.2 m segments planted a metre apart along an edge",variants:2,grow:au,lod:[20,80,1200],size:[.6,1],wind:[.1,.15,.4,4],look:[.2,.35,.85,.2],yields:.2,burn:[.6,.5,.35,300],shadows:!0};function iu(a,e,n){const t=Ne(a),s=new He,r=8,o=n%2===1?.55:.68,i=g=>o*(.82+.18*T0(0,.1,g))*Math.pow(pe((1-g)/.48,0,1),.85)*(1+.05*Math.sin(g*9+a)),l=[t.range(-.04,.04),0,t.range(-.04,.04)],c=g=>[l[0]*g*r+.06*Math.sin(g*5+a)*g,g*r,l[2]*g*r+.05*Math.cos(g*4+a)*g];e<2&&s.tube([[0,-.1,0],[0,.1,0],[0,.3,0]],[.1,.09,.08],e===0?6:4,D.bark,()=>I.barkCypress,()=>.4,()=>0);const f=e===0?14:e===1?8:6,d=e===0?22:e===1?10:6,u=Array.from({length:f},()=>[t.range(.82,1.12),t.range(0,6),t.range(.5,1.5)]),h=[];for(let g=0;g<=d;g++){const v=.015+.985*(g/d),y=c(v),w=i(v),b=[];for(let x=0;x<f;x++){const M=x/f*Math.PI*2+g*.07,[z,A,_]=u[x],k=z*(1+.08*Math.sin(v*14*_+A)),S=E([Math.cos(M),.25+.6*T0(.6,1,v),Math.sin(M)]),L=N(y,[Math.cos(M)*w*k,g===d?.15:0,Math.sin(M)*w*k]),T=pe((k-.82)/.3,0,1),P=ne(ee(I.cypressDeep,ee(I.cypress,I.cypressLight,v*.6),.35+.65*T),t,.05,.01);b.push(s.vert(L,S,P,G(.35,1,T*.6+v*.4),D.needle,.2*v,.15,t.next()))}h.push(b)}for(let g=0;g<d;g++)for(let v=0;v<f;v++){const y=(v+1)%f;s.quad(h[g][v],h[g+1][v],h[g+1][y],h[g][y])}const p=s.vert(c(0),[0,-1,0],I.cypressDeep,.3,D.needle,0,0,.5);for(let g=0;g<f;g++)s.tri(h[0][g],h[0][(g+1)%f],p);if(e===2)return s;const m=e===0?400:48;for(let g=0;g<m;g++){const v=Math.pow(t.next(),.85)*.93+.05,y=t.next()*Math.PI*2,w=[Math.cos(y),0,Math.sin(y)],b=i(v)*t.range(.84,1),x=N(c(v),C(w,b)),M=t.range(.18,.32)*(1-.35*v)*(e===0?1:1.7),z=M*t.range(.45,.6),A=E(N([0,1,0],C(w,t.range(.05,.2)))),_=t.next();s.diamond(N(x,C(A,-M*.25)),A,w,M,z,ne(ee(I.cypress,I.cypressLight,.15+.35*_*v+.1*_),t,.08,.015),D.needle,{at:.35,lift:.12,bent:E(N(w,[0,.3,0])),bend:.6,ao:G(.55,1,v),flex:.25*v,flutter:.6,rand:t.next()})}return s}const lu={name:"cypress",about:"Italian cypress: a dark flame-shaped column of ridged foliage and tufts",variants:2,grow:iu,lod:[40,160,3e3],size:[6,11],wind:[.6,.15,.3,3],look:[.12,.3,.8,.15],yields:.05,burn:[.8,.3,.25,600],shadows:!0},P0=.8;function Mo(a,e,n,t,s){const{limbs:r,tips:o}=Bd(n,Ne(a)),i=Ne(il(a,99,e)),l=new He;$d(l,r,n.height,e,t.bark[0],t.bark[1]);const c=o.reduce((f,d)=>N(f,C(d.p,1/o.length)),[0,0,0]);if(e===2){const f=new Map;for(const d of o){const u=r[d.limb.root];f.set(u,[...f.get(u)??[],d.p])}for(const[d,u]of f){const h=u.reduce((g,v)=>N(g,C(v,1/u.length)),[0,0,0]),p=Math.max(...u.map(g=>Math.hypot(g[0]-h[0],g[2]-h[2])))+t.puffR[1]*.8,m=Math.max(...u.map(g=>Math.abs(g[1]-h[1])))+t.puffR[1]*t.flat;l.on(d.pivot,d.phase,()=>l.mass(N(h,[0,m*.15,0]),p*.95,m*1.05,p*.95,t.part===D.petal?D.petal:D.mass,g=>C(t.col(i,g,.5+.25*g[1]),P0),i,{rings:4,segs:7,lump:.25,flex:.5,flutter:.3,ao:[.5,.95],lean:.25}))}return s?.(l,i,o,e),l}for(const f of o){const d=G(t.puffR[0],t.puffR[1],i.next())*pe(.75+.35*f.limb.depth/Math.max(1,n.forks+1),.7,1.15),u=N(f.p,C(f.d,d*.35)),h=pe(f.limb.flex[f.limb.flex.length-1]+.1,0,1);l.on(f.limb.pivot,f.limb.phase,()=>{if(e===1){l.mass(u,d*.82,d*t.flat*.85,d*.82,t.part===D.petal?D.petal:D.mass,p=>C(t.col(i,p,.45+.35*(.5+.5*p[1])),P0),i,{rings:3,segs:6,lump:.3,flex:h,flutter:.4,ao:[.45,.95],lean:.25}),zs(l,u,d,d*t.flat,Math.round(t.flakes*.15),t.size*1.7,t.part,t.col,i,{crown:c,flex:h,long:t.long,diamond:t.diamond,aoIn:.6});return}t.part===D.petal?zs(l,u,d,d*t.flat,t.flakes,t.size,t.part,t.col,i,{crown:c,flex:h,aoIn:.5,shell:[.35,1.05]}):zs(l,u,d,d*t.flat,t.flakes,t.size,t.part,t.col,i,{crown:c,flex:h,long:t.long,diamond:t.diamond,aoIn:.45,core:{part:D.mass,segs:8}}),t.leaves&&zs(l,u,d*.95,d*t.flat,Math.round(t.flakes*t.leaves[0]),t.size*1.1,D.leaf,p=>ne(t.leaves[1],p,.12,.02),i,{crown:c,flex:h,long:1.6,diamond:!0,aoIn:.5})})}return s?.(l,i,o,e),l}const cu={height:4.5,trunkH:.95,trunkR:.16,limbs:[3,4],spread:1,limbLen:1.9,forks:2,shorten:.7,droop:.3,upturn:.15,wander:.4,twist:.5};function fu(a,e,n){const t={...cu,limbLen:n%2===1?1.6:1.95,spread:n%2===1?.85:1.05};return Mo(a,e,t,{puffR:[.6,.9],flat:.58,flakes:150,size:.14,part:D.petal,diamond:!1,col:(s,r,o)=>s.next()<.12?C(I.petalBase,.85):ne(ee([.72,.62,.66],I.petalTip,Math.pow(o,1.5)),s,.06,.01),leaves:[.1,I.leafYellow],bark:[I.barkBlossom,I.barkBlossomLight]})}function du(a,e,n){const t={height:4,trunkH:.9,trunkR:.2,stems:n%2===1?2:1,limbs:n%2===1?[2,3]:[3,4],spread:.85,limbLen:1.35,forks:2,shorten:.68,droop:.25,upturn:.2,wander:.5,twist:.8};return Mo(a,e,t,{puffR:[.4,.58],flat:.7,flakes:54,size:.13,part:D.leaf,diamond:!0,col:(s,r,o)=>ne(s.next()<.4?I.oliveSilver:ee(C(I.olive,.7),I.olive,o),s,.08,.015),bark:[I.barkOlive,I.barkOliveLight]})}function uu(a,e,n){const t={height:3,trunkH:.45,trunkR:.11,stems:n%2===1?4:3,limbs:[1,2],spread:.55,limbLen:1.1,forks:1,shorten:.7,droop:.3,upturn:.35,wander:.4,twist:.4};return Mo(a,e,t,{puffR:[.38,.52],flat:.75,flakes:56,size:.11,part:D.leaf,diamond:!0,col:(s,r,o)=>ne(ee(I.leafDeep,I.pom,.4+.6*o),s,.1,.015),bark:[I.barkPom,I.barkPom]},(s,r,o,i)=>{i!==2&&o.forEach((l,c)=>s.on(l.limb.pivot,l.limb.phase,()=>{const f=pe(l.limb.flex[l.limb.flex.length-1]+.1,0,1);for(let d=0;d<(i===0?3:1);d++){const u=E([r.range(-1,1),r.range(.2,1),r.range(-1,1)]);s.flake(N(l.p,C(u,.36)),u,.07*(i===0?1:1.5),I.petalTip,D.petal,{flex:f,flutter:.5,rand:r.next()})}c%2===0&&s.ball(N(l.p,[r.range(-.15,.15),-.3,r.range(-.15,.15)]),.045,I.pomFruit,D.fruit,{flex:f,rand:r.next()})}))})}const hu={name:"blossom",about:"the blossom tree (cherry, almond): a dark twisting trunk under clouds of pink or white bloom",variants:2,grow:fu,lod:[35,140,2e3],size:[4.2,6],blooms:[...C0.pink,...C0.white],wind:[.4,.8,.8,2.5],look:[.5,.45,.75,.1],yields:.05,burn:[.7,.8,.3,900],shadows:!0},pu={name:"olive",about:"the olive: a gnarled trunk, an open crown of narrow silver-green leaves",variants:2,grow:du,lod:[35,140,2e3],size:[3.2,4.8],blooms:["#ffffff"],wind:[.3,.7,1,3],look:[.35,.45,.75,.15],yields:.05,burn:[.6,.6,.3,900],shadows:!0},mu={name:"pomegranate",about:"the pomegranate: many stems, glossy dark leaves, scarlet flowers and red fruit",variants:2,grow:uu,lod:[30,120,1500],size:[2.4,3.6],blooms:["#e2452f","#ea5a32","#d93a2a"],wind:[.35,.8,.9,3],look:[.3,.4,.75,.35],yields:.15,burn:[.6,.7,.35,700],shadows:!0};function gu(a,e,n){const t=Ne(a),s=new He,r=n%2===1?10:8.5,o=E([t.range(-.12,.12),1,t.range(-.12,.12)]),i=e===0?40:e===1?12:4,l=Ds([0,-.1,0],o,r,i,0,.05,.08,t),c=l[l.length-1],f=u=>{const h=u/i,p=e===0?u%2===0?1.06:.97:1;return(.3+.12*Math.exp(-h*18)+.08*pe((h-.9)/.1,0,1))*p};if(s.tube(l,l.map((u,h)=>f(h)),e===0?10:e===1?6:4,D.bark,u=>e===0&&u%2===1?I.palmRing:ne(ee(I.palmTrunk,C(I.palmTrunk,1.15),u/i),t,.05,.01),u=>e===0&&u%2===1?.55:.85,u=>u/i*.15,{cap:!0}),e<2){const u=e===0?18:8;for(let h=0;h<u;h++){const p=h/u*Math.PI*2+t.range(-.2,.2),m=[Math.cos(p),0,Math.sin(p)],g=N(c,N(C(m,.28),[0,-t.range(.15,.6),0]));s.diamond(g,E(N(m,[0,t.range(.4,1.2),0])),m,t.range(.35,.6),.16,ne(I.frondOld,t,.12,.03),D.frond,{at:.3,lift:.05,ao:.6,flex:.15,flutter:.1,rand:t.next()})}}const d=e===0?22:e===1?16:10;for(let u=0;u<d;u++){const h=u/(d-1),p=u*2.39996+t.range(-.15,.15),m=G(1.15,-.55,Math.pow(h,.9))+t.range(-.12,.12),g=E([Math.cos(p)*Math.cos(m),Math.sin(m),Math.sin(p)*Math.cos(m)]),v=t.range(3.2,4.2)*(h<.15?.8:1),y=h>.82,w=N(c,C(g,.12));s.on(c,t.next(),()=>dl(s,w,g,v,{pairs:e===0?26:16,leafLen:.64,leafW:.055,v:.6,arch:G(.25,1.4,h),spread:.45,part:D.frond,col0:y?I.frondOld:ne(I.frond,t,.08,.02),col1:y?C(I.frondOld,1.1):ne(I.frondTip,t,.08,.02),rachis:I.frondOld,rachisW:.05,lod:e,r:t,flex0:.05,flex1:1,start:.14,droopLeaf:.6,ragged:.25}))}if(e<2){const u=t.int(3,5);for(let h=0;h<u;h++){const p=t.next()*Math.PI*2,m=[Math.cos(p),0,Math.sin(p)],g=N(c,N(C(m,.35),[0,-.3,0]));s.on(c,t.next(),()=>{const v=e===0?6:3;for(let y=0;y<v;y++){const w=E(N(m,[t.range(-.4,.4),-t.range(1.2,2.2),t.range(-.4,.4)])),b=t.range(.35,.6);e===0&&s.blade(g,w,b,.008,.2,2,D.stem,I.dates,I.dates,{flex0:.3,flex1:.5,flutter:0,taper:.3,rand:t.next()});for(let x=0;x<(e===0?4:2);x++){const M=N(g,C(w,b*(.35+x*.15)));s.ball(N(M,[t.range(-.03,.03),0,t.range(-.03,.03)]),e===0?.022:.05,ne(I.dates,t,.12,.03),D.fruit,{flex:.45,rand:t.next(),squash:1.4})}}})}}return s}const vu={name:"datepalm",about:"the date palm: a ringed trunk, a crown of arching pinnate fronds, orange dates",variants:2,grow:gu,lod:[45,170,3e3],size:[7,13],blooms:["#ffffff"],wind:[.35,1,1,2.5],look:[.4,.45,.75,.25],yields:0,burn:[.7,.6,.2,1200],shadows:!0},I0=[1.6,2.6,3.6],xu=2.6,Ms=(a,e)=>ne(ee([.66,.58,.64],[1,1,1],Math.pow(e,1.2)),a,.08,.02);function gr(a,e,n,t,s,r,o,i){for(let l=0;l<s;l++){const c=E([e.range(-1,1),e.range(-.8,.8),e.range(.1,1.2)]),f=e.range(.25,1.05),d=N(n,C(c,t*f)),u=E(N(c,[e.range(-.5,.5),e.range(-.3,.5),e.range(0,.6)]));a.flake(d,u,o*e.range(.75,1.2),Ms(e,f),D.bract,{bent:E(N(c,[0,.2,.6])),bend:.6,ao:G(.55,1,f),flex:i,flutter:1,rand:e.next(),spin:e.next()*3})}for(let l=0;l<r;l++){const c=E([e.range(-1,1),e.range(-.6,.6),e.range(-.2,1)]),f=N(n,C(c,t*e.range(.4,.95)));a.diamond(f,E(N(c,[0,-.4,0])),E(N(c,[0,.3,.4])),o*1.3,o*.75,ne(I.bougLeaf,e,.12,.02),D.leaf,{at:.45,lift:.1,ao:.75,flex:i,flutter:.8,rand:e.next()})}}function yu(a,e,n){const t=Ne(a),s=new He,r=I0[n%I0.length],o=xu,i=4;for(let c=0;c<i;c++){const f=(c+t.range(.25,.75))/i,d=-o/2+o*f,u=Math.sin(Math.PI*f),h=[d,.03+.05*u,t.range(-.18,0)],p=t.range(.24,.36)*(.6+.4*u);s.on([d,0,0],t.next(),()=>{if(e===2){s.mass(h,p*1.1,p*.6,p*1.1,D.bract,m=>Ms(t,.6+.4*m[1]),t,{rings:3,segs:6,lump:.25,flex:.15,ao:[.6,1]});return}e===0?gr(s,t,N(h,[0,p*.05,0]),p,46,12,.1,.2):(s.mass(h,p*.8,p*.38,p*.8,D.bract,m=>Ms(t,.45+.4*m[1]),t,{rings:3,segs:5,lump:.3,flex:.15,ao:[.45,.9]}),gr(s,t,N(h,[0,p*.1,0]),p,9,3,.15,.2))})}const l=e===0?11:e===1?8:5;for(let c=0;c<l;c++){const f=-o/2+o*(c+t.range(.25,.75))/l,d=1-Math.pow(Math.abs(f)/(o/2),1.6),u=r*(.45+.55*d)*t.range(.78,1.08),h=[f,.05,.04],p=t.range(-.25,.25),m=t.range(.1,.24),g=v=>[f+p*v*v+.05*Math.sin(v*7+c),.05-u*v,.06+m*Math.sin(Math.PI*Math.min(1,v*1.3))*(1-.4*v)+.04*v];s.on(h,t.next(),()=>{if(e===2){const M=g(.5);s.mass(M,.22,u*.52,.12,D.bract,z=>Ms(t,.65+.3*z[2]),t,{rings:4,segs:5,lump:.2,flex:.5,flutter:.3,ao:[.6,1],lean:0});return}const y=Math.max(2,Math.round(u/(e===0?.14:.26))),w=Array.from({length:y+1},(M,z)=>g(z/y)),b=e===0?1:2.2,x=w.map((M,z)=>G(.06,.025,z/y)*b*t.range(.7,1.25)*(z===y?.4:1));s.tube(w,x,e===0?5:4,D.bract,()=>Ms(t,e===0?.3:.55),M=>G(.6,.85,M/y),M=>pe(M/y,.05,1),{cap:!0,flutter:.2});for(let M=0;M<=y;M++){const z=M/y,A=G(.2,.1,z)*t.range(.8,1.15);gr(s,t,w[M],A,e===0?Math.round(G(8,5,z)):4,e===0?t.next()<.5?3:2:1,(e===0?.11:.16)*G(1.1,.8,z),pe(z,.05,1))}})}return s}const wu={name:"bougainvillea",about:"bougainvillea over a wall top: a cushion on the coping, curtains of magenta strands down its face",variants:3,grow:yu,hangs:!0,lod:[30,110,1600],size:[1.6,3.6],blooms:["#c2378a","#d6479b","#b02c7c","#cf3f93","#e05aa8"],wind:[.5,.8,1,3],look:[.5,.45,.75,.1],yields:.3,burn:[.8,.7,.45,600],shadows:!0};function bu(a,e,n,t,s){const r=s===0?18:s===1?10:6,o=e.next()*Math.PI*2,i=.32,l=ne(I.pad,e,.12,.03),c=a.vert(N(n,[0,.006,0]),[0,1,0],ne(I.padLight,e,.08,.02),1,D.pad,.2,.1,e.next()),f=e.range(.01,.03),d=e.next()*6,u=[],h=[];for(let p=0;p<=r;p++){const m=o+i/2+p/r*(Math.PI*2-i),g=[Math.cos(m),0,Math.sin(m)],v=1+.03*Math.sin(m*5+d);h.push(a.vert(N(n,N(C(g,t*.6*v),[0,.004,0])),[g[0]*.05,1,g[2]*.05],ee(l,I.padLight,.35),1,D.pad,.25,.2,e.next())),u.push(a.vert(N(n,N(C(g,t*v),[0,f*(.6+.4*Math.sin(m*3+d)),0])),E([g[0]*.35,1,g[2]*.35]),l,.9,D.pad,.35,.45,e.next()))}for(let p=0;p<r;p++)a.tri(c,h[p+1],h[p]),a.quad(h[p],h[p+1],u[p+1],u[p])}function _u(a,e,n,t,s){const r=E([e.range(-.12,.12),1,e.range(-.12,.12)]),o=s===0?[[7,.45,.9],[8,.95,1],[8,1.5,.92]]:s===1?[[6,.6,.95],[7,1.3,1]]:[[5,1,1]],i=(l,c)=>ee(I.petalBaseWarm,[.78,.6,.68],Math.pow(l,1.4)*(.85+.15*c));if(o.forEach(([l,c,f],d)=>{for(let u=0;u<l;u++){const h=u/l*Math.PI*2+d*.4+e.range(-.08,.08),p=t*f*e.range(.92,1.06);fl(a,n,r,h,Math.PI*2/l*1.25,p,m=>t*(.12+c*.55*Math.sin(m*Math.PI*.55)+.1*m),{rows:s===0?4:s===1?2:1,cols:s===0?2:1,col:i,flex:.85,ao0:.7,rand:e.next(),tipWidth:0})}}),a.fan(N(n,C(r,t*.32)),r,t*.16,D.disc,I.lotusPod,C(I.lotusPod,.8),{n:s===0?8:5,dome:.15,flex:.85}),s===0)for(let l=0;l<12;l++){const c=l/12*Math.PI*2;a.blade(N(n,C(r,t*.12)),E(N(r,[Math.cos(c)*.7,0,Math.sin(c)*.7])),t*.28,.006,.2,1,D.disc,I.stamen,I.discGold,{flex0:.85,flex1:.9,flutter:.2,taper:.3,rand:e.next()})}}function ku(a,e,n,t){const s=[[.05,0],[.32,.2],[.38,.45],[.26,.75],[0,1]];a.lathe(e,s.map(([r,o])=>[r*n,o*n*1.7]),t===0?8:5,D.petal,r=>ee(I.petalBaseWarm,[.75,.55,.65],r/(s.length-1)),r=>G(.75,1,r/(s.length-1)),.8)}function zu(a,e,n){const t=Ne(a),s=new He,r=n===0?t.int(5,7):t.int(7,9);for(let i=0;i<r;i++){const l=i*2.39996+t.range(-.3,.3),c=.55*Math.sqrt((i+.5)/r)*t.range(.8,1.15);s.on([0,-.3,0],t.next(),()=>bu(s,t,[Math.cos(l)*c,.004+i*.0015,Math.sin(l)*c],t.range(.14,.3),e))}const o=n===0?0:n===1?1:2;for(let i=0;i<o+(n===0?0:1);i++){const l=i===o,c=t.next()*Math.PI*2,f=t.range(.05,.3),d=l?t.range(.14,.26):t.range(.05,.13),u=[Math.cos(c)*f,-.25,Math.sin(c)*f],h=N(u,[t.range(-.05,.05),.25+d,t.range(-.05,.05)]);s.on(u,t.next(),()=>{e<2&&s.blade(u,E([h[0]-u[0],h[1]-u[1],h[2]-u[2]]),Math.hypot(h[0]-u[0],h[1]-u[1],h[2]-u[2]),.012,.05,2,D.stem,C(I.stemGreen,.8),I.stemGreen,{flex0:0,flex1:.8,flutter:.05,taper:.2,rand:t.next()}),l?ku(s,h,.06,e):_u(s,t,h,.16*t.range(.9,1.1),e)})}return s}const Mu={name:"lotus",about:"lotus on the pools: notched floating pads, pink many-petalled flowers and buds",variants:3,grow:zu,lod:[18,70,400],size:[.85,1.3],scaled:!0,blooms:["#f2a7c3","#f5b8cf","#ee98b8","#f8d0de"],wind:[.05,.5,.6,2],look:[.45,.4,.6,.6],yields:.6,burn:[.15,.6,.4,300],shadows:!1};function Su(a,e,n){const t=Ne(a),s=Ne(il(a,e,5)),r=new He,o=n%2===1?.75:.55,i=n%2===1?.75:.6,l=(f,d,u)=>ne(ee(C(I.scrub,.75),I.scrubLight,pe(.3+.5*u+.2*d[1],0,1)),f,.1,.02),c=14;for(let f=0;f<c;f++){const d=bn(t,1.1),u=G(.6,1,t.next())*Math.hypot(o*d[0],i*d[1],o*d[2])*1.05,h=Ds([0,-.03,0],d,u,3,.15,.2,.4,t),p=h[h.length-1];r.on([0,0,0],t.next(),()=>{if(e===0&&r.tube(h,h.map((g,v)=>.016*(1-.7*v/3)),3,D.bark,()=>I.scrubStem,()=>.55,g=>g/3*.6),e===2)return;const m=t.range(.18,.3);e===1&&r.mass(p,m,m*.7,m,D.mass,g=>l(s,g,.7),s,{rings:3,segs:5,lump:.3,flex:.5,ao:[.5,1]}),zs(r,p,m,m*.75,e===0?30:6,e===0?.075:.12,D.leaf,l,s,{crown:[0,i*.5,0],flex:.6,long:1.7,diamond:!0,aoIn:.5,core:e===0?{part:D.mass,segs:6}:void 0})})}return e===2&&r.mass([0,i*.45,0],o*.9,i*.55,o*.9,D.mass,f=>l(s,f,.6+.3*f[1]),s,{rings:4,segs:7,lump:.3,bottom:0,flex:.4,ao:[.45,1]}),r}function Au(a,e,n){const t=Ne(a),s=new He,r=n%2===1?.55:.4,o=84,i=e===0?1:e===1?3:8;for(let l=0;l<o;l++){const c=bn(t,1),f=[c[0]*.04*t.next(),-.02,c[2]*.04*t.next()],u=t.next()<.25?ne(I.tuftBase,t,.1,.02):ne(I.tuft,t,.1,.03),h=r*t.range(.6,1.05),p=t.range(.4,1.4),m=t.next();s.skip=l%i!==0,s.on(f,m,()=>s.blade(f,c,h,.008*(e===0?1:e===1?2:3.2),p,e===0?3:e===1?2:1,D.blade,ne(I.tuftBase,t,.1,.02),u,{flex0:0,flex1:1,flutter:.4,ao0:.45,rand:t.next()}))}for(let l=0;l<6;l++){const c=bn(t,.45);s.skip=e===1&&l>1||e===2,s.on([0,0,0],t.next(),()=>{const f=s.blade([0,0,0],c,r*t.range(1.1,1.35),.004,.15,2,D.stem,I.tuftBase,I.tuft,{flex0:0,flex1:1,flutter:.2,taper:.3,rand:t.next()});s.blade(N(f,C(c,-.09)),E(N(c,[0,.3,0])),.1,.012,.1,1,D.blade,C(I.tuft,1.05),C(I.tuft,1.15),{flex0:1,flex1:1,flutter:.5,taper:.7,rand:t.next()})})}return s.skip=!1,s}function Lu(a,e,n){const t=Ne(a),s=new He,r=n%2===1,o=e===0?r?30:22:e===1?14:8;for(let i=0;i<o;i++){const l=i*2.39996+t.range(-.1,.1),c=i/o,f=G(1.3,.25,Math.pow(1-c,.8))+t.range(-.08,.08),d=[Math.cos(l)*Math.cos(f),Math.sin(f),Math.sin(l)*Math.cos(f)],u=(r?.7:.45)*G(.55,1,1-c*.6)*t.range(.9,1.1),h=u*.24,p=ne(I.agave,t,.08,.02);s.leaf([Math.cos(l)*.03,.02,Math.sin(l)*.03],d,[0,1,0],u,h,D.leaf,(m,g)=>ee(ee(I.agaveBase,p,Math.min(1,m*2)),I.agaveEdge,g>.9&&e===0?.65:0),{segs:e===0?4:e===1?2:1,shape:m=>Math.pow(Math.sin(Math.PI*Math.min(1,.25+m*.85)),.7)*(1-m*.2),fold:.45,cup:.1,curl:G(-.1,.35,1-c),flex0:0,flex1:.12,flutter:.05,ao0:.4,rand:t.next()})}return s}const Tu={name:"scrub",about:"desert scrub: a twiggy grey-green mound of sage and saltbush",variants:2,grow:Su,lod:[18,70,500],size:[.4,1],blooms:["#ffffff"],wind:[.4,.7,.8,3.5],look:[.25,.4,.7,.05],yields:.4,burn:[1,.7,.6,900],shadows:!0},Cu={name:"bunchgrass",about:"bunchgrass: a fountain of pale straw blades and seed stalks",variants:2,grow:Au,lod:[15,55,350],size:[.3,.65],blooms:["#ffffff"],wind:[1,1.3,.8,4],look:[.55,.5,.7,.05],yields:1,burn:[1,.6,.85,240],shadows:!1},Nu={name:"agave",about:"agave: a stiff rosette of thick channelled blue-green leaves",variants:2,grow:Lu,lod:[20,80,600],size:[.4,1],blooms:["#ffffff"],wind:[.05,.1,.05,2],look:[.15,.3,.7,.4],yields:0,burn:[.25,.3,.2,1800],shadows:!0},vr=[[.13,0],[.15,.03],[.14,.07],[.09,.1],[.1,.14],[.22,.24],[.3,.36],[.29,.47],[.21,.56],[.2,.6],[.27,.63],[.27,.67],[.23,.67],[.2,.62]],E0=.6;function Pu(a,e,n){const t=Ne(a),s=new He,r=n%3,o=r===0?I.terracotta:r===1?I.bronze:I.creamStone,i=e===2?vr.filter((c,f)=>f%2===0||f===vr.length-1):vr;s.lathe([0,0,0],i,e===0?20:e===1?10:6,D.pot,c=>ee(C(o,.8),o,Math.min(1,i[c][1]/.5)),c=>G(.55,1,Math.min(1,i[c][1]/.6))),s.fan([0,E0,0],[0,1,0],.2,D.soil,I.potSoil,C(I.potSoil,.8),{n:e===0?10:6,flex:0,ao:.6});const l=[0,E0,0];if(r===0){const c=e===0?14:e===1?8:5;for(let f=0;f<c;f++){const d=f*2.39996+t.range(-.2,.2),u=t.range(.35,1.2),h=[Math.cos(d)*Math.cos(u),Math.sin(u),Math.sin(d)*Math.cos(u)];s.on(l,t.next(),()=>dl(s,N(l,C(h,.03)),h,t.range(.5,.75),{pairs:e===0?16:9,leafLen:.11,leafW:.025,v:.15,arch:1.4,spread:.3,part:D.frond,col0:ne(I.fern,t,.1,.02),col1:I.fernTip,rachis:I.fern,rachisW:.012,lod:e,r:t,flex0:.05,flex1:1,start:.12,droopLeaf:.4}))}}else if(r===1){const c=N(l,[0,.1,0]);if(s.mass(c,.27,.16,.27,D.mass,f=>ne(ee(I.leafDeep,I.leaf,.4+.4*f[1]),t,.06,.01),t,{rings:e===0?5:4,segs:e===0?9:6,lump:.2,flex:.3,ao:[.4,.95]}),e<2)for(const f of Ws(c,.3,.19,.3,e===0?40:12,t,d=>d[1]>-.4))s.diamond(f.p,E(N(f.n,[t.range(-.6,.6),0,t.range(-.6,.6)])),f.n,.07,.06,ne(I.leaf,t,.12,.02),D.leaf,{bent:f.n,ao:f.ao,flex:.4,flutter:.5,rand:t.next()});for(const f of Ws(c,.31,.2,.31,e===0?14:6,t,d=>d[1]>.1))for(let d=0;d<(e===0?7:e===1?3:1);d++){const u=E(N(f.n,[t.range(-.5,.5),t.range(0,.6),t.range(-.5,.5)]));s.flake(N(f.p,C(u,.035)),u,e===2?.1:.04,I.petalTip,D.petal,{flex:.5,flutter:.4,rand:t.next()})}}else{const c=e===0?22:e===1?10:6;for(let f=0;f<c;f++){const d=f*2.39996,u=G(1.4,.5,f/c),h=[Math.cos(d)*Math.cos(u),Math.sin(u),Math.sin(d)*Math.cos(u)];s.on(l,t.next(),()=>s.blade(N(l,[0,.02,0]),h,t.range(.45,.7),.035*(e===0?1:1.4),.5,e===0?3:1,D.blade,C(I.leafBlue,.8),ne(I.leafLight,t,.1,.02),{flex0:0,flex1:.8,flutter:.5,ao0:.5,rand:t.next()}))}}return s}const Iu={name:"urn",about:"an urn (terracotta, bronze, cream stone) with a fern, a flowering mound or a fountain of straps",variants:3,grow:Pu,lod:[22,85,700],size:[.9,1.4],blooms:["#e5534b","#f2a7c3","#ffffff","#c94f7c"],wind:[0,.8,.8,3],look:[.3,.35,.75,.5],yields:0,burn:[.4,.8,.4,400],shadows:!0},Eu=[Rd,Xd,Qd,Jd,eu,tu,ru,ou,lu,hu,pu,mu,vu,wu,Mu,Tu,Cu,Nu,Iu];Object.fromEntries(Eu.map((a,e)=>[a.name,e]));const xr=32;function Ou(a,e){const n=a[0],t=n.buckets;if(a.length===1)return n;const s=new Uint32Array(t);a.forEach((d,u)=>{const h=e[u]?d.room:0;for(let p=0;p<t;p++)s[p]+=(p+1<t?d.args[(p+1)*5+4]:h)-d.args[p*5+4]});const r=n.args.slice();let o=0;for(let d=0;d<t;d++)r[d*5+4]=o,o+=s[d];const i=e.reduce((d,u)=>d+u,0),l=new Uint8Array(Math.max(1,i)*xr);let c=0;a.forEach((d,u)=>{l.set(new Uint8Array(d.instances,0,e[u]*xr),c),c+=e[u]*xr});const f=d=>[...new Set(d.flat())].sort((u,h)=>u-h);return{...n,instances:l.buffer,args:r,room:Math.max(1,o),live:f(a.map(d=>d.live)),casting:f(a.map(d=>d.casting))}}const aa=Math.max(...fn.wedges.map(a=>a.r1))+22,$r=[jn.x-aa,jn.z-aa,jn.x+aa,Math.max(jn.z+aa,ye.landings[0][1]+12)];let yr=null;function So(a,e){const n=()=>new Worker(new URL("/portalverse/assets/build.worker-DsXWfUZT.js",import.meta.url),{type:"module",name:e}),t=r=>new Promise((o,i)=>{r.onmessage=l=>{"loaded"in l.data||(o(l.data),r.terminate())},r.onerror=l=>{i(new Error(`${e}: ${l.message}`)),r.terminate()},r.postMessage(a)});if(yr)return yr.then(()=>t(n()));const s=n();return yr=new Promise(r=>{s.addEventListener("message",o=>{o.data&&"loaded"in o.data&&r()}),s.addEventListener("error",()=>r())}),t(s)}async function O0(a,e=1){const n=await So({job:a,regions:e},`build.${a}`);if(!("part"in n))throw new Error(`build: no ${a}`);return n}async function ml(a,e=1){const n=Math.max(1,e),t=await Promise.all(Array.from({length:n},(o,i)=>So({job:"carve",levels:a,box:$r,part:i,of:n},`build.carve${i}`))),s=t.map(o=>{if(!("carve"in o))throw new Error("build: no carve");return o.carve});return{carve:s[0].map((o,i)=>{const{c0:l,r0:c,w:f,h:d}=o,u=new Float32Array(f*d);return s.forEach((h,p)=>{const m=h[i];for(let g=p,v=0;g<d;g+=n,v++)u.set(m.floor.subarray(v*f,(v+1)*f),g*f)}),{c0:l,r0:c,w:f,h:d,floor:u}}),ms:Math.max(...t.map(o=>o.ms))}}async function Ru(a,e=1){const n=Uu(a,Math.max(1,e)),s=(await Promise.all(n.map((r,o)=>So({job:"flora",beds:r,meshes:o===0},`build.flora${o}`)))).map(r=>{if(!("flora"in r))throw new Error("build: no flora");return r});return{flora:Ou(s.map(r=>r.flora),s.map(r=>r.count)),count:s.reduce((r,o)=>r+o.count,0),ms:Math.max(...s.map(r=>r.ms))}}function Uu(a,e){if(e===1||a.length<2)return[a];const n=1.5,t=a.map(f=>{let d=1/0,u=1/0,h=-1/0,p=-1/0;for(const[m,g]of f.poly)m<d&&(d=m),m>h&&(h=m),g<u&&(u=g),g>p&&(p=g);return{x0:d-n,z0:u-n,x1:h+n,z1:p+n}}),s=a.map((f,d)=>d),r=f=>{for(;s[f]!==f;)f=s[f]=s[s[f]];return f},o=a.map((f,d)=>d).sort((f,d)=>t[f].x0-t[d].x0);for(let f=0;f<o.length;f++){const d=t[o[f]];for(let u=f+1;u<o.length&&t[o[u]].x0<=d.x1;u++){const h=t[o[u]];h.z0<=d.z1&&d.z0<=h.z1&&(s[r(o[f])]=r(o[u]))}}const i=f=>{let d=0;for(let u=0,h=f.poly;u<h.length;u++){const[p,m]=h[u],[g,v]=h[(u+1)%h.length];d+=p*v-g*m}return Math.abs(d)/2*f.density},l=new Map;a.forEach((f,d)=>{const u=r(d),h=l.get(u)??{beds:[],cost:0};h.beds.push(d),h.cost+=i(f),l.set(u,h)});const c=Array.from({length:e},()=>({beds:[],cost:0}));for(const f of[...l.values()].sort((d,u)=>u.cost-d.cost)){const d=c.reduce((u,h)=>h.cost<u.cost?h:u);d.beds.push(...f.beds),d.cost+=f.cost}return c.filter(f=>f.beds.length).map(f=>f.beds.sort((d,u)=>d-u).map(d=>a[d]))}function Fu(a,e,n=!1){const t=(s,r,o,i)=>{const l=a.levels[i],c=e[i],f=Math.round((s-l.cx+l.half)/l.texel-.5)-c.c0,d=Math.round((r-l.cz+l.half)/l.texel-.5)-c.r0,u=f>=0&&f<c.w&&d>=0&&d<c.h?c.floor[d*c.w+f]:NaN;return Number.isNaN(u)?o:u};return n?a.editSliced($r,t):(a.edit($r,t),Promise.resolve())}const gl={name:"CnRidge",size:64,align:16,fields:[{name:"a",offset:0,size:16,type:"vec4f"},{name:"b",offset:16,size:16,type:"vec4f"},{name:"c",offset:32,size:16,type:"vec4f"},{name:"h",offset:48,size:4,type:"f32"}]},vl={name:"CnWedge",size:40,align:8,fields:[{name:"d0",offset:0,size:8,type:"vec2f"},{name:"d1",offset:8,size:8,type:"vec2f"},{name:"r0",offset:16,size:4,type:"f32"},{name:"r1",offset:20,size:4,type:"f32"},{name:"steps",offset:24,size:4,type:"f32"},{name:"drop",offset:28,size:4,type:"f32"},{name:"w",offset:32,size:4,type:"f32"},{name:"short",offset:36,size:4,type:"f32"}]},Du={name:"GroundSample",size:32,align:16,fields:[{name:"albedo",offset:0,size:12,type:"vec3f"},{name:"rough",offset:12,size:4,type:"f32"},{name:"nrm",offset:16,size:12,type:"vec3f"},{name:"wet",offset:28,size:4,type:"f32"}]},Wu={name:"GrBed",size:20,align:4,fields:[{name:"i",offset:0,size:4,type:"i32"},{name:"kind",offset:4,size:4,type:"i32"},{name:"t",offset:8,size:4,type:"f32"},{name:"top",offset:12,size:4,type:"f32"},{name:"bottom",offset:16,size:4,type:"f32"}]},Hu=`struct World {
  sunDir: vec3f, _p1: f32,
  moonDir: vec3f, _p3: f32,
  _p4: vec4f,
  cascades: array<mat4x4f, 4>,
  splits: vec4f,
  shadowParams: vec4f,
  site: vec4f,
  haze: vec4f,
  terrainLevels: array<vec4f, 5>,
  _p11: vec4f,
  sunTrue: vec4f,
  moon: vec4f,
  night: vec4f,
  _p15: vec4f, _p16: vec4f, _p17: vec4f,
  aurora0: vec4f,
  aurora1: vec4f,
  _p20: vec4f,
  _p21: vec4f,
  lamps: array<vec4f, 16>,
  _p23: vec4f,
  cave: array<vec4f, 8>,
}`,qu=`fn grHash(p: vec3f) -> f32 {
  var q = fract(p * vec3f(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}`,Bu=`fn grNoise(p: vec3f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(grHash(i), grHash(i + vec3f(1, 0, 0)), u.x), mix(grHash(i + vec3f(0, 1, 0)), grHash(i + vec3f(1, 1, 0)), u.x), u.y),
    mix(mix(grHash(i + vec3f(0, 0, 1)), grHash(i + vec3f(1, 0, 1)), u.x), mix(grHash(i + vec3f(0, 1, 1)), grHash(i + vec3f(1, 1, 1)), u.x), u.y), u.z);
}`,$u="fn grFbm(p: vec3f) -> f32 { return grNoise(p) * 0.5 + grNoise(p * 2.03) * 0.25 + grNoise(p * 4.07) * 0.125 + grNoise(p * 8.13) * 0.0625; }",Vu=`fn grBed(y: f32) -> GrBed {
  var b: GrBed;
  let n = CN_STRATA_N;
  if (y <= cnStrataY(u32(0))) { b.i = -1; b.kind = 1; b.t = 0.0; b.top = cnStrataY(u32(0)); b.bottom = y - 1.0; return b; }
  if (y >= cnStrataY(u32(n - 1))) {
    let k = floor((y - cnStrataY(u32(n - 1))) / 24.0);
    b.i = n + i32(k); b.kind = 2; b.bottom = cnStrataY(u32(n - 1)) + k * 24.0; b.top = b.bottom + 24.0; b.t = (y - b.bottom) / 24.0;
    return b;
  }
  var lo = 0;
  var hi = n - 2;
  loop {
    if (lo >= hi) { break; }
    let m = (lo + hi + 1) / 2;
    if (cnStrataY(u32(m)) <= y) { lo = m; } else { hi = m - 1; }
  }
  b.i = lo;
  b.kind = i32(cnStrataK(u32(lo)));
  b.bottom = cnStrataY(u32(lo));
  b.top = cnStrataY(u32(lo + 1));
  b.t = (y - b.bottom) / max(b.top - b.bottom, 1e-3);
  return b;
}`,Gu=`fn grBedColour(b: GrBed) -> vec3f {
  let h = grHash(vec3f(f32(b.i), 3.7, 1.3));
  var col = mix(GR_TERRACOTTA, GR_SIENNA, smoothstep(0.3, 0.7, h));
  col = mix(col, GR_ROSE, smoothstep(0.72, 0.95, grHash(vec3f(f32(b.i), 8.1, 2.9))) * 0.8);
  col = mix(col, GR_PEACH, smoothstep(0.85, 0.98, grHash(vec3f(f32(b.i), 5.3, 7.7))) * 0.6);
  if (b.kind == 1) { col = mix(col, GR_SCREE, 0.55); }
  return col;
}`,ju=`fn grRock(p: vec3f, n: vec3f) -> vec3f {
  let y = p.y - CN_PLAIN_Y + (grNoise(vec3f(p.x, 0.0, p.z) * 0.02) - 0.5) * 1.4 + (grNoise(vec3f(p.x, 0.0, p.z) * 0.11) - 0.5) * 0.35;
  let b = grBed(y);
  var col = grBedColour(b);
  let soft = smoothstep(0.75, 0.95, n.y) * 3.0;
  if (soft > 0.0) {
    let up = b.top - y;
    let down = y - b.bottom;
    if (up < soft) { col = mix(col, grBedColour(grBed(b.top + 0.01)), 0.5 * (1.0 - up / soft)); }
    if (down < soft) { col = mix(col, grBedColour(grBed(b.bottom - 0.01)), 0.5 * (1.0 - down / soft)); }
  }
  let lam = grNoise(vec3f(p.x * 0.05, y * 1.6, p.z * 0.05)) * 0.6 + grNoise(vec3f(p.x * 0.02, y * 0.55, p.z * 0.02)) * 0.4;
  col *= mix(0.88, 1.1, lam);
  let below = b.top - y;
  let cap = select(0.0, 1.0 - smoothstep(1.2, 2.4 + grNoise(p * 0.3) * 0.8, below), b.kind == 2) * (1.0 - smoothstep(0.8, 0.96, n.y));
  col = mix(col, GR_CREAM, cap * 0.85);
  col = mix(col, GR_PEACH, (1.0 - smoothstep(0.0, 0.5, y - b.bottom)) * 0.35 * select(0.0, 1.0, b.kind == 2) * (1.0 - smoothstep(0.8, 0.96, n.y)));
  return col;
}`,Ku=`fn canyonGround(p: vec3f, n: vec3f, info: vec4f, dist: f32) -> GroundSample {
  var g: GroundSample;
  let near = 1.0 - smoothstep(30.0, 400.0, dist);
  let steep = 1.0 - smoothstep(0.5, 0.82, n.y);
  let sheer = 1.0 - smoothstep(0.18, 0.42, n.y);
  let flat = smoothstep(0.62, 0.9, n.y);
  let zone = round(info.a * 255.0 / 17.0);
  let ax = abs(n.x) / max(abs(n.x) + abs(n.z), 1e-4);
  let uvX = vec2f(p.z, -p.y);
  let uvZ = vec2f(p.x, -p.y);
  let strata = mix(textureSample(groundTex, samp_repeat, uvZ / 26.0, GROUND_STRATA).rgb, textureSample(groundTex, samp_repeat, uvX / 26.0, GROUND_STRATA).rgb, ax);
  let flutes = mix(textureSample(groundTex, samp_repeat, uvZ / 18.0, GROUND_FLUTES).rgb, textureSample(groundTex, samp_repeat, uvX / 18.0, GROUND_FLUTES).rgb, ax);
  let floorA = textureSample(groundTex, samp_repeat, p.xz / 7.0, GROUND_FLOOR).rgb;
  var floorB = floorA;
  if (!LAND_LITE) { floorB = textureSample(groundTex, samp_repeat, mat2x2f(0.8, 0.6, -0.6, 0.8) * p.xz / 31.0, GROUND_FLOOR).rgb; }
  let sandA = textureSample(groundTex, samp_repeat, p.xz / 6.0, GROUND_SAND).rgb;
  var sandB = sandA;
  if (!LAND_LITE) { sandB = textureSample(groundTex, samp_repeat, mat2x2f(0.8, -0.6, 0.6, 0.8) * p.xz / 27.0, GROUND_SAND).rgb; }
  let lum = vec3f(0.299, 0.587, 0.114);
  let strataD = dot(strata, lum) / 0.42;
  let flutesD = dot(flutes, lum) / 0.36;
  let floorRaw = mix(floorA, sqrt(floorA * floorB), smoothstep(20.0, 120.0, dist));
  let floorTex = mix(floorRaw, mix(GR_TERRACOTTA, GR_PEACH, 0.4) * dot(floorRaw, lum) / 0.36, 0.45);
  let desert = select(0.0, 1.0, zone == 0.0) * smoothstep(CN_PLAIN_Y + 15.0, CN_PLAIN_Y + 6.0, p.y);
  let sandRaw = mix(sandA, sqrt(sandA * sandB), smoothstep(15.0, 90.0, dist));
  let sandTex = mix(mix(GR_PEACH, GR_TERRACOTTA, 0.3), GR_DESERT, desert) * (0.58 + 0.36 * dot(sandRaw, lum) / 0.62);
  let wall = 1.0 - smoothstep(0.72, 0.93, n.y);
  var rock = grRock(p, n);
  let faceD = mix(strataD, flutesD, sheer);
  let flatD = dot(floorTex, lum) / 0.42;
  rock *= mix(1.0, mix(flatD, faceD, wall), mix(0.75, 0.4, 1.0 - near));
  rock = mix(rock, rock * mix(vec3f(1.0), strata / max(dot(strata, lum), 0.05) * 0.5, 0.25), steep);
  let b = grBed(p.y - CN_PLAIN_Y);
  let underLedge = 1.0 - smoothstep(0.0, 14.0, b.top - (p.y - CN_PLAIN_Y));
  let sq = vec3f(p.x * 0.35, p.y * 0.018, p.z * 0.35) + vec3f(0.0, f32(b.i) * 0.37, 0.0);
  var streakN = 0.0;
  if (LAND_LITE) { streakN = grNoise(sq) * 0.94; } else { streakN = grFbm(sq); }
  let streak = smoothstep(0.55, 0.82, streakN);
  rock = mix(rock, GR_VARNISH, streak * steep * (0.25 + 0.55 * underLedge) * 0.75);
  var mottle = 0.0;
  if (LAND_LITE) { mottle = grNoise(p * 0.035) * 0.94; } else { mottle = grFbm(p * 0.035); }
  rock *= mix(0.86, 1.08, mottle);
  let slick = mix(rock, GR_PEACH, 0.38) * (0.7 + 0.6 * dot(floorTex, lum) / 0.45);
  let onFloor = max(smoothstep(6.0, 1.0, abs(p.y - CN_FLOOR_Y)), smoothstep(CN_PLAIN_Y + 6.0, CN_PLAIN_Y + 1.0, p.y));
  let earth = mix(floorTex, GR_DESERT * (0.62 + 0.5 * dot(floorTex, lum)), desert * 0.6);
  var ground = mix(slick, earth * 1.05, onFloor * 0.8);
  ground = mix(ground, mix(GR_SCREE, rock, 0.35) * (0.8 + 0.4 * dot(floorTex, lum)), info.b * 0.8);
  let far = smoothstep(250.0, 2500.0, dist);
  var wander = 0.0;
  if (LAND_LITE) { wander = (grNoise(p * 0.0061) * 0.94 - 0.47) * mix(0.35, 0.5, far); }
  else { wander = (grFbm(p * 0.045) - 0.47) * 0.35 + (grFbm(p * 0.0061) - 0.47) * 0.5 * far; }
  let sandAmount = clamp(info.r * mix(0.55, 1.0, flat) + (1.0 - steep) * 0.08 + wander, 0.0, 1.0);
  ground = mix(ground, sandTex, smoothstep(0.3 - 0.25 * far, 0.8 + 0.2 * far, sandAmount));
  var albedo = mix(rock, ground, flat * (1.0 - info.b * 0.3) + (1.0 - flat) * (1.0 - steep) * 0.5);
  let damp = info.g * (1.0 - steep * 0.8);
  albedo = mix(albedo, albedo * GR_DAMP / 0.42, damp * 0.55);
  if (zone == 6.0) { albedo *= 0.55; }
  let plat = select(0.0, 1.0, zone == 5.0 || zone == 9.0);
  albedo = mix(albedo, mix(rock, GR_TERRACOTTA, 0.45) * 1.06, 0.55 * flat * plat);
  let crease = select(0.0, 1.0, zone == 9.0) * mix(smoothstep(3.2, 4.4, CN_TOP - p.y), 1.0, smoothstep(300.0, 900.0, dist));
  albedo = mix(albedo, GR_CREASE * mix(1.0, 0.6, smoothstep(3.5, 6.0, CN_TOP - p.y)), 0.85 * crease);
  if (zone == 4.0) { albedo = mix(albedo, vec3f(0.36, 0.24, 0.16), 0.7 * flat); }
  g.albedo = clamp(grLinear(albedo), vec3f(0.0), vec3f(0.85));
  g.rough = mix(mix(0.86, 0.95, sandAmount), 0.55, damp * 0.6);
  g.wet = damp * 0.5 + select(0.0, 0.8, zone == 6.0);
  let relief = (mix(strataD, flutesD, sheer) * steep + dot(floorTex, lum) * 2.0 * (1.0 - steep)) * near;
  let dpx = dpdx(p);
  let dpy = dpdy(p);
  let r1 = cross(dpy, n);
  let r2 = cross(n, dpx);
  let det = dot(dpx, r1);
  let grad = sign(det) * (dpdx(relief) * r1 + dpdy(relief) * r2) * 0.06;
  g.nrm = select(n, normalize(abs(det) * n - grad), abs(det) > 1e-9);
  return g;
}`,Zu=`fn canyonInfoAt(xz: vec2f) -> vec4f {
  let L4 = world.terrainLevels[4];
  var v = textureSampleLevel(groundInfo, samp_linear, (xz - L4.zw + L4.x) / (2.0 * L4.x), 4, 0.0);
  for (var i = 3; i >= 0; i--) {
    let T4 = world.terrainLevels[i];
    let L = vec4f(T4.zw, T4.x, 0.0);
    let d = abs(xz - L.xy);
    let e = max(d.x, d.y) / L.z;
    if (e < 1.0) {
      let w = textureSampleLevel(groundInfo, samp_linear, (xz - L.xy + L.z) / (2.0 * L.z), i, 0.0);
      v = mix(w, v, smoothstep(0.85, 0.98, e));
    }
  }
  let dim = vec2f(textureDimensions(groundInfo));
  for (var i = 0; i < 5; i++) {
    let Li = world.terrainLevels[i];
    let uv = (xz - Li.zw + Li.x) / (2.0 * Li.x);
    if (all(uv >= vec2f(0.0)) && all(uv < vec2f(1.0))) {
      v.a = textureLoad(groundInfo, vec2i(uv * dim), i, 0).a;
      break;
    }
  }
  return v;
}`,Yu=`fn patchHeight(xz: vec2f, spacing: f32) -> f32 {
  if (spacing < 0.75 || distance(xz, CN_PLAT_C) > LAND_HAVEN_R) { return terrainHeightAt(xz, spacing); }
  var h = terrainHeight(xz);
  for (var k = 1; k <= 2; k++) {
    let d = spacing * 0.5 * f32(k);
    h = min(h, min(min(terrainHeight(xz + vec2f(d, 0.0)), terrainHeight(xz - vec2f(d, 0.0))), min(terrainHeight(xz + vec2f(0.0, d)), terrainHeight(xz - vec2f(0.0, d)))));
  }
  return h;
}`,Xu=`fn finestTexel(xz: vec2f) -> f32 {
  for (var k = 0; k < TERRAIN_LEVELS; k++) {
    if (levelE(k, xz) < 0.85) { return world.terrainLevels[k].y; }
  }
  return world.terrainLevels[TERRAIN_LEVELS - 1].y;
}`,Qu=`@fragment fn fs(i: VOut) -> @location(0) vec4f {
  let skip = u32(T.debug.x);
  let p = i.world;
  let toCam = frame.camPos - i.curved;
  let dist = length(toCam);
  let v = toCam / dist;
  let eps = clamp(max(max(dist * 0.002, i.spacing * 0.5), finestTexel(p.xz)), 0.25, 32.0);
  var ng = vec3f(0.0, 1.0, 0.0);
  if ((skip & LAND_SKIP_NORMAL) == 0u) { ng = terrainNormalAt(p.xz, eps, i.spacing); }
  var g: GroundSample;
  if ((skip & LAND_SKIP_PAINT) == 0u) {
    var wn = vec2f(0.0);
    if (LAND_LITE) { wn = vec2f(grNoise(vec3f(p.xz * 0.021, 0.0)), grNoise(vec3f(p.xz * 0.021, 7.3))) * 0.94; }
    else { wn = vec2f(grFbm(vec3f(p.xz * 0.021, 0.0)), grFbm(vec3f(p.xz * 0.021, 7.3))); }
    let warp = (wn - 0.47) * clamp(dist * 0.009, 0.8, 90.0);
    g = canyonGround(p, ng, canyonInfoAt(p.xz + warp), dist);
  } else { g.albedo = vec3f(0.42, 0.2, 0.12); g.nrm = ng; g.rough = 0.9; g.wet = 0.0; }
  let n = g.nrm;
  let l = world.sunDir;
  let ndl = saturate(dot(n, l));
  var vis = 0.0;
  if (dot(ng, l) > 0.0) { vis = select(sunShadow(p, ng), 1.0, (skip & LAND_SKIP_SHADOW) != 0u); }
  let sunE = sunLight(p);
  let lit = ndl * vis;
  let day = saturate(world.sunTrue.y * 5.0 + 0.25);
  let shade = (1.0 - smoothstep(0.0, 0.35, lit)) * day;
  var skyE = vec3f(0.3, 0.33, 0.4);
  if ((skip & LAND_SKIP_SKY) == 0u) { skyE = skyAmbient(n); }
  let sky = mix(skyE, dot(skyE, LAND_LUMA) * LAND_VIOLET, shade * LAND_LEAN);
  let bounce = sunE * max(l.y, 0.0) * vec3f(0.5, 0.25, 0.15) * (0.5 - 0.5 * n.y) / PI;
  let shaded = mix(g.albedo, dot(g.albedo, LAND_LUMA) * LAND_GLAZE, 0.4 * shade * LAND_LEAN);
  var lamps = vec3f(0.0);
  if ((skip & LAND_SKIP_SKY) == 0u) { lamps = outdoorLamps(p, n); }
  var c = g.albedo * (sunE * lit + lamps) / PI + shaded * (sky + bounce);
  if (!LAND_LITE) { c += sunE * vis * ggx(n, v, l, g.rough, vec3f(0.03)) * 0.4; }
  c = wetLook(c, p, n, v, vis, dist, 0.0);
  if ((skip & LAND_SKIP_AIR) != 0u) { return vec4f(c, 1.0); }
  return vec4f(applyAerial(c, i.curved), 1.0);
}`,Ju=ce({id:"worlds/eric-ember-havens/havens/land/land.wgsl",label:"land",code:ls+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(2) var samp_linear: sampler;
@group(0) @binding(3) var samp_repeat: sampler;
@group(0) @binding(5) var samp_shadow: sampler_comparison;
`+Hu+`
@group(0) @binding(1) var<uniform> world: World;
@group(3) @binding(0) var transmittanceLut: texture_2d<f32>;
@group(3) @binding(2) var skyViewLut: texture_2d<f32>;
@group(3) @binding(3) var aerialLut: texture_3d<f32>;
@group(3) @binding(4) var shadowMap: texture_depth_2d_array;
@group(3) @binding(5) var<storage, read> skyIrradiance: array<vec4f, 4>;
@group(3) @binding(6) var heights: texture_2d_array<f32>;
@group(3) @binding(7) var terrainShadow: texture_2d_array<f32>;
@group(3) @binding(10) var auroraDome: texture_2d<f32>;
const PI = 3.14159265359;
const TERRAIN_LEVELS = 5;
const R_BOTTOM = 6360.0;
const R_TOP = 6460.0;
const AP_MAX_KM = 128.0;
fn altitudeKm(p: vec3f) -> f32 { return world.site.x + p.y * 0.001; }
`+Xe+`
`+tt+`
`+Jt+`
const MOON_TINT = vec3f(0.46, 0.66, 1.55);
fn keyTint() -> vec3f { return mix(vec3f(1.0), MOON_TINT, world.moon.z); }
`+en+`
`+bt+`
`+Ot+`
`+Rt+`
`+Ut+`
`+uo+`
fn applyAerial(c: vec3f, p: vec3f) -> vec3f {
  let ap = aerial(p);
  return c * ap.a + ap.rgb;
}
`+tn+`
`+zn+`
`+Mn+`
`+is+`
`+nn+`
`+Sn+`
`+An+`
`+Ln+`
fn levelUv(i: i32, xz: vec2f) -> vec2f {
  let L = world.terrainLevels[i];
  return (xz - L.zw + L.x) / (2.0 * L.x);
}
`+wt+`
`+$s+`
`+Ha+`
`+Ti+`
`+Ci+`
`+sn+`
`+an+`
`+rn+`
`+kn+`
`+lo+`
`+os+`
`+Ka+`
`+Tn+`
struct CloudSky {
  e1: vec4f,
  e2: vec4f,
  map: vec4f,
  dome: vec4f,
}
@group(3) @binding(8) var cloudShadowTex: texture_2d<f32>;
@group(3) @binding(9) var<uniform> cloudSky: CloudSky;
`+on+`
`+ln+`
`+Ft+`
struct WeatherU {
  wet: vec4f,
  _p1: vec4f,
  flashC: vec4f,
  flashL: vec4f,
  fall: vec4f,
}
@group(3) @binding(11) var<uniform> weatherU: WeatherU;
`+Dt+`
`+cn+`
`+go+`
`+vo+`
struct TerrainU {
  grid: vec4f,
  debug: vec4f,
}
@group(2) @binding(0) var<uniform> T: TerrainU;
@group(2) @binding(1) var<storage, read> nodes: array<vec4f>;
`+xi+`
`+yi+`
const CN_PLAIN_Y: f32 = -73.5;
const CN_FLOOR_Y: f32 = 0.0;
const CN_TOP: f32 = 31.1000004;
const CN_PLAT_R: f32 = 300.0;
const CN_PLAT_C = vec2f(0.0, 0.0);
const CN_T_STRATA_Y: u32 = 1580u;
const CN_T_STRATA_K: u32 = 1660u;
@group(2) @binding(30) var<storage, read> canyonTables: array<f32>;
const CN_STRATA_N: i32 = 80;
fn cnStrataY(i: u32) -> f32 { return canyonTables[CN_T_STRATA_Y + i]; }
fn cnStrataK(i: u32) -> u32 { return u32(canyonTables[CN_T_STRATA_K + i]); }
@group(2) @binding(20) var groundTex: texture_2d_array<f32>;
@group(2) @binding(21) var groundInfo: texture_2d_array<f32>;
const GROUND_STRATA = 0;
const GROUND_FLUTES = 1;
const GROUND_SAND = 2;
const GROUND_FLOOR = 3;
struct GroundSample { albedo: vec3f, rough: f32, nrm: vec3f, wet: f32 }
override LAND_LITE: bool = false;
`+qu+`
`+Bu+`
`+$u+`
fn grLinear(c: vec3f) -> vec3f { return pow(c, vec3f(2.2)); }
const GR_TERRACOTTA = vec3f(0.784, 0.392, 0.243);
const GR_SIENNA = vec3f(0.659, 0.290, 0.173);
const GR_ROSE = vec3f(0.851, 0.541, 0.384);
const GR_PEACH = vec3f(0.910, 0.690, 0.541);
const GR_CREAM = vec3f(0.941, 0.827, 0.643);
const GR_SCREE = vec3f(0.560, 0.270, 0.180);
const GR_VARNISH = vec3f(0.300, 0.180, 0.170);
const GR_DAMP = vec3f(0.45, 0.42, 0.30);
const GR_DESERT = vec3f(0.890, 0.647, 0.353);
const GR_CREASE = vec3f(0.353, 0.149, 0.200);
struct GrBed { i: i32, kind: i32, t: f32, top: f32, bottom: f32 }
`+Vu+`
`+Gu+`
`+ju+`
`+Ku+`
`+Zu+`
const LAND_LUMA = vec3f(0.2126, 0.7152, 0.0722);
const LAND_VIOLET = vec3f(1.04, 0.9, 1.58);
const LAND_GLAZE = vec3f(0.96, 0.96, 1.42);
const LAND_LEAN = 0.75;
const LAND_HAVEN_R = CN_PLAT_R + 12.0;
`+Yu+`
`+Xu+`
const LAND_SKIP_PAINT = 1u;
const LAND_SKIP_NORMAL = 2u;
const LAND_SKIP_SHADOW = 4u;
const LAND_SKIP_SKY = 8u;
const LAND_SKIP_AIR = 16u;
`+Qu+`
override WEFT_INST_BIAS: f32 = 0.0;
`+Et+`
`+Bs,files:["worlds/eric-ember-havens/havens/land/land.wgsl","worlds/eric-ember-havens/havens/world/terrainpatch.wgsl","worlds/eric-ember-havens/havens/world/world.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-ember-havens/havens/world/cloudsky.wgsl","worlds/eric-ember-havens/havens/weather/weather.wgsl","worlds/eric-ember-havens/havens/land/ground.wgsl","worlds/eric-ember-havens/havens/land/tables.wgsl"],runs:[1,3,4,11,3,29,15,3,34,16,2,9,36,2,31,37,2,33,38,2,36,40,2,39,41,2,41,48,2,49,49,2,51,50,2,54,53,2,60,54,2,72,63,2,83,65,2,87,73,2,97,78,2,105,80,2,109,84,2,115,88,2,124,98,2,137,108,2,149,115,2,157,120,2,165,134,2,180,141,2,234,145,2,241,167,2,265,177,2,277,180,2,283,185,2,290,190,2,299,197,2,307,201,2,312,204,2,317,205,2,320,216,2,358,224,2,367,232,2,378,236,2,384,241,2,390,245,2,398,259,2,422,261,2,425,277,2,443,282,2,452,285,2,456,301,2,500,327,2,528,337,2,546,350,2,565,363,4,9,371,4,19,376,4,25,380,4,32,386,4,39,390,4,44,392,4,47,395,5,10,403,5,19,408,5,25,413,5,41,423,5,52,437,5,67,440,5,72,446,5,79,447,5,81,454,5,89,455,5,92,458,5,96,462,1,12,468,1,19,475,1,27,478,1,31,490,1,44,493,1,48,504,1,60,516,7,4,518,7,29,520,7,58,521,7,96,523,7,101,524,7,131,525,7,133,527,6,25,529,6,28,533,6,33,534,6,38,535,6,40,549,6,56,557,6,65,559,6,70,565,6,77,583,6,97,591,6,107,592,6,109,595,6,114,602,6,122,604,6,126,607,6,130,610,6,135,617,6,144,628,6,156,631,6,160,633,6,164,636,6,171,639,6,175,642,6,179,649,6,187,652,6,194,657,6,201,664,6,209,667,6,216,671,6,222,675,6,227,685,6,240,686,6,243,698,6,257,709,0,12,710,0,15,713,0,19,714,0,25,723,0,36,729,0,44,734,0,50,740,0,59,743,0,64,752,0,74,768,0,91,773,0,97],reflect:{structs:{Frame:ve,World:Pe,CloudSky:Ie,WeatherU:Ee,TerrainU:mi,VOut:gi,CnRidge:gl,CnPool:{name:"CnPool",size:32,align:16,fields:[{name:"p",offset:0,size:16,type:"vec4f"},{name:"q",offset:16,size:16,type:"vec4f"}]},CnWedge:vl,GroundSample:Du,GrBed:Wu},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},world:{name:"world",group:0,binding:1,kind:"uniform",type:"World",struct:"World"},cloudSky:{name:"cloudSky",group:3,binding:9,kind:"uniform",type:"CloudSky",struct:"CloudSky"},weatherU:{name:"weatherU",group:3,binding:11,kind:"uniform",type:"WeatherU",struct:"WeatherU"},T:{name:"T",group:2,binding:0,kind:"uniform",type:"TerrainU",struct:"TerrainU"},skyIrradiance:{name:"skyIrradiance",group:3,binding:5,kind:"storage",type:"array<vec4f,4>",elem:"vec4f",access:"read"},nodes:{name:"nodes",group:2,binding:1,kind:"storage",type:"array<vec4f,0>",elem:"vec4f",access:"read"},canyonTables:{name:"canyonTables",group:2,binding:30,kind:"storage",type:"array<f32,0>",elem:"f32",access:"read"},transmittanceLut:{name:"transmittanceLut",group:3,binding:0,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},multiScatLut:{name:"multiScatLut",group:3,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},skyViewLut:{name:"skyViewLut",group:3,binding:2,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},aerialLut:{name:"aerialLut",group:3,binding:3,kind:"texture",type:"texture_3d<f32>",texture:{dim:"3d",sample:"float",multisampled:!1}},shadowMap:{name:"shadowMap",group:3,binding:4,kind:"texture",type:"texture_depth_2d_array",texture:{dim:"2d-array",sample:"depth",multisampled:!1}},heights:{name:"heights",group:3,binding:6,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},terrainShadow:{name:"terrainShadow",group:3,binding:7,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},auroraDome:{name:"auroraDome",group:3,binding:10,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},cloudShadowTex:{name:"cloudShadowTex",group:3,binding:8,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},groundTex:{name:"groundTex",group:2,binding:20,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},groundInfo:{name:"groundInfo",group:2,binding:21,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs",stage:"vertex",resources:["nodes","T","world","heights","samp_linear","frame"],overrides:["WEFT_INST_BIAS"]},{name:"fs",stage:"fragment",resources:["T","frame","world","heights","samp_linear","groundInfo","groundTex","samp_repeat","canyonTables","shadowMap","samp_shadow","terrainShadow","transmittanceLut","cloudSky","weatherU","cloudShadowTex","skyIrradiance","auroraDome","skyViewLut","aerialLut"],overrides:["LAND_LITE"],targets:1,targetLocations:[0]}],overrides:{LAND_LITE:{type:"bool"},WEFT_INST_BIAS:{type:"f32"}}}}),e2={name:"CanyonSample",size:24,align:4,fields:[{name:"h",offset:0,size:4,type:"f32"},{name:"kind",offset:4,size:4,type:"i32"},{name:"along",offset:8,size:4,type:"f32"},{name:"zone",offset:12,size:4,type:"i32"},{name:"river",offset:16,size:4,type:"f32"},{name:"u",offset:20,size:4,type:"f32"}]},t2={name:"CanyonFill",size:24,align:8,fields:[{name:"centre",offset:0,size:8,type:"vec2f"},{name:"half",offset:8,size:4,type:"f32"},{name:"texel",offset:12,size:4,type:"f32"},{name:"px",offset:16,size:4,type:"u32"},{name:"infoStep",offset:20,size:4,type:"u32"}]},n2=`fn cnRidge(i: u32) -> CnRidge {
  let k = CN_T_RIDGES + i * 13u;
  return CnRidge(vec4f(canyonTables[k], canyonTables[k + 1u], canyonTables[k + 2u], canyonTables[k + 3u]), vec4f(canyonTables[k + 4u], canyonTables[k + 4u + 1u], canyonTables[k + 4u + 2u], canyonTables[k + 4u + 3u]), vec4f(canyonTables[k + 8u], canyonTables[k + 8u + 1u], canyonTables[k + 8u + 2u], canyonTables[k + 8u + 3u]), canyonTables[k + 12u]);
}`,s2="fn cnPool(i: u32) -> CnPool { let k = CN_T_POOLS + i * 8u; return CnPool(vec4f(canyonTables[k], canyonTables[k + 1u], canyonTables[k + 2u], canyonTables[k + 3u]), vec4f(canyonTables[k + 4u], canyonTables[k + 4u + 1u], canyonTables[k + 4u + 2u], canyonTables[k + 4u + 3u])); }",a2="fn cnLanding(i: u32) -> vec3f { let k = CN_T_LANDINGS + i * 3u; return vec3f(canyonTables[k], canyonTables[k + 1u], canyonTables[k + 2u]); }",r2=`fn cnWedge(i: u32) -> CnWedge {
  let k = CN_T_WEDGES + i * 10u;
  return CnWedge(vec2f(canyonTables[k], canyonTables[k + 1u]), vec2f(canyonTables[k + 2u], canyonTables[k + 2u + 1u]), canyonTables[k + 4u], canyonTables[k + 4u + 1u], canyonTables[k + 4u + 2u], canyonTables[k + 4u + 3u], canyonTables[k + 4u + 4u], canyonTables[k + 4u + 5u]);
}`,o2=`fn cnHashU(ix: i32, iz: i32, s: u32) -> u32 {
  var h = (u32(ix) * 0x27d4eb2fu) ^ (u32(iz) * 0x165667b1u) ^ (s * 0x9e3779b1u);
  h = (h ^ (h >> 15u)) * 0x85ebca6bu;
  h = (h ^ (h >> 13u)) * 0xc2b2ae35u;
  return h ^ (h >> 16u);
}`,i2=`fn cnGrad(h: u32, dx: f32, dz: f32) -> f32 {
  return (f32(h & 0xffffu) / 32768.0 - 1.0) * dx + (f32(h >> 16u) / 32768.0 - 1.0) * dz;
}`,l2=`fn cnNoise(x: f32, z: f32, wave: f32, s: u32) -> f32 {
  let x0 = floor(x / wave);
  let z0 = floor(z / wave);
  let ix = i32(x0);
  let iz = i32(z0);
  let fx = (x - x0 * wave) / wave;
  let fz = (z - z0 * wave) / wave;
  let u = fx * fx * fx * (fx * (fx * 6.0 - 15.0) + 10.0);
  let v = fz * fz * fz * (fz * (fz * 6.0 - 15.0) + 10.0);
  let n00 = cnGrad(cnHashU(ix, iz, s), fx, fz);
  let n10 = cnGrad(cnHashU(ix + 1, iz, s), fx - 1.0, fz);
  let n01 = cnGrad(cnHashU(ix, iz + 1, s), fx, fz - 1.0);
  let n11 = cnGrad(cnHashU(ix + 1, iz + 1, s), fx - 1.0, fz - 1.0);
  return n00 + u * (n10 - n00) + v * (n01 - n00) + u * v * (n00 - n10 - n01 + n11);
}`,c2=`fn cnSmooth(a: f32, b: f32, x: f32) -> f32 {
  let t = clamp((x - a) / (b - a), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}`,f2=`fn cnFbm(x: f32, z: f32, wave: f32, oct: i32, s: u32, minWave: f32) -> f32 {
  var a = 0.5;
  var sum = 0.0;
  var w = wave;
  for (var i = 0; i < oct; i++) {
    let o = f32(i);
    sum += a * cnNoise(x + o * 0.37 * w, z - o * 0.61 * w, w, s + u32(i)) * cnSmooth(minWave, 2.0 * minWave, w);
    a *= 0.5;
    w *= 0.5;
  }
  return sum;
}`,d2=`fn cnSmin(a: f32, b: f32, k: f32) -> f32 {
  let h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}`,u2=`fn cnTerrace(H: f32) -> f32 {
  if (H <= 0.0) { cnTerraceKind = -1; return H; }
  let top = cnStrataF(u32(CN_STRATA_N - 1));
  if (H >= top) { cnTerraceKind = -1; return cnStrataY(u32(CN_STRATA_N - 1)) + (H - top); }
  var lo = 0;
  var hi = CN_STRATA_N - 2;
  loop {
    if (lo >= hi) { break; }
    let m = (lo + hi + 1) / 2;
    if (cnStrataF(u32(m)) <= H) { lo = m; } else { hi = m - 1; }
  }
  let t = (H - cnStrataF(u32(lo))) / (cnStrataF(u32(lo + 1)) - cnStrataF(u32(lo)));
  cnTerraceKind = i32(cnStrataK(u32(lo)));
  cnTerraceAlong = t;
  return cnStrataY(u32(lo)) + (cnStrataY(u32(lo + 1)) - cnStrataY(u32(lo))) * t;
}`,h2=`fn cnUnterrace(Y: f32) -> f32 {
  if (Y <= 0.0) { return Y; }
  let top = cnStrataY(u32(CN_STRATA_N - 1));
  if (Y >= top) { return cnStrataF(u32(CN_STRATA_N - 1)) + (Y - top); }
  var lo = 0;
  var hi = CN_STRATA_N - 2;
  loop {
    if (lo >= hi) { break; }
    let m = (lo + hi + 1) / 2;
    if (cnStrataY(u32(m)) <= Y) { lo = m; } else { hi = m - 1; }
  }
  let t = (Y - cnStrataY(u32(lo))) / (cnStrataY(u32(lo + 1)) - cnStrataY(u32(lo)));
  return cnStrataF(u32(lo)) + (cnStrataF(u32(lo + 1)) - cnStrataF(u32(lo))) * t;
}`,p2=`fn cnSdStar(x: f32, z: f32) -> f32 {
  var px = x - CN_STAR_C.x;
  var pz = z - CN_STAR_C.y;
  let rx = CN_STAR_ROT.x * px - CN_STAR_ROT.y * pz;
  pz = CN_STAR_ROT.y * px + CN_STAR_ROT.x * pz;
  px = abs(rx);
  pz = abs(pz);
  if (pz > px) {
    let t = px;
    px = pz;
    pz = t;
  }
  let d = -px * CN_STAR_M.y + pz * CN_STAR_M.x;
  if (d > 0.0) {
    px += 2.0 * d * CN_STAR_M.y;
    pz -= 2.0 * d * CN_STAR_M.x;
  }
  let dA = (px - CN_STAR_TIP) * CN_STAR_EA.x + pz * CN_STAR_EA.y;
  let dB = (px - CN_STAR_TIP) * CN_STAR_EA.x - pz * CN_STAR_EA.y;
  let dC = (px - CN_STAR_N.x) * CN_STAR_EC.x + (pz - CN_STAR_N.y) * CN_STAR_EC.y;
  return cnSmin(cnSmax(dA, dB, CN_STAR_TIPR), dC, CN_STAR_NOTCHR);
}`,m2=`fn cnEllipse(px: f32, pz: f32, rx: f32, rz: f32) -> f32 {
  let ax = px / rx;
  let az = pz / rz;
  let bx = px / (rx * rx);
  let bz = pz / (rz * rz);
  let k0 = sqrt(ax * ax + az * az);
  let k1 = sqrt(bx * bx + bz * bz);
  if (k1 < 1e-9) { return -min(rx, rz); }
  return (k0 * (k0 - 1.0)) / k1;
}`,g2=`fn cnChannelZ(x: f32) -> f32 {
  let last = CN_CHAN_N - 1;
  if (x <= cnChanT(u32(0))) {
    cnCurveD = 0.0;
    return cnChanV(u32(0));
  }
  if (x >= cnChanT(u32(last))) {
    cnCurveD = 0.0;
    return cnChanV(u32(last));
  }
  var i = 0;
  loop {
    if (i >= last - 1 || x < cnChanT(u32(i + 1))) { break; }
    i++;
  }
  let h = cnChanT(u32(i + 1)) - cnChanT(u32(i));
  let s = (x - cnChanT(u32(i))) / h;
  let s2 = s * s;
  let s3 = s2 * s;
  let v0 = cnChanV(u32(i));
  let v1 = cnChanV(u32(i + 1));
  let m0 = cnChanM(u32(i));
  let m1 = cnChanM(u32(i + 1));
  cnCurveD = ((6.0 * s2 - 6.0 * s) * (v0 - v1)) / h + (3.0 * s2 - 4.0 * s + 1.0) * m0 + (3.0 * s2 - 2.0 * s) * m1;
  return (2.0 * s3 - 3.0 * s2 + 1.0) * v0 + (s3 - 2.0 * s2 + s) * h * m0 + (-2.0 * s3 + 3.0 * s2) * v1 + (s3 - s2) * h * m1;
}`,v2=`fn cnSectorOf(x: f32, z: f32) -> u32 {
  let dx = x - CN_STAR_C.x;
  let dz = z - CN_STAR_C.y;
  var k = 0u;
  var best = -1e30;
  for (var i = 0u; i < 8u; i++) {
    let d = cnTip(u32(i)).x * dx + cnTip(u32(i)).y * dz;
    if (d > best) {
      best = d;
      k = i;
    }
  }
  let r2 = dx * dx + dz * dz;
  return k * 3u + select(select(2u, 1u, r2 < CN_BANDS.y * CN_BANDS.y), 0u, r2 < CN_BANDS.x * CN_BANDS.x);
}`,x2="fn cnRidgeReach(hw: f32, wander: f32) -> f32 { return min(1.15 * hw * (1.0 + wander), CN_KEEP_A + CN_KEEP_B * hw - 0.5); }",y2=`fn cnRidgesAt(x: f32, z: f32, minWave: f32) -> f32 {
  let k = cnSectorOf(x, z);
  var nw = 0.0;
  var nc = 0.0;
  var rough = 0.0;
  var noised = false;
  var H = 0.0;
  for (var j = cnRidgeOff(u32(k)); j < cnRidgeOff(u32(k + 1u)); j++) {
    let g = cnRidge(u32(cnRidgeIdx(u32(j))));
    let ex = g.a.z - g.a.x;
    let ez = g.a.w - g.a.y;
    let u = clamp(((x - g.a.x) * ex + (z - g.a.y) * ez) / (g.b.x * g.b.x), 0.0, 1.0);
    let qx = g.a.x + ex * u - x;
    let qz = g.a.y + ez * u - z;
    let d = sqrt(qx * qx + qz * qz);
    if (d >= cnRidgeReach(max(g.c.x, g.c.y), 0.25)) { continue; }
    if (!noised) {
      noised = true;
      let kr = cnSmooth(minWave, 2.0 * minWave, 30.0);
      nw = 0.17 * clamp(cnNoise(x, z, 90.0, CN_S_RIDGE) / 0.45, -1.0, 1.0) + 0.08 * kr * clamp(cnNoise(x, z, 30.0, CN_S_RIDGE + 3u) / 0.45, -1.0, 1.0);
      nc = 0.17 * clamp(cnNoise(x, z, 60.0, CN_S_RIDGE + 1u) / 0.45, -1.0, 1.0) + 0.08 * kr * clamp(cnNoise(x, z, 24.0, CN_S_RIDGE + 4u) / 0.45, -1.0, 1.0);
      rough = cnFbm(x, z, 26.0, 2, CN_S_RIDGE + 2u, minWave);
    }
    let s = g.b.y + u * g.b.x;
    let t = s / g.b.z;
    let reach = cnRidgeReach(g.c.x + (g.c.y - g.c.x) * t, nw);
    if (d >= reach) { continue; }
    let xr = d / reach;
    let skirt = cnSmooth(1.0, 0.62, xr);
    let spine = cnSmooth(0.0, 1.0, clamp(1.0 - xr / 0.56, 0.0, 1.0));
    let crest = (g.c.z + (g.c.w - g.c.z) * t) * (1.0 + nc);
    let B = cnUnterrace(CN_FLOOR_Y - CN_PLAIN_Y + crest) - CN_F_FLOOR;
    let Bs = min(B, CN_RIDGE_SKIRT);
    let p = clamp(skirt + 2.0 * rough * skirt * (1.0 - skirt), 0.0, 1.0) * Bs + clamp(spine + 1.5 * rough * spine * (1.0 - spine), 0.0, 1.0) * (B - Bs);
    var cut = 1.0;
    if (g.h > 0.0) { cut = cnSmooth(g.h, g.h + 6.0, abs(s - g.b.w)); }
    H = max(H, p * cut);
  }
  return H;
}`,w2=`fn cnPoolsAt(x: f32, z: f32) -> f32 {
  let k = cnSectorOf(x, z);
  var low = 0.0;
  for (var j = cnPoolOff(u32(k)); j < cnPoolOff(u32(k + 1u)); j++) {
    let q = cnPool(u32(cnPoolIdx(u32(j))));
    let dx = x - q.p.x;
    let dz = z - q.p.y;
    if (abs(dx) > q.q.z || abs(dz) > q.q.z) { continue; }
    let d = cnEllipse(q.q.x * dx + q.q.y * dz, -q.q.y * dx + q.q.x * dz, q.p.z, q.p.w);
    if (d < 0.0) { low = min(low, -CN_POOL_BED * cnSmooth(0.0, CN_BANK, -d)); }
  }
  return low;
}`,b2=`fn cnCanalAt(x: f32, z: f32) -> f32 {
  let u = x - CN_CHUTE_X;
  let v = abs(z - CN_CANAL_Z);
  if (u < CN_CANAL_X0 - 1.0 || u > CN_CHUTE_ENDS.x || v > CN_CANAL_HALF) { return 0.0; }
  return CN_CANAL_BED * cnSmooth(0.0, CN_BANK, min(CN_CANAL_HALF - v, u - CN_CANAL_X0));
}`,_2=`fn cnChuteBed(u: f32) -> f32 {
  let e = CN_CHUTE_ENDS;
  let L = CN_CHUTE_LEVELS;
  let b = CN_CHUTE_BASIN;
  let sl = CN_CHUTE_SILL;
  var y = CN_CANAL_BED;
  y = mix(y, L.y - b, cnSmooth(e.x, e.x + 0.5, u));
  y = mix(y, L.z - b, cnSmooth(e.y, e.y + 0.5, u));
  y = mix(y, CN_CHUTE_POOL, cnSmooth(e.z, e.z + 0.5, u));
  y += b * (cnSmooth(e.y - sl, e.y, u) * (1.0 - cnSmooth(e.y, e.y + 0.5, u)) + cnSmooth(e.z - sl, e.z, u) * (1.0 - cnSmooth(e.z, e.z + 0.5, u)));
  return mix(y, CN_CHANNEL_BED, cnSmooth(e.w - 4.0, e.w, u));
}`,k2=`fn cnButtress(x: f32, z: f32) -> f32 {
  let u = x - CN_CHUTE_X;
  let v = abs(z - CN_CHUTE_Z);
  let e = CN_CHUTE_ENDS;
  let L = CN_CHUTE_LEVELS;
  if (u < e.x - 10.0 || u > e.z + CN_WALL_OUT + 10.0 || v > CN_CHUTE_HALF + CN_WALL_W + 45.0) { return -1e9; }
  var y = CN_FLOOR_Y;
  y = mix(y, L.y + CN_WALL_OVER, cnSmooth(e.x + CN_WALL_OUT, e.x + CN_WALL_OUT + 0.5, u));
  y = mix(y, L.z + CN_WALL_OVER, cnSmooth(e.y + CN_WALL_OUT, e.y + CN_WALL_OUT + 0.5, u));
  y = mix(y, CN_PLAIN_Y, cnSmooth(e.z + CN_WALL_OUT, e.z + CN_WALL_OUT + 0.5, u));
  return cnUnterrace(y - CN_PLAIN_Y) - CN_MESA_G * max(v - CN_CHUTE_HALF - CN_WALL_W, 0.0);
}`,z2=`fn cnChannelDistance(x: f32, z: f32) -> f32 {
  let zc = cnChannelZ(x);
  let sl = cnCurveD;
  return abs(z - zc) / sqrt(1.0 + sl * sl) + max(max(cnChanT(u32(0)) - x, x - cnChanT(u32(CN_CHAN_N - 1))), 0.0);
}`,M2=`fn cnChannelBed(dc: f32) -> f32 {
  return CN_CHANNEL_BED + (CN_PLAIN_Y - CN_CHANNEL_BED) * cnSmooth(CN_CHANNEL_HW - 3.0, CN_CHANNEL_HW + 6.0, dc) + max(dc - CN_CHANNEL_HW - 6.0, 0.0) * 3.0;
}`,S2=`fn cnSteps(t: f32, e: f32) -> f32 {
  let u = t + e / 2.0;
  let k = floor(u);
  return k - 1.0 + min((u - k) / e, 1.0);
}`,A2=`fn cnGardenFloor(r: f32, w: CnWedge) -> f32 {
  let bw = (w.r1 - w.r0) / w.steps;
  return CN_TOP - w.drop * clamp(cnSteps((r - w.r0) / bw, 0.5 / bw), 0.0, w.steps - 1.0);
}`,L2=`fn cnGardenSurface(x: f32, z: f32) -> f32 {
  let dx = x - CN_PLAT_C.x;
  let dz = z - CN_PLAT_C.y;
  let r = sqrt(dx * dx + dz * dz);
  let top = CN_TOP;
  var gap = top;
  var inS = top;
  var inW = 0.0;
  for (var i = 0; i < CN_WEDGE_N; i++) {
    let w = cnWedge(u32(i));
    let c0 = w.d0.x * dz - w.d0.y * dx;
    let c1 = dx * w.d1.y - dz * w.d1.x;
    let lat = min(c0, c1);
    let t = (r - w.r0) / w.w;
    let line = top - w.drop * clamp(t, 0.0, w.steps);
    var near = 1.0 - cnSmooth(0.17 * r, 0.22 * r + 0.01, -lat);
    if (w.short > 0.5) { near *= 1.0 - cnSmooth(w.r1, w.r1 + 0.5, r); }
    gap = min(gap, mix(top, line, near));
    var wi = clamp(lat / 0.5 + 0.5, 0.0, 1.0) * clamp((r - w.r0) / 0.5 + 0.5, 0.0, 1.0);
    if (w.short > 0.5) { wi *= clamp((w.r1 - r) / 0.5 + 0.5, 0.0, 1.0); }
    if (wi > 0.0) {
      inW = wi;
      inS = cnGardenFloor(r, w);
    }
  }
  cnGardenZone = select(select(5, 3, gap < top - 0.05), 4, inW > 0.5);
  return max(mix(gap, inS, inW), CN_FLOOR_Y);
}`,T2=`fn cnSdPlat(x: f32, z: f32) -> f32 {
  let dx = x - CN_PLAT_C.x;
  let dz = z - CN_PLAT_C.y;
  let r = sqrt(dx * dx + dz * dz);
  var slab = 0.0;
  for (var i = 0; i < CN_WEDGE_N; i++) {
    let w = cnWedge(u32(i));
    if (w.short < 0.5) { continue; }
    slab = max(slab, cnSmooth(8.0, 40.0, min(w.d0.x * dz - w.d0.y * dx, dx * w.d1.y - dz * w.d1.x)));
  }
  return r - CN_PLAT_R + CN_PLAT_IN * slab * cnSmooth(-0.4, 0.4, cnNoise(x, z, 120.0, CN_S_PROM));
}`,C2=`fn cnSlabs(x: f32, z: f32, S: f32, texel: f32) -> f32 {
  let dx = x - CN_PLAT_C.x;
  let dz = z - CN_PLAT_C.y;
  let r = sqrt(dx * dx + dz * dz);
  var slab = 0.0;
  for (var i = 0; i < CN_WEDGE_N; i++) {
    let w = cnWedge(u32(i));
    if (w.short < 0.5) { continue; }
    let lat = min(w.d0.x * dz - w.d0.y * dx, dx * w.d1.y - dz * w.d1.x);
    slab = max(slab, cnSmooth(20.0, 34.0, lat) * cnSmooth(w.r1 + 4.0, w.r1 + 18.0, r));
  }
  cnSlabZone = 5;
  if (slab <= 0.0) { return S; }
  let C = CN_SLAB_CELL;
  let ix = i32(floor(x / C));
  let iz = i32(floor(z / C));
  var f1 = 1e9;
  var f2 = 1e9;
  var sx = 0.0;
  var sz = 0.0;
  var cx1 = 0;
  var cz1 = 0;
  for (var j = -1; j <= 1; j++) {
    for (var i = -1; i <= 1; i++) {
      let cx = ix + i;
      let cz = iz + j;
      let px = (f32(cx) + 0.15 + 0.7 * cnHashF(cx, cz, CN_S_SLAB)) * C;
      let pz = (f32(cz) + 0.15 + 0.7 * cnHashF(cx, cz, CN_S_SLAB + 1u)) * C;
      let ddx = x - px;
      let ddz = z - pz;
      let d = sqrt(ddx * ddx + ddz * ddz);
      if (d < f1) {
        f2 = f1;
        f1 = d;
        sx = px;
        sz = pz;
        cx1 = cx;
        cz1 = cz;
      } else if (d < f2) {
        f2 = d;
      }
    }
  }
  let sink = CN_SLAB_STEP * floor(cnHashF(cx1, cz1, CN_S_SLAB + 2u) * 3.0);
  let gx = (cnHashF(cx1, cz1, CN_S_SLAB + 3u) - 0.5) * 0.028;
  let gz = (cnHashF(cx1, cz1, CN_S_SLAB + 4u) - 0.5) * 0.028;
  let top = S - slab * (sink - gx * (x - sx) - gz * (z - sz));
  let w = 3.0 + 3.0 * cnSmooth(-0.4, 0.4, cnNoise(x, z, 90.0, CN_S_FISSURE));
  let e = f2 - f1;
  if (e < 0.8 * w && slab > 0.5) { cnSlabZone = 9; }
  let k = 1.0 - cnSmooth(0.45 * w, w, e);
  return mix(top, CN_TOP - CN_FISSURE_DEEP, k * slab * (1.0 - cnSmooth(1.5, 3.0, texel)));
}`,N2=`fn cnPlateau(x: f32, z: f32, wn: f32, texel: f32) -> f32 {
  let ox = x - CN_PLAT_C.x;
  let oz = z - CN_PLAT_C.y;
  cnPlatIn = false;
  if (ox * ox + oz * oz > (CN_PLAT_R + 21.0) * (CN_PLAT_R + 21.0)) {
    cnPlatZone = 0;
    return -1e9;
  }
  let d = cnSdPlat(x, z);
  cnPlatIn = d <= 0.0;
  if (d > 20.0) {
    cnPlatZone = 0;
    return -1e9;
  }
  let S = cnSlabs(x, z, cnGardenSurface(x, z), texel);
  if (d <= 0.0) {
    cnPlatZone = select(cnGardenZone, cnSlabZone, cnSlabZone != 5);
    cnPlatKind = -1;
    return S;
  }
  cnPlatZone = 0;
  let out = max(d + wn * cnSmooth(0.5, 8.0, d), 0.75 * d);
  let h = max(cnTerrace(cnUnterrace(S - CN_PLAIN_Y) - CN_PLAT_G * out) + CN_PLAIN_Y, CN_FLOOR_Y);
  cnPlatKind = cnTerraceKind;
  return h;
}`,P2=`fn cnStairProfile(z: f32) -> f32 {
  if (z <= cnStairZ(u32(0)).x) { return cnStairZ(u32(0)).y; }
  if (z >= cnStairZ(u32(CN_STAIR_N - 1)).x) { return cnStairZ(u32(CN_STAIR_N - 1)).y; }
  var i = 0;
  loop {
    if (i >= CN_STAIR_N - 2 || z < cnStairZ(u32(i + 1)).x) { break; }
    i++;
  }
  let a = cnStairZ(u32(i));
  let b = cnStairZ(u32(i + 1));
  return a.y + ((z - a.x) / (b.x - a.x)) * (b.y - a.y);
}`,I2=`fn cnCorridorTarget(x: f32, z: f32) -> f32 {
  var y = 1e9;
  for (var i = 0; i < CN_STAIR_N - 1; i++) {
    let a = cnLanding(u32(i));
    let b = cnLanding(u32(i + 1));
    let ex = b.x - a.x;
    let ez = b.y - a.y;
    let len = sqrt(ex * ex + ez * ez);
    let tu = ((x - a.x) * ex + (z - a.y) * ez) / (len * len);
    let t = clamp(tu, 0.0, 1.0);
    let lat = abs((x - a.x) * ez - (z - a.y) * ex) / len;
    let over = max(max(-tu, tu - 1.0), 0.0) * len;
    y = min(y, a.z + (b.z - a.z) * t + (max(lat - (CN_STAIR_W / 2.0 + 2.0), 0.0) + over) * 4.0);
  }
  for (var i = 0; i < CN_STAIR_N; i++) {
    let L = cnLanding(u32(i));
    let dx = x - L.x;
    let dz = z - L.y;
    y = min(y, L.z + max(sqrt(dx * dx + dz * dz) - CN_LANDING_R, 0.0) * 4.0);
  }
  return max(y - CN_STAIR_SINK, CN_FLOOR_Y);
}`,E2=`fn cnCorridor(x: f32, z: f32, h: f32) -> f32 {
  cnCorridorZone = false;
  let dx = x - CN_PLAT_C.x;
  let dz = z - CN_PLAT_C.y;
  let r = sqrt(dx * dx + dz * dz);
  let gap = min(min(CN_GAP_A.x * dz - CN_GAP_A.y * dx, dx * CN_GAP_B.y - dz * CN_GAP_B.x), CN_CLEFT_R - r);
  var zig = 1e9;
  for (var i = 0; i < CN_STAIR_N - 1; i++) {
    let a = cnLanding(u32(i));
    let b = cnLanding(u32(i + 1));
    let ex = b.x - a.x;
    let ez = b.y - a.y;
    let t = clamp(((x - a.x) * ex + (z - a.y) * ez) / (ex * ex + ez * ez), 0.0, 1.0);
    let qx = x - a.x - ex * t;
    let qz = z - a.y - ez * t;
    zig = min(zig, sqrt(qx * qx + qz * qz));
  }
  let foot = CN_STAIR_W / 2.0 + 2.0 - zig;
  let inside = min(max(gap, foot), z - (cnStairZ(u32(0)).x - 8.0));
  if (inside < -200.0) { return h; }
  let goal = cnCorridorTarget(x, z);
  let below = 2.0 + 5.0 * cnSmooth(0.0, 20.0, -foot) + 1.5 * cnNoise(x, z, 23.0, CN_S_STAIR);
  let ravine = max(3.0 * cnSteps((cnStairProfile(z) - below) / 3.0, 0.2), CN_FLOOR_Y);
  let surf = mix(goal, min(ravine, goal), cnSmooth(0.0, 4.0, -foot));
  let o = max(-inside, 0.0);
  cnCorridorZone = inside >= 0.0;
  return clamp(h, surf - o * 0.7, surf + o * 120.0);
}`,O2=`fn cnWarp(x: f32, z: f32, minWave: f32) {
  let k2 = cnSmooth(minWave, 2.0 * minWave, 130.0);
  let k3 = cnSmooth(minWave, 2.0 * minWave, 16.0);
  cnWx = 95.0 * cnNoise(x, z, 520.0, CN_S_WARP) + 26.0 * k2 * cnNoise(x, z, 130.0, CN_S_WARP + 2u) + 1.8 * k3 * cnNoise(x, z, 16.0, CN_S_WARP + 4u);
  cnWz = 95.0 * cnNoise(x, z, 520.0, CN_S_WARP + 1u) + 26.0 * k2 * cnNoise(x, z, 130.0, CN_S_WARP + 3u) + 1.8 * k3 * cnNoise(x, z, 16.0, CN_S_WARP + 5u);
  let k4 = cnSmooth(minWave, 2.0 * minWave, 30.0);
  cnWn = 26.0 * k2 * cnNoise(x, z, 85.0, CN_S_WARP + 6u) + 9.0 * k4 * cnNoise(x, z, 28.0, CN_S_WARP + 8u) + 1.8 * k3 * cnNoise(x, z, 16.0, CN_S_WARP + 7u);
}`,R2=`fn cnEastTip(x: f32, z: f32) -> f32 {
  return cnSmooth(620.0, 680.0, x - CN_STAR_C.x) * (1.0 - cnSmooth(40.0, 80.0, abs(z - CN_STAR_C.y)));
}`,U2=`fn cnSdBastion(x: f32, z: f32) -> f32 {
  let qx = abs(x - CN_BASTION.x) - CN_BASTION.z;
  let qz = abs(z - CN_BASTION.y) - CN_BASTION.w;
  let ox = max(qx, 0.0);
  let oz = max(qz, 0.0);
  return sqrt(ox * ox + oz * oz) + min(max(qx, qz), 0.0) - CN_BASTION_R;
}`,F2=`fn cnEdgeOut(x: f32, z: f32, minWave: f32) -> f32 {
  let k = cnSmooth(minWave, 2.0 * minWave, 40.0);
  let w = 0.75 * cnSmooth(-0.4, 0.4, cnNoise(x, z, 140.0, CN_S_EDGE)) + 0.25 * k * cnSmooth(-0.35, 0.35, cnNoise(x, z, 40.0, CN_S_EDGE + 1u));
  return CN_STAR_WANDER * w * (1.0 - cnEastTip(x, z));
}`,D2=`fn cnCrestBase(x: f32, z: f32, t: f32, minWave: f32) -> f32 {
  if (t >= CN_RIM_W) { return 0.0; }
  let gate = cnSmooth(CN_GATE_X - 60.0, CN_GATE_X - 30.0, x) * (1.0 - cnSmooth(CN_GATE_REACH + 4.0, CN_GATE_REACH + 20.0, abs(z - CN_GATE_Z)));
  if (gate >= 1.0) { return 0.0; }
  let c = CN_RIM_C0 + (CN_RIM_C1 - CN_RIM_C0) * cnSmooth(-0.4, 0.4, cnNoise(x, z, 260.0, CN_S_CREST));
  let p = 6.0 + 4.0 * cnSmooth(-0.4, 0.4, cnNoise(x, z, 190.0, CN_S_CREST + 1u));
  let B = cnUnterrace(CN_FLOOR_Y - CN_PLAIN_Y + c) - CN_F_FLOOR;
  let f = select(1.0 - cnSmooth(p, CN_RIM_W, t), CN_LIP + (1.0 - CN_LIP) * cnSmooth(0.0, p, t), t < p);
  let k = cnSmooth(minWave, 2.0 * minWave, 35.0);
  return B * f * (1.0 + 0.18 * k * cnNoise(x, z, 35.0, CN_S_CREST + 2u)) * (1.0 - gate);
}`,W2=`fn cnMesa(x: f32, z: f32, qx: f32, qz: f32, dE: f32, minWave: f32) -> f32 {
  if (dE <= 0.0) {
    cnUMin = 9.0;
    return CN_F_FLOOR + cnCrestBase(x, z, -dE, minWave);
  }
  let lip = CN_F_FLOOR + cnCrestBase(x, z, 0.0, minWave);
  let out = max(dE + cnWn * cnSmooth(0.5, 8.0, dE), 0.5 * dE);
  var c = clamp((CN_MESA_G * out) / lip, 0.0, 1.0);
  cnUMin = 1.0 - (CN_MESA_G * out) / lip;
  let wall = 4.0 * c * (1.0 - c);
  let g = abs(cnFbm(qx, qz, 150.0, 2, CN_S_GULLY, minWave));
  c = clamp(c + wall * (0.3 * (1.0 - cnSmooth(0.015, 0.09, g)) - 0.1 * cnSmooth(0.18, 0.4, g)), 0.0, 1.0);
  return lip * (1.0 - c);
}`,H2=`fn cnFarness(x: f32, z: f32) -> f32 {
  let r = sqrt(x * x + z * z);
  if (r < 2000.0) { return 0.0; }
  return cnSmooth(2800.0, 6000.0, r + 900.0 * cnNoise(x, z, 5000.0, CN_S_FAR + 11u));
}`,q2=`fn cnNatural(x: f32, z: f32, dE: f32, far: f32, minWave: f32, texel: f32) -> f32 {
  cnUMin = 9.0;
  var H = 0.0;
  if (far > 0.0) { H = max(max(far * 40.0 * cnFbm(x, z, 9000.0, 2, CN_S_PLAT + 5u, minWave), cnMesas(x, z, far, minWave)), 0.0); }
  if (dE < 110.0) {
    if (dE > 0.0) { cnWarpOnce(x, z, minWave); }
    H = max(max(H, cnMesa(x, z, x + cnWx, z + cnWz, dE, minWave)), cnButtress(x, z));
  }
  if (dE > 150.0) { H = max(H, cnOutcrops(x, z, minWave)); }
  if (texel < 3.0 && dE > 140.0 && dE < 640.0) { H += cnHoodoos(x, z, texel); }
  return H;
}`,B2=`fn cnOutcrops(x: f32, z: f32, minWave: f32) -> f32 {
  let C = CN_OUTCROP_CELL;
  let cx = i32(floor(x / C));
  let cz = i32(floor(z / C));
  if (cnHashF(cx, cz, CN_S_BUTTE) > 0.18) { return -1e9; }
  let bx = (f32(cx) + 0.2 + 0.6 * cnHashF(cx, cz, CN_S_BUTTE + 1u)) * C;
  let bz = (f32(cz) + 0.2 + 0.6 * cnHashF(cx, cz, CN_S_BUTTE + 2u)) * C;
  let rad = 20.0 + 50.0 * cnHashF(cx, cz, CN_S_BUTTE + 3u);
  if (abs(x - bx) > rad + 40.0 || abs(z - bz) > rad + 40.0) { return -1e9; }
  cnWarpOnce(x, z, minWave);
  let ddx = x + 0.35 * cnWx - bx;
  let ddz = z + 0.35 * cnWz - bz;
  let d = sqrt(ddx * ddx + ddz * ddz);
  if (d > rad) { return -1e9; }
  let clear = cnSmooth(rad + 250.0, rad + 290.0, cnSdStar(bx, bz)) * cnSmooth(rad + 120.0, rad + 160.0, cnChannelDistance(bx, bz));
  if (clear <= 0.0) { return -1e9; }
  let e = cnHashF(cx, cz, CN_S_BUTTE + 4u);
  return cnUnterrace(10.0 + 35.0 * e * e) * (1.0 - cnSmooth(rad * 0.5, rad, d)) * clear;
}`,$2=`fn cnMesas(x: f32, z: f32, far: f32, minWave: f32) -> f32 {
  let lx = x + 900.0 * cnNoise(x, z, 3000.0, CN_S_MESA + 7u);
  let lz = z + 900.0 * cnNoise(x, z, 3000.0, CN_S_MESA + 8u);
  let d = (cnFbm(lx, lz, 4200.0, 3, CN_S_MESA, minWave) - 0.1) * 5200.0;
  if (d <= 0.0) { return -1e9; }
  let top = 110.0 + 290.0 * clamp(0.5 + cnFbm(x, z, 16000.0, 2, CN_S_MESA + 3u, minWave), 0.0, 1.0);
  return cnUnterrace(top) * cnSmooth(0.0, 260.0, d) * far;
}`,V2=`fn cnHoodooHeight(cx: i32, cz: i32) -> f32 {
  let C = CN_HOODOO_CELL;
  let x = (f32(cx) + 0.2 + 0.6 * cnHashF(cx, cz, CN_S_HOODOO + 1u)) * C;
  let z = (f32(cz) + 0.2 + 0.6 * cnHashF(cx, cz, CN_S_HOODOO + 2u)) * C;
  let foot = cnSdStar(x, z) - 40.0;
  let k = cnSmooth(0.1, 0.14, cnFbm(x, z, 340.0, 2, CN_S_HOODOO + 5u, 0.001)) * cnSmooth(150.0, 180.0, foot) * (1.0 - cnSmooth(520.0, 550.0, foot))
    * (1.0 - cnSmooth(1250.0, 1350.0, max(abs(x - CN_STAR_C.x), abs(z - CN_STAR_C.y)))) * cnSmooth(50.0, 80.0, cnChannelDistance(x, z));
  if (k <= 0.0) { return 0.0; }
  let e = cnHashF(cx, cz, CN_S_HOODOO + 4u);
  return (10.0 + 24.0 * e * e) * k;
}`,G2=`fn cnHoodoos(x: f32, z: f32, texel: f32) -> f32 {
  let C = CN_HOODOO_CELL;
  let ix = i32(floor(x / C));
  let iz = i32(floor(z / C));
  var H = 0.0;
  for (var j = -1; j <= 1; j++) {
    for (var i = -1; i <= 1; i++) {
      let cx = ix + i;
      let cz = iz + j;
      if (cnHashF(cx, cz, CN_S_HOODOO) > 0.38) { continue; }
      let hx = (f32(cx) + 0.2 + 0.6 * cnHashF(cx, cz, CN_S_HOODOO + 1u)) * C;
      let hz = (f32(cz) + 0.2 + 0.6 * cnHashF(cx, cz, CN_S_HOODOO + 2u)) * C;
      let r = 6.0 + 8.0 * cnHashF(cx, cz, CN_S_HOODOO + 3u);
      let ddx = x - hx;
      let ddz = z - hz;
      let d = sqrt(ddx * ddx + ddz * ddz);
      if (d > r * 1.9) { continue; }
      let height = cnHoodooHeight(cx, cz);
      if (height <= 0.0) { continue; }
      let lod = cnSmooth(2.0 * texel, 4.0 * texel, r);
      let prof = min((1.0 - cnSmooth(0.62, 1.0, d / r)) + 0.35 * (1.0 - cnSmooth(1.0, 1.9, d / r)), 1.0);
      H = max(H, cnUnterrace(height) * prof * lod);
    }
  }
  return H;
}`,j2=`fn cnDunes(x: f32, z: f32, minWave: f32) -> f32 {
  let erg = cnSmooth(-0.12, 0.12, cnFbm(x, z, 14000.0, 2, CN_S_DUNE, minWave));
  if (erg <= 0.0) { return 0.0; }
  let u = (x * 0.92 + z * 0.38) / 170.0 + 2.2 * cnNoise(x, z, 700.0, CN_S_DUNE + 3u) + 0.6 * cnNoise(x, z, 230.0, CN_S_DUNE + 4u);
  let f = u - floor(u);
  let crest = cnSmooth(0.0, 0.72, f) * (1.0 - cnSmooth(0.72, 1.0, f));
  return erg * 4.0 * crest * cnSmooth(minWave, 2.0 * minWave, 170.0);
}`,K2=`fn canyonSample(x: f32, z: f32, texel: f32) -> CanyonSample {
  var o: CanyonSample;
  let minWave = 3.0 * texel;
  cnWarped = false;
  let d0 = cnSdStar(x, z);
  var dw = d0;
  if (d0 > -CN_RIM_W - 2.0 && d0 < 400.0) { dw = d0 - cnEdgeOut(x, z, minWave); }
  let dE = cnSmin(dw, cnSdBastion(x, z), 12.0);
  let far = cnFarness(x, z);
  let H0 = cnNatural(x, z, dE, far, minWave, texel);
  var h = cnTerrace(H0) + CN_PLAIN_Y;
  o.kind = cnTerraceKind;
  o.along = cnTerraceAlong;
  o.u = cnUMin;
  o.zone = select(select(1, 8, -dE < CN_RIM_W), 0, dE > 0.0);
  let ux = x - CN_CHUTE_X;
  let onChannel = ux > CN_CHUTE_ENDS.z && ux < 6600.0 && abs(z - CN_CHUTE_Z) < 700.0;
  var dc = CN_NO_CHANNEL;
  if (onChannel) { dc = cnChannelDistance(x, z); }
  o.river = min(dc, CN_NO_CHANNEL);
  if (dE > 0.0) {
    let drift = cnSmooth(-0.35, 0.0, cnUMin) * (1.0 - cnSmooth(0.0, 0.12, cnUMin));
    if (drift > 0.0) { h += 2.6 * drift * (0.55 + 0.45 * cnNoise(x, z, 45.0, CN_S_SAND)); }
    var bench = 0.0;
    if (cnTerraceKind == 0) { bench = cnSmooth(0.0, 0.15, cnTerraceAlong) * (1.0 - cnSmooth(0.85, 1.0, cnTerraceAlong)) * far; }
    let flats = max(bench, 1.0 - cnSmooth(0.0, 10.0, H0)) * cnSmooth(40.0, 100.0, dE);
    let calm = cnSmooth(40.0, 90.0, dc - CN_CHANNEL_HW);
    if (flats > 0.0) { h += flats * (1.6 * cnFbm(x, z, 1100.0, 3, CN_S_PLAT, minWave) + cnSmooth(190.0, 340.0, dE) * calm * cnDunes(x, z, minWave)); }
  }
  let pox = x - CN_PLAT_C.x;
  let poz = z - CN_PLAT_C.y;
  if (pox * pox + poz * poz < (CN_PLAT_R + 21.0) * (CN_PLAT_R + 21.0)) { cnWarpOnce(x, z, minWave); }
  let hp = cnPlateau(x, z, cnWn, texel);
  if (hp > h || cnPlatIn) {
    h = hp;
    o.zone = cnPlatZone;
    o.kind = cnPlatKind;
  }
  if (abs(x - CN_PLAT_C.x) < 120.0 && z - CN_PLAT_C.y > 60.0 && z - CN_PLAT_C.y < CN_CLEFT_R + 30.0) {
    h = cnCorridor(x, z, h);
    if (cnCorridorZone) { o.zone = 2; }
  }
  let dx = x - CN_PLAT_C.x;
  let dz = z - CN_PLAT_C.y;
  let out = dx * dx + dz * dz > (CN_PLAT_FOOT - 2.0) * (CN_PLAT_FOOT - 2.0);
  if (-dE >= CN_RIM_W && dx * dx + dz * dz > CN_PLAT_FOOT * CN_PLAT_FOOT) {
    h = CN_FLOOR_Y;
    o.zone = 1;
    o.kind = 0;
  }
  if (dE < 0.0 && out) {
    let Hr = CN_F_FLOOR + cnRidgesAt(x, z, minWave);
    if (Hr > H0 && Hr > CN_F_FLOOR) {
      h = cnTerrace(Hr) + CN_PLAIN_Y;
      o.zone = 7;
      o.kind = cnTerraceKind;
      o.along = cnTerraceAlong;
    }
    let low = min(cnPoolsAt(x, z), cnCanalAt(x, z));
    if (low < 0.0) {
      h = CN_FLOOR_Y + low;
      if (low < -0.05) { o.zone = 6; }
      o.kind = 0;
    }
  }
  let v = abs(z - CN_CHUTE_Z);
  if (ux > CN_CHUTE_ENDS.x && ux < CN_CHUTE_ENDS.w && v < CN_CHUTE_HALF) {
    h = mix(cnChuteBed(ux), h, cnSmooth(CN_CHUTE_HALF - 1.0, CN_CHUTE_HALF, v));
    if (v < CN_CHUTE_HALF - 0.5) {
      o.zone = 6;
      o.kind = 0;
    }
  }
  if (onChannel) {
    let c = cnChannelBed(dc);
    if (c < h) {
      h = c;
      if (dc < CN_CHANNEL_HW) {
        o.zone = 6;
        o.kind = -1;
      }
    }
  }
  o.h = h;
  return o;
}`,Z2=`fn fillPos(i: u32, j: u32) -> vec2f {
  let L = canyonFill;
  let corner = L.centre - L.half;
  let along = (vec2f(f32(i), f32(j)) + 0.5) * L.texel;
  return corner + along;
}`,Y2=`@compute @workgroup_size(8, 8) fn fill(@builtin(global_invocation_id) id: vec3u) {
  let n = canyonFill.px;
  if (id.x >= n || id.y >= n) { return; }
  let p = fillPos(id.x, id.y);
  let s = canyonSample(p.x, p.y, canyonFill.texel);
  let k = id.y * n + id.x;
  canyonHeights[k] = s.h;
  canyonHints[k] = u32(s.kind + 1) | (u32(s.zone) << 4u) | (u32(round(clamp(s.along, 0.0, 1.0) * 255.0)) << 8u)
    | (u32(round(min(s.river, 655.0) * 100.0)) << 16u);
}`,X2=`fn fillHeight(i: i32, j: i32) -> f32 {
  let n = i32(canyonFill.px);
  return canyonHeights[u32(clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1))];
}`,Q2=`@compute @workgroup_size(8, 8) fn info(@builtin(global_invocation_id) id: vec3u) {
  let step = canyonFill.infoStep;
  let n = canyonFill.px / step;
  if (id.x >= n || id.y >= n) { return; }
  let i = i32(id.x * step + step / 2u);
  let j = i32(id.y * step + step / 2u);
  let t = canyonFill.texel;
  let h = fillHeight(i, j);
  let gx = (fillHeight(i + 1, j) - fillHeight(i - 1, j)) / (2.0 * t);
  let gz = (fillHeight(i, j + 1) - fillHeight(i, j - 1)) / (2.0 * t);
  let R = max(i32(round(12.0 / t)), 1);
  let ring = (fillHeight(i - R, j) + fillHeight(i + R, j) + fillHeight(i, j - R) + fillHeight(i, j + R)) / 4.0;
  let hint = canyonHints[u32(j) * canyonFill.px + u32(i)];
  let kind = i32(hint & 15u) - 1;
  let zone = (hint >> 4u) & 15u;
  let river = f32(hint >> 16u) / 100.0;
  let slope = sqrt(gx * gx + gz * gz);
  let cliff = cnSmooth(0.5, 2.5, slope);
  let hollow = clamp((ring - h) / 3.0, -1.0, 1.0);
  let flat = 1.0 - cnSmooth(0.12, 0.6, slope);
  var talus = 0.0;
  if (kind == 1) { talus = cnSmooth(0.1, 0.5, slope) * (1.0 - cliff); }
  let p = fillPos(u32(i), u32(j));
  let settles = select(select(0.08, 0.2, kind == 0), 0.62, kind == -1);
  var sand = clamp(flat * (settles + 0.55 * cnFbm(p.x, p.y, 140.0, 3, CN_S_SAND + 1u, 0.001)) + hollow * 0.5 - talus * 0.3, 0.0, 1.0);
  if (zone == 4u || zone == 6u) { sand = 0.0; } else if (zone == 5u || zone == 7u || zone == 8u || zone == 9u) { sand = min(sand, 0.15); }
  let damp = 1.0 - cnSmooth(CN_CHANNEL_HW, CN_CHANNEL_HW + 70.0, river);
  canyonInfo[id.y * n + id.x] = pack4x8unorm(vec4f(sand, damp, talus, f32(zone) * 17.0 / 255.0));
}`,Vr=ce({id:"worlds/eric-ember-havens/havens/land/fill.wgsl",label:"fill",code:`const CN_PLAIN_Y: f32 = -73.5;
const CN_FLOOR_Y: f32 = 0.0;
const CN_F_FLOOR: f32 = 91.3455048;
const CN_KEEP_A: f32 = 4.0;
const CN_KEEP_B: f32 = 1.29999995;
const CN_RIDGE_SKIRT: f32 = 7.09938812;
const CN_BANK: f32 = 1.5;
const CN_POOL_BED: f32 = 2.4000001;
const CN_SLAB_CELL: f32 = 62.0;
const CN_SLAB_STEP: f32 = 1.20000005;
const CN_FISSURE_DEEP: f32 = 6.0;
const CN_CANAL_X0: f32 = 534.0;
const CN_CANAL_Z: f32 = 0.0;
const CN_CANAL_HALF: f32 = 4.0;
const CN_CANAL_BED: f32 = -1.60000002;
const CN_CHUTE_X: f32 = 0.0;
const CN_CHUTE_Z: f32 = 0.0;
const CN_CHUTE_HALF: f32 = 7.0;
const CN_CHUTE_BASIN: f32 = 0.600000024;
const CN_CHUTE_SILL: f32 = 1.5;
const CN_CHUTE_POOL: f32 = -76.3000031;
const CN_WALL_OVER: f32 = 4.0;
const CN_WALL_OUT: f32 = 3.0;
const CN_WALL_W: f32 = 5.0;
const CN_CHANNEL_BED: f32 = -75.5;
const CN_TOP: f32 = 31.1000004;
const CN_PLAT_R: f32 = 300.0;
const CN_PLAT_FOOT: f32 = 318.0;
const CN_PLAT_IN: f32 = 9.60000038;
const CN_PLAT_G: f32 = 3.0;
const CN_MESA_G: f32 = 2.4000001;
const CN_LIP: f32 = 0.620000005;
const CN_STAR_TIP: f32 = 800.0;
const CN_STAR_TIPR: f32 = 40.0;
const CN_STAR_NOTCHR: f32 = 60.0;
const CN_STAR_WANDER: f32 = 12.0;
const CN_RIM_W: f32 = 32.0;
const CN_RIM_C0: f32 = 8.0;
const CN_RIM_C1: f32 = 13.0;
const CN_CHANNEL_HW: f32 = 7.0;
const CN_NO_CHANNEL: f32 = 655.0;
const CN_GATE_X: f32 = 760.0;
const CN_GATE_Z: f32 = 0.0;
const CN_GATE_REACH: f32 = 22.0;
const CN_BASTION_R: f32 = 6.0;
const CN_STAIR_W: f32 = 14.0;
const CN_STAIR_SINK: f32 = 0.300000012;
const CN_LANDING_R: f32 = 11.0;
const CN_CLEFT_R: f32 = 326.0;
const CN_OUTCROP_CELL: f32 = 700.0;
const CN_HOODOO_CELL: f32 = 48.0;
const CN_BASTION = vec4f(740.0, 0.0, 34.0, 21.0);
const CN_CHUTE_ENDS = vec4f(782.0, 796.0, 812.0, 830.0);
const CN_CHUTE_LEVELS = vec4f(-0.449999988, -23.0, -48.9000015, -74.3000031);
const CN_PLAT_C = vec2f(0.0, 0.0);
const CN_STAR_C = vec2f(0.0, 0.0);
const CN_STAR_ROT = vec2f(1.0, 0.0);
const CN_STAR_M = vec2f(0.923879504, 0.382683426);
const CN_STAR_N = vec2f(498.894958, 206.649048);
const CN_STAR_EA = vec2f(0.565858006, 0.824502707);
const CN_STAR_EC = vec2f(0.983133495, -0.182889417);
const CN_GAP_A = vec2f(0.121869341, 0.992546141);
const CN_GAP_B = vec2f(-0.121869341, 0.992546141);
const CN_S_WARP: u32 = 11u;
const CN_S_PLAT: u32 = 31u;
const CN_S_EDGE: u32 = 41u;
const CN_S_FISSURE: u32 = 51u;
const CN_S_CREST: u32 = 61u;
const CN_S_FAR: u32 = 71u;
const CN_S_BUTTE: u32 = 81u;
const CN_S_MESA: u32 = 91u;
const CN_S_HOODOO: u32 = 101u;
const CN_S_SAND: u32 = 111u;
const CN_S_DUNE: u32 = 121u;
const CN_S_RIDGE: u32 = 131u;
const CN_S_PROM: u32 = 141u;
const CN_S_STAIR: u32 = 151u;
const CN_S_GULLY: u32 = 161u;
const CN_S_SLAB: u32 = 171u;
const CN_T_TIPS: u32 = 0u;
const CN_T_RIDGES: u32 = 16u;
const CN_T_RIDGE_IDX: u32 = 848u;
const CN_T_RIDGE_OFF: u32 = 1042u;
const CN_T_POOLS: u32 = 1067u;
const CN_T_POOL_IDX: u32 = 1411u;
const CN_T_POOL_OFF: u32 = 1454u;
const CN_T_CHAN_T: u32 = 1479u;
const CN_T_CHAN_V: u32 = 1486u;
const CN_T_CHAN_M: u32 = 1493u;
const CN_T_STRATA_F: u32 = 1500u;
const CN_T_STRATA_Y: u32 = 1580u;
const CN_T_STRATA_K: u32 = 1660u;
const CN_T_STAIR_Z: u32 = 1739u;
const CN_T_LANDINGS: u32 = 1753u;
const CN_T_WEDGES: u32 = 1774u;
@group(2) @binding(30) var<storage, read> canyonTables: array<f32>;
fn cnTip(i: u32) -> vec2f { let k = CN_T_TIPS + i * 2u; return vec2f(canyonTables[k], canyonTables[k + 1u]); }
const CN_BANDS = vec2f(430.0, 560.0);
struct CnRidge { a: vec4f, b: vec4f, c: vec4f, h: f32 }
`+n2+`
fn cnRidgeIdx(i: u32) -> u32 { return u32(canyonTables[CN_T_RIDGE_IDX + i]); }
fn cnRidgeOff(i: u32) -> u32 { return u32(canyonTables[CN_T_RIDGE_OFF + i]); }
struct CnPool { p: vec4f, q: vec4f }
`+s2+`
fn cnPoolIdx(i: u32) -> u32 { return u32(canyonTables[CN_T_POOL_IDX + i]); }
fn cnPoolOff(i: u32) -> u32 { return u32(canyonTables[CN_T_POOL_OFF + i]); }
const CN_CHAN_N: i32 = 7;
fn cnChanT(i: u32) -> f32 { return canyonTables[CN_T_CHAN_T + i]; }
fn cnChanV(i: u32) -> f32 { return canyonTables[CN_T_CHAN_V + i]; }
fn cnChanM(i: u32) -> f32 { return canyonTables[CN_T_CHAN_M + i]; }
const CN_STRATA_N: i32 = 80;
fn cnStrataF(i: u32) -> f32 { return canyonTables[CN_T_STRATA_F + i]; }
fn cnStrataY(i: u32) -> f32 { return canyonTables[CN_T_STRATA_Y + i]; }
fn cnStrataK(i: u32) -> u32 { return u32(canyonTables[CN_T_STRATA_K + i]); }
const CN_STAIR_N: i32 = 7;
fn cnStairZ(i: u32) -> vec2f { let k = CN_T_STAIR_Z + i * 2u; return vec2f(canyonTables[k], canyonTables[k + 1u]); }
`+a2+`
struct CnWedge { d0: vec2f, d1: vec2f, r0: f32, r1: f32, steps: f32, drop: f32, w: f32, short: f32 }
const CN_WEDGE_N: i32 = 8;
`+r2+`
`+o2+`
fn cnHashF(ix: i32, iz: i32, s: u32) -> f32 { return f32(cnHashU(ix, iz, s) >> 8u) / 16777216.0; }
`+i2+`
`+l2+`
`+c2+`
`+f2+`
`+d2+`
fn cnSmax(a: f32, b: f32, k: f32) -> f32 { return -cnSmin(-a, -b, k); }
var<private> cnTerraceKind: i32;
var<private> cnTerraceAlong: f32;
`+u2+`
`+h2+`
`+p2+`
`+m2+`
var<private> cnCurveD: f32;
`+g2+`
`+v2+`
`+x2+`
`+y2+`
`+w2+`
`+b2+`
`+_2+`
`+k2+`
`+z2+`
`+M2+`
var<private> cnGardenZone: i32;
`+S2+`
`+A2+`
`+L2+`
`+T2+`
var<private> cnSlabZone: i32;
`+C2+`
var<private> cnPlatZone: i32;
var<private> cnPlatKind: i32;
var<private> cnPlatIn: bool;
`+N2+`
`+P2+`
`+I2+`
var<private> cnCorridorZone: bool;
`+E2+`
var<private> cnWx: f32;
var<private> cnWz: f32;
var<private> cnWn: f32;
var<private> cnWarped: bool;
fn cnWarpOnce(x: f32, z: f32, minWave: f32) {
  if (!cnWarped) {
    cnWarped = true;
    cnWarp(x, z, minWave);
  }
}
`+O2+`
`+R2+`
`+U2+`
`+F2+`
`+D2+`
var<private> cnUMin: f32;
`+W2+`
`+H2+`
`+q2+`
`+B2+`
`+$2+`
`+V2+`
`+G2+`
`+j2+`
struct CanyonSample { h: f32, kind: i32, along: f32, zone: i32, river: f32, u: f32 }
`+K2+`
struct CanyonFill {
  centre: vec2f,
  half: f32,
  texel: f32,
  px: u32,
  infoStep: u32,
}
@group(2) @binding(0) var<uniform> canyonFill: CanyonFill;
@group(2) @binding(1) var<storage, read_write> canyonHeights: array<f32>;
@group(2) @binding(2) var<storage, read_write> canyonHints: array<u32>;
@group(2) @binding(3) var<storage, read_write> canyonInfo: array<u32>;
`+Z2+`
`+Y2+`
`+X2+`
`+Q2,files:["worlds/eric-ember-havens/havens/land/fill.wgsl","worlds/eric-ember-havens/havens/land/canyon.wgsl","worlds/eric-ember-havens/havens/land/tables.wgsl"],runs:[1,2,4,80,2,85,97,2,105,99,2,110,106,2,119,110,2,125,114,2,131,118,2,137,121,2,142,127,1,9,137,1,21,152,1,52,173,1,75,205,1,112,227,1,136,237,1,148,238,1,150,264,1,178,279,1,195,320,1,238,371,1,291,504,1,426,567,1,491,585,1,510,611,1,537,626,1,553,631,1,559,643,1,572,662,1,592,670,1,602,681,1,614,707,1,641,715,1,655,716,1,657,802,0,9,813,0,22,819,0,31,829,0,42,833,0,51,856,0,77],reflect:{structs:{CnRidge:gl,CnPool:{name:"CnPool",size:32,align:16,fields:[{name:"p",offset:0,size:16,type:"vec4f"},{name:"q",offset:16,size:16,type:"vec4f"}]},CnWedge:vl,CanyonSample:e2,CanyonFill:t2},bindings:{canyonFill:{name:"canyonFill",group:2,binding:0,kind:"uniform",type:"CanyonFill",struct:"CanyonFill"},canyonTables:{name:"canyonTables",group:2,binding:30,kind:"storage",type:"array<f32,0>",elem:"f32",access:"read"},canyonHeights:{name:"canyonHeights",group:2,binding:1,kind:"storage",type:"array<f32,0>",elem:"f32",access:"read_write"},canyonHints:{name:"canyonHints",group:2,binding:2,kind:"storage",type:"array<u32,0>",elem:"u32",access:"read_write"},canyonInfo:{name:"canyonInfo",group:2,binding:3,kind:"storage",type:"array<u32,0>",elem:"u32",access:"read_write"}},entries:[{name:"fill",stage:"compute",resources:["canyonFill","canyonTables","canyonHeights","canyonHints"],overrides:[],workgroupSize:[8,8,1]},{name:"info",stage:"compute",resources:["canyonFill","canyonHeights","canyonHints","canyonInfo"],overrides:[],workgroupSize:[8,8,1]}],overrides:{}}});function Ss(a,e,n){let t=Math.imul(a,668265263)^Math.imul(e,374761393)^Math.imul(n,2654435761);return t=Math.imul(t^t>>>15,2246822507),t=Math.imul(t^t>>>13,3266489909),(t^t>>>16)>>>0}function Ce(a,e,n){return(Ss(a,e,n)>>>8)/16777216}function ra(a,e,n){return((a&65535)/32768-1)*e+((a>>>16)/32768-1)*n}function ie(a,e,n,t){const s=Math.floor(a/n),r=Math.floor(e/n),o=(a-s*n)/n,i=(e-r*n)/n,l=o*o*o*(o*(o*6-15)+10),c=i*i*i*(i*(i*6-15)+10),f=ra(Ss(s,r,t),o,i),d=ra(Ss(s+1,r,t),o-1,i),u=ra(Ss(s,r+1,t),o,i-1),h=ra(Ss(s+1,r+1,t),o-1,i-1);return f+l*(d-f)+c*(u-f)+l*c*(f-d-u+h)}function Pt(a,e,n,t,s,r){let o=.5,i=0,l=n;for(let c=0;c<t;c++)i+=o*ie(a+c*.37*l,e-c*.61*l,l,s+c)*H(r,2*r,l),o*=.5,l*=.5;return i}function ze(a,e,n){return a<e?e:a>n?n:a}function it(a,e,n){return a+(e-a)*n}function H(a,e,n){const t=ze((n-a)/(e-a),0,1);return t*t*(3-2*t)}function J2(a,e,n){const t=Math.max(n-Math.abs(a-e),0)/n;return Math.min(a,e)-t*t*n*.25}const Ge=0,We=1,qe=2,Gr=[[We,8,24],[qe,16,2],[Ge,.6,16],[We,6.4,6],[qe,19,2.2],[Ge,.5,11],[We,5.5,5],[qe,17,2],[Ge,.5,9],[We,6.5,6],[qe,24,2.6],[Ge,.6,18],[We,5.4,5],[qe,17,2],[Ge,.5,10],[We,6.5,6],[qe,16,1.9],[Ge,.5,12],[We,5.5,5],[qe,19,2.2]],eh=[[Ge,.6,22],[We,7.4,6],[qe,17,2],[Ge,.5,12],[We,6.5,5],[qe,22,2.2],[Ge,.5,10],[We,6.5,5],[qe,26,2.5],[Ge,.5,11],[We,7.5,6],[qe,30,2.8],[Ge,.6,12],[We,8.4,6],[qe,34,3],[Ge,.6,12],[We,8,6],[qe,38,3.2],[Ge,.6,12],[We,9.4,6],[qe,45,3.5],[Ge,.6,13],[We,9.4,6],[qe,50,3.8],[Ge,.6,13],[We,10,6],[qe,60,4.2]],th=Gr.reduce((a,[,e])=>a+e,0),lt=[],ct=[],Ao=[];(function(){const e=Gr.reduce((r,[,,o])=>r+o,0),n=th/e;let t=0,s=0;lt.push(0),ct.push(0);for(const[r,o,i]of[...Gr,...eh]){const l=i*n,c=r===We?[[.4,.2],[.75,.55],[1,1]]:[[1,1]];for(const[f,d]of c)lt.push(Math.fround(t+l*f)),ct.push(Math.fround(s+o*d)),Ao.push(r);t+=l,s+=o}})();const as=lt.length;function nh(a){let e=0,n=as-2;for(;e<n;){const t=e+n+1>>1;lt[t]<=a?e=t:n=t-1}return e}function sh(a){let e=0,n=as-2;for(;e<n;){const t=e+n+1>>1;ct[t]<=a?e=t:n=t-1}return e}let wn=-1,As=0;function jr(a){if(a<=0)return wn=-1,a;const e=lt[as-1];if(a>=e)return wn=-1,ct[as-1]+(a-e);const n=nh(a),t=(a-lt[n])/(lt[n+1]-lt[n]);return wn=Ao[n],As=t,ct[n]+(ct[n+1]-ct[n])*t}function Wt(a){if(a<=0)return a;const e=ct[as-1];if(a>=e)return lt[as-1]+(a-e);const n=sh(a),t=(a-ct[n])/(ct[n+1]-ct[n]);return lt[n]+(lt[n+1]-lt[n])*t}const ah=a=>ct.some((e,n)=>n>0&&Ao[n-1]===0&&Math.abs(e-a)<1e-4);for(const[a,e]of[["the town's floor",oe-Se],["the plateau's top",B.topY-Se]])if(!ah(e))throw new Error(`strata: ${a}, ${e} m over the plain, is not a bench's top`);const Ue=Math.fround,zt=11,xl=31,R0=41,rh=51,wr=61,oh=71,ms=81,oa=91,yt=101,yl=111,br=121,gs=131,ih=141,lh=151,ch=161,vs=171,_n=Ue(Wt(oe-Se)),Kr=2.4,U0=.62,fh=3,dh=B.wander*.6,uh=700,Lo=48,St=[...ye.landings].sort((a,e)=>a[1]-e[1]).map(a=>[Ue(a[1]),Ue(a[2])]),wl=Math.hypot(ye.landings[0][0]-B.cx,ye.landings[0][1]-B.cz),It=fn.wedges.map(a=>({...a,w:(a.r1-a.r0)/a.steps,d0:[Ue(Math.cos(a.a0)),Ue(Math.sin(a.a0))],d1:[Ue(Math.cos(a.a1)),Ue(Math.sin(a.a1))],short:a.r1<B.r-30})),F0=[...It].filter(a=>a.a1<=Math.PI/2).sort((a,e)=>e.a1-a.a1)[0],D0=[...It].filter(a=>a.a0>=Math.PI/2).sort((a,e)=>a.a0-e.a0)[0],W0=[Ue(Math.cos(F0.a1)),Ue(Math.sin(F0.a1))],H0=[Ue(Math.cos(D0.a0)),Ue(Math.sin(D0.a0))];function hh(a,e,n,t){const s=a/n,r=e/t,o=a/(n*n),i=e/(t*t),l=Math.sqrt(s*s+r*r),c=Math.sqrt(o*o+i*i);return c<1e-9?-Math.min(n,t):l*(l-1)/c}function ph(a){const e=a.map(r=>Ue(r[0])),n=a.map(r=>Ue(r[1])),t=e.length,s=e.map((r,o)=>o===0||o===t-1?0:Ue(((n[o+1]-n[o])/(e[o+1]-e[o])+(n[o]-n[o-1])/(e[o]-e[o-1]))/2));return{t:e,v:n,m:s}}let ba=0;function bl(a,e){const{t:n,v:t,m:s}=a,r=n.length;if(e<=n[0])return ba=0,t[0];if(e>=n[r-1])return ba=0,t[r-1];let o=0;for(;o<r-2&&e>=n[o+1];)o++;const i=n[o+1]-n[o],l=(e-n[o])/i,c=l*l,f=c*l;return ba=(6*c-6*l)*(t[o]-t[o+1])/i+(3*c-4*l+1)*s[o]+(3*c-2*l)*s[o+1],(2*f-3*c+1)*t[o]+(f-2*c+l)*i*s[o]+(-2*f+3*c)*t[o+1]+(f-c)*i*s[o+1]}const _a=Te.map(a=>[Ue(Math.cos(a.tip*Math.PI/180)),Ue(Math.sin(a.tip*Math.PI/180))]),ia=[430,560],mh=_a.length*3;function To(a,e){const n=a-q.cx,t=e-q.cz;let s=0,r=-1/0;for(let i=0;i<_a.length;i++){const l=_a[i][0]*n+_a[i][1]*t;l>r&&(r=l,s=i)}const o=n*n+t*t;return s*3+(o<ia[0]*ia[0]?0:o<ia[1]*ia[1]?1:2)}function _l(a,e){const n=Array.from({length:mh},()=>[]);for(let s=0;s<a;s++){const r=new Set;for(const[o,i]of e(s))r.add(To(o,i));for(const o of r)n[o].push(s)}const t=[0];for(const s of n)t.push(t[t.length-1]+s.length);return{idx:n.flat(),off:t}}const kl=(a,e,n)=>[[a,e],...Array.from({length:24},(t,s)=>[a+n*Math.cos(s*Math.PI/12),e+n*Math.sin(s*Math.PI/12)])],Zr=Nt.flatMap((a,e)=>{const n=cs(a.pts),t=Ya.find(i=>i.ridge===e);let s=t?.along??0,r=t?t.width/2:0;if(a.kind==="trunk"){const[i,l]=a.pts,c=Math.hypot(l[0]-i[0],l[1]-i[1]),f=[(l[0]-i[0])/c,(l[1]-i[1])/c],d=fe.ring.r1+2-((i[0]-q.cx)*f[0]+(i[1]-q.cz)*f[1]),u=Math.max(s+r,d),h=Math.min(s-r,-10);s=(h+u)/2,r=(u-h)/2}let o=0;return a.pts.slice(0,-1).map((i,l)=>{const c=a.pts[l+1],f=Math.hypot(c[0]-i[0],c[1]-i[1]),d={ax:i[0],az:i[1],bx:c[0],bz:c[1],len:f,s0:o,L:n,hw0:a.hw[0],hw1:a.hw[1],c0:a.crest[0],c1:a.crest[1],cut:s,cutHalf:r};return o+=f,d})}),zl=Us(0),gh=Us(1)-zl,Yr=(a,e)=>Math.min(1.15*a*(1+e),zl+gh*a-.5),_r=_l(Zr.length,a=>{const e=Zr[a],n=Yr(Math.max(e.hw0,e.hw1),.25)+2,t=Math.ceil(e.len/2),s=[];for(let r=0;r<=t;r++)s.push(...kl(e.ax+(e.bx-e.ax)*r/t,e.az+(e.bz-e.az)*r/t,n));return s}),vh=Wt(oe-Se+6.5)-_n;function xh(a,e,n){const t=To(a,e);let s=0,r=0,o=0,i=!1,l=0;for(let c=_r.off[t];c<_r.off[t+1];c++){const f=Zr[_r.idx[c]],d=f.bx-f.ax,u=f.bz-f.az,h=ze(((a-f.ax)*d+(e-f.az)*u)/(f.len*f.len),0,1),p=f.ax+d*h-a,m=f.az+u*h-e,g=Math.sqrt(p*p+m*m);if(g>=Yr(Math.max(f.hw0,f.hw1),.25))continue;if(!i){i=!0;const L=H(n,2*n,30);s=.17*ze(ie(a,e,90,gs)/.45,-1,1)+.08*L*ze(ie(a,e,30,gs+3)/.45,-1,1),r=.17*ze(ie(a,e,60,gs+1)/.45,-1,1)+.08*L*ze(ie(a,e,24,gs+4)/.45,-1,1),o=Pt(a,e,26,2,gs+2,n)}const v=f.s0+h*f.len,y=v/f.L,w=Yr(f.hw0+(f.hw1-f.hw0)*y,s);if(g>=w)continue;const b=g/w,x=H(1,.62,b),M=H(0,1,ze(1-b/.56,0,1)),z=(f.c0+(f.c1-f.c0)*y)*(1+r),A=Wt(oe-Se+z)-_n,_=Math.min(A,vh),k=ze(x+2*o*x*(1-x),0,1)*_+ze(M+1.5*o*M*(1-M),0,1)*(A-_),S=f.cutHalf>0?H(f.cutHalf,f.cutHalf+6,Math.abs(v-f.cut)):1;l=Math.max(l,k*S)}return l}const Ml=1.5,Ls=_o.map(a=>({x:a.x,z:a.z,rx:a.rx,rz:a.rz,c:Ue(Math.cos(a.rot)),s:Ue(Math.sin(a.rot)),R:Math.max(a.rx,a.rz)})),kr=_l(Ls.length,a=>kl(Ls[a].x,Ls[a].z,Ls[a].R+2));function yh(a,e){const n=To(a,e);let t=0;for(let s=kr.off[n];s<kr.off[n+1];s++){const r=Ls[kr.idx[s]],o=a-r.x,i=e-r.z;if(Math.abs(o)>r.R||Math.abs(i)>r.R)continue;const l=hh(r.c*o+r.s*i,-r.s*o+r.c*i,r.rx,r.rz);l<0&&(t=Math.min(t,-2.4*H(0,Ml,-l)))}return t}const pn={x0:we.canal[0][0],z:we.canal[0][1],half:we.width/2,bed:we.bed},ge={x:q.cx,z:Le.z,half:7,ends:[782,796,812,we.plain.path[0][0]],levels:we.cascade,basin:.6,sill:1.5,poolBed:we.plain.level-2,wall:{over:4,out:3,w:5}};function wh(a,e){const n=a-ge.x,t=Math.abs(e-pn.z);return n<pn.x0-1||n>ge.ends[0]||t>pn.half?0:pn.bed*H(0,Ml,Math.min(pn.half-t,n-pn.x0))}function bh(a){const[e,n,t,s]=ge.ends,r=ge.levels,o=ge.basin,i=ge.sill;let l=pn.bed;return l=it(l,r[1]-o,H(e,e+.5,a)),l=it(l,r[2]-o,H(n,n+.5,a)),l=it(l,ge.poolBed,H(t,t+.5,a)),l+=o*(H(n-i,n,a)*(1-H(n,n+.5,a))+H(t-i,t,a)*(1-H(t,t+.5,a))),it(l,we.plain.bed,H(s-4,s,a))}function _h(a,e){const n=a-ge.x,t=Math.abs(e-ge.z),s=ge.wall,[r,o,i]=ge.ends,l=ge.levels;if(n<r-10||n>i+s.out+10||t>ge.half+s.w+45)return-1e9;let c=oe;return c=it(c,l[1]+s.over,H(r+s.out,r+s.out+.5,n)),c=it(c,l[2]+s.over,H(o+s.out,o+s.out+.5,n)),c=it(c,Se,H(i+s.out,i+s.out+.5,n)),Wt(c-Se)-Kr*Math.max(t-ge.half-s.w,0)}const Sl=ph(we.plain.path);function rs(a,e){const n=Sl,t=n.t.length,s=bl(n,a),r=ba;return Math.abs(e-s)/Math.sqrt(1+r*r)+Math.max(n.t[0]-a,a-n.t[t-1],0)}function kh(a=10){const e=Sl,n=[];for(let t=e.t[0];t<e.t[e.t.length-1];t+=a)n.push([t,bl(e,t)]);return n.push([e.t[e.t.length-1],e.v[e.v.length-1]]),n}function zh(a){const e=we.plain;return e.bed+(Se-e.bed)*H(e.halfWidth-3,e.halfWidth+6,a)+Math.max(a-e.halfWidth-6,0)*3}let Al=5;function Ll(a,e){const n=a+e/2,t=Math.floor(n);return t-1+Math.min((n-t)/e,1)}function Mh(a,e){const n=(e.r1-e.r0)/e.steps;return B.topY-e.drop*ze(Ll((a-e.r0)/n,.5/n),0,e.steps-1)}function Sh(a,e){const n=a-B.cx,t=e-B.cz,s=Math.sqrt(n*n+t*t),r=B.topY;let o=r,i=r,l=0;for(let c=0;c<It.length;c++){const f=It[c],d=f.d0[0]*t-f.d0[1]*n,u=n*f.d1[1]-t*f.d1[0],h=Math.min(d,u),p=(s-f.r0)/f.w,m=r-f.drop*ze(p,0,f.steps);let g=1-H(.17*s,.22*s+.01,-h);f.short&&(g*=1-H(f.r1,f.r1+.5,s)),o=Math.min(o,it(r,m,g));let v=ze(h/.5+.5,0,1)*ze((s-f.r0)/.5+.5,0,1);f.short&&(v*=ze((f.r1-s)/.5+.5,0,1)),v>0&&(l=v,i=Mh(s,f))}return Al=l>.5?4:o<r-.05?3:5,Math.max(it(o,i,l),oe)}function Ah(a,e){const n=a-B.cx,t=e-B.cz,s=Math.sqrt(n*n+t*t);let r=0;for(let o=0;o<It.length;o++){const i=It[o];i.short&&(r=Math.max(r,H(8,40,Math.min(i.d0[0]*t-i.d0[1]*n,n*i.d1[1]-t*i.d1[0]))))}return s-B.r+dh*r*H(-.4,.4,ie(a,e,120,ih))}const Lh=62,Th=1.2,Ch=6;let Oa=5;function Nh(a,e,n,t){const s=a-B.cx,r=e-B.cz,o=Math.sqrt(s*s+r*r);let i=0;for(let A=0;A<It.length;A++){const _=It[A];if(!_.short)continue;const k=Math.min(_.d0[0]*r-_.d0[1]*s,s*_.d1[1]-r*_.d1[0]);i=Math.max(i,H(20,34,k)*H(_.r1+4,_.r1+18,o))}if(Oa=5,i<=0)return n;const l=Lh,c=Math.floor(a/l),f=Math.floor(e/l);let d=1e9,u=1e9,h=0,p=0,m=0,g=0;for(let A=-1;A<=1;A++)for(let _=-1;_<=1;_++){const k=c+_,S=f+A,L=(k+.15+.7*Ce(k,S,vs))*l,T=(S+.15+.7*Ce(k,S,vs+1))*l,P=a-L,R=e-T,O=Math.sqrt(P*P+R*R);O<d?(u=d,d=O,h=L,p=T,m=k,g=S):O<u&&(u=O)}const v=Th*Math.floor(Ce(m,g,vs+2)*3),y=(Ce(m,g,vs+3)-.5)*.028,w=(Ce(m,g,vs+4)-.5)*.028,b=n-i*(v-y*(a-h)-w*(e-p)),x=3+3*H(-.4,.4,ie(a,e,90,rh)),M=u-d;M<.8*x&&i>.5&&(Oa=9);const z=1-H(.45*x,x,M);return it(b,B.topY-Ch,z*i*(1-H(1.5,3,t)))}let Ts=0,Xr=-1,Qr=!1;function Ph(a,e,n,t){const s=a-B.cx,r=e-B.cz;if(Qr=!1,s*s+r*r>(B.r+21)*(B.r+21))return Ts=0,-1e9;const o=Ah(a,e);if(Qr=o<=0,o>20)return Ts=0,-1e9;const i=Nh(a,e,Sh(a,e),t);if(o<=0)return Ts=Oa!==5?Oa:Al,Xr=-1,i;Ts=0;const l=Math.max(o+n*H(.5,8,o),.75*o),c=Math.max(jr(Wt(i-Se)-fh*l)+Se,oe);return Xr=wn,c}function Ih(a){const e=St.length;if(a<=St[0][0])return St[0][1];if(a>=St[e-1][0])return St[e-1][1];let n=0;for(;n<e-2&&a>=St[n+1][0];)n++;const[t,s]=St[n],[r,o]=St[n+1];return s+(a-t)/(r-t)*(o-s)}const Eh=.3,Oh=11;function Rh(a,e){let n=1e9;for(let t=0;t<ye.landings.length-1;t++){const s=ye.landings[t],r=ye.landings[t+1],o=r[0]-s[0],i=r[1]-s[1],l=Math.sqrt(o*o+i*i),c=((a-s[0])*o+(e-s[1])*i)/(l*l),f=ze(c,0,1),d=Math.abs((a-s[0])*i-(e-s[1])*o)/l,u=Math.max(-c,c-1,0)*l;n=Math.min(n,s[2]+(r[2]-s[2])*f+(Math.max(d-(ye.width/2+2),0)+u)*4)}for(let t=0;t<ye.landings.length;t++){const s=ye.landings[t],r=a-s[0],o=e-s[1];n=Math.min(n,s[2]+Math.max(Math.sqrt(r*r+o*o)-Oh,0)*4)}return Math.max(n-Eh,oe)}let Jr=!1;function Uh(a,e,n){Jr=!1;const t=a-B.cx,s=e-B.cz,r=Math.sqrt(t*t+s*s),o=Math.min(W0[0]*s-W0[1]*t,t*H0[1]-s*H0[0],wl-r);let i=1e9;for(let m=0;m<ye.landings.length-1;m++){const g=ye.landings[m],v=ye.landings[m+1],y=v[0]-g[0],w=v[1]-g[1],b=ze(((a-g[0])*y+(e-g[1])*w)/(y*y+w*w),0,1),x=a-g[0]-y*b,M=e-g[1]-w*b;i=Math.min(i,Math.sqrt(x*x+M*M))}const l=ye.width/2+2-i,c=Math.min(Math.max(o,l),e-(St[0][0]-8));if(c<-200)return n;const f=Rh(a,e),d=2+5*H(0,20,-l)+1.5*ie(a,e,23,lh),u=Math.max(3*Ll((Ih(e)-d)/3,.2),oe),h=it(f,Math.min(u,f),H(0,4,-l)),p=Math.max(-c,0);return Jr=c>=0,ze(n,h-p*.7,h+p*120)}let Co=0,No=0,Po=0,eo=!1;function Io(a,e,n){eo||(eo=!0,Fh(a,e,n))}function Fh(a,e,n){const t=H(n,2*n,130),s=H(n,2*n,16);Co=95*ie(a,e,520,zt)+26*t*ie(a,e,130,zt+2)+1.8*s*ie(a,e,16,zt+4),No=95*ie(a,e,520,zt+1)+26*t*ie(a,e,130,zt+3)+1.8*s*ie(a,e,16,zt+5);const r=H(n,2*n,30);Po=26*t*ie(a,e,85,zt+6)+9*r*ie(a,e,28,zt+8)+1.8*s*ie(a,e,16,zt+7)}function Dh(a,e){return H(620,680,a-q.cx)*(1-H(40,80,Math.abs(e-q.cz)))}const un={cx:Le.x-20,cz:Le.z,hx:40,hz:27,r:6};function Wh(a,e){const n=Math.abs(a-un.cx)-un.hx+un.r,t=Math.abs(e-un.cz)-un.hz+un.r,s=Math.max(n,0),r=Math.max(t,0);return Math.sqrt(s*s+r*r)+Math.min(Math.max(n,t),0)-un.r}function Hh(a,e,n){const t=H(n,2*n,40),s=.75*H(-.4,.4,ie(a,e,140,R0))+.25*t*H(-.35,.35,ie(a,e,40,R0+1));return q.wander*s*(1-Dh(a,e))}function q0(a,e,n,t){if(n>=Kt.w)return 0;const s=Le.width/2+2*Le.towerR,r=H(Le.x-60,Le.x-30,a)*(1-H(s+4,s+20,Math.abs(e-Le.z)));if(r>=1)return 0;const o=Kt.crest[0]+(Kt.crest[1]-Kt.crest[0])*H(-.4,.4,ie(a,e,260,wr)),i=6+4*H(-.4,.4,ie(a,e,190,wr+1)),l=Wt(oe-Se+o)-_n,c=n<i?U0+(1-U0)*H(0,i,n):1-H(i,Kt.w,n),f=H(t,2*t,35);return l*c*(1+.18*f*ie(a,e,35,wr+2))*(1-r)}let Yn=9;function qh(a,e,n,t,s,r){if(s<=0)return Yn=9,_n+q0(a,e,-s,r);const o=_n+q0(a,e,0,r),i=Math.max(s+Po*H(.5,8,s),.5*s);let l=ze(Kr*i/o,0,1);Yn=1-Kr*i/o;const c=4*l*(1-l),f=Math.abs(Pt(n,t,150,2,ch,r));return l=ze(l+c*(.3*(1-H(.015,.09,f))-.1*H(.18,.4,f)),0,1),o*(1-l)}function Bh(a,e){const n=Math.sqrt(a*a+e*e);return n<2e3?0:H(2800,6e3,n+900*ie(a,e,5e3,oh+11))}function $h(a,e,n,t,s,r){Yn=9;let o=0;return t>0&&(o=Math.max(t*40*Pt(a,e,9e3,2,xl+5,s),Gh(a,e,t,s),0)),n<110&&(n>0&&Io(a,e,s),o=Math.max(o,qh(a,e,a+Co,e+No,n,s),_h(a,e))),n>150&&(o=Math.max(o,Vh(a,e,s))),r<3&&n>140&&n<640&&(o+=jh(a,e,r)),o}function Vh(a,e,n){const t=uh,s=Math.floor(a/t),r=Math.floor(e/t);if(Ce(s,r,ms)>.18)return-1e9;const o=(s+.2+.6*Ce(s,r,ms+1))*t,i=(r+.2+.6*Ce(s,r,ms+2))*t,l=20+50*Ce(s,r,ms+3);if(Math.abs(a-o)>l+40||Math.abs(e-i)>l+40)return-1e9;Io(a,e,n);const c=a+.35*Co-o,f=e+.35*No-i,d=Math.sqrt(c*c+f*f);if(d>l)return-1e9;const u=H(l+250,l+290,et(o,i))*H(l+120,l+160,rs(o,i));if(u<=0)return-1e9;const h=Ce(s,r,ms+4);return Wt(10+35*h*h)*(1-H(l*.5,l,d))*u}function Gh(a,e,n,t){const s=a+900*ie(a,e,3e3,oa+7),r=e+900*ie(a,e,3e3,oa+8),o=(Pt(s,r,4200,3,oa,t)-.1)*5200;if(o<=0)return-1e9;const i=110+290*ze(.5+Pt(a,e,16e3,2,oa+3,t),0,1);return Wt(i)*H(0,260,o)*n}function Tl(a,e){const n=Lo;if(Ce(a,e,yt)>.38)return null;const t=(a+.2+.6*Ce(a,e,yt+1))*n,s=(e+.2+.6*Ce(a,e,yt+2))*n,r=et(t,s)-40,o=H(.1,.14,Pt(t,s,340,2,yt+5,.001))*H(150,180,r)*(1-H(520,550,r))*(1-H(1250,1350,Math.max(Math.abs(t-q.cx),Math.abs(s-q.cz))))*H(50,80,rs(t,s));if(o<=0)return null;const i=Ce(a,e,yt+4);return{x:t,z:s,r:6+8*Ce(a,e,yt+3),height:(10+24*i*i)*o}}function jh(a,e,n){const t=Lo,s=Math.floor(a/t),r=Math.floor(e/t);let o=0;for(let i=-1;i<=1;i++)for(let l=-1;l<=1;l++){const c=s+l,f=r+i;if(Ce(c,f,yt)>.38)continue;const d=(c+.2+.6*Ce(c,f,yt+1))*t,u=(f+.2+.6*Ce(c,f,yt+2))*t,h=6+8*Ce(c,f,yt+3),p=a-d,m=e-u,g=Math.sqrt(p*p+m*m);if(g>h*1.9)continue;const v=Tl(c,f);if(!v)continue;const y=H(2*n,4*n,h),w=Math.min(1-H(.62,1,g/h)+.35*(1-H(1,1.9,g/h)),1);o=Math.max(o,Wt(v.height)*w*y)}return o}function Kh(a,e,n){const t=H(-.12,.12,Pt(a,e,14e3,2,br,n));if(t<=0)return 0;const s=(a*.92+e*.38)/170+2.2*ie(a,e,700,br+3)+.6*ie(a,e,230,br+4),r=s-Math.floor(s),o=H(0,.72,r)*(1-H(.72,1,r));return t*4*o*H(n,2*n,170)}const re={kind:-1,along:0,zone:0,river:0,u:9,prom:!1},B0=655;function xt(a,e,n){const t=3*n;eo=!1;const s=et(a,e),r=J2(s>-34&&s<400?s-Hh(a,e,t):s,Wh(a,e),12),o=Bh(a,e),i=$h(a,e,r,o,t,n);let l=jr(i)+Se;re.kind=wn,re.along=As,re.u=Yn,re.prom=!1,re.zone=r>0?0:-r<Kt.w?8:1;const c=a-ge.x,f=c>ge.ends[2]&&c<6600&&Math.abs(e-ge.z)<700,d=f?rs(a,e):B0;if(re.river=Math.min(d,B0),r>0){const w=H(-.35,0,Yn)*(1-H(0,.12,Yn));w>0&&(l+=2.6*w*(.55+.45*ie(a,e,45,yl)));const b=wn===0?H(0,.15,As)*(1-H(.85,1,As))*o:0,x=Math.max(b,1-H(0,10,i))*H(40,100,r),M=H(40,90,d-we.plain.halfWidth);x>0&&(l+=x*(1.6*Pt(a,e,1100,3,xl,t)+H(190,340,r)*M*Kh(a,e,t)))}const u=a-B.cx,h=e-B.cz;u*u+h*h<(B.r+21)*(B.r+21)&&Io(a,e,t);const p=Ph(a,e,Po,n);(p>l||Qr)&&(l=p,re.zone=Ts,re.kind=Xr,re.prom=!0),Math.abs(a-B.cx)<120&&e-B.cz>60&&e-B.cz<wl+30&&(l=Uh(a,e,l),Jr&&(re.zone=2));const m=a-B.cx,g=e-B.cz,v=m*m+g*g>(B.foot-2)*(B.foot-2);if(-r>=Kt.w&&m*m+g*g>B.foot*B.foot&&(l=oe,re.zone=1,re.kind=0),r<0&&v){const w=_n+xh(a,e,t);w>i&&w>_n&&(l=jr(w)+Se,re.zone=7,re.kind=wn,re.along=As);const b=Math.min(yh(a,e),wh(a,e));b<0&&(l=oe+b,re.zone=b<-.05?6:re.zone,re.kind=0)}const y=Math.abs(e-ge.z);if(c>ge.ends[0]&&c<ge.ends[3]&&y<ge.half&&(l=it(bh(c),l,H(ge.half-1,ge.half,y)),y<ge.half-.5&&(re.zone=6,re.kind=0)),f){const w=zh(d);w<l&&(l=w,d<we.plain.halfWidth&&(re.zone=6,re.kind=-1))}return l}function to(a,e,n=.5){return xt(a,e,n)}const $0=we.plain.halfWidth;function Zh(a,e,n=.5){const t=xt(a-n,e,n),s=xt(a+n,e,n),r=xt(a,e-n,n),o=xt(a,e+n,n),i=Math.max(Math.round(12/n),1)*n,l=(xt(a-i,e,n)+xt(a+i,e,n)+xt(a,e-i,n)+xt(a,e+i,n))/4,c=xt(a,e,n),f=(s-t)/(2*n),d=(o-r)/(2*n),u=Math.sqrt(f*f+d*d),h=H(.5,2.5,u),p=ze((l-c)/3,-1,1),m=1-H(.12,.6,u),g=re.kind===1?H(.1,.5,u)*(1-h):0,v=re.kind===-1?.62:re.kind===0?.2:.08;let y=ze(m*(v+.55*Pt(a,e,140,3,yl+1,.001))+p*.5-g*.3,0,1);const w=re.zone;w===4||w===6?y=0:(w===5||w===7||w===8||w===9)&&(y=Math.min(y,.15));const b=1-H($0,$0+70,re.river);return{h:c,sand:y,rock:1-Math.max(y,g*.6),cliff:h,river:re.river,damp:b,talus:g,zone:w,garden:w===4}}function Yh(a,e,n,t){const s=Lo,r=[];for(let o=Math.floor(e/s);o<=Math.floor(t/s);o++)for(let i=Math.floor(a/s);i<=Math.floor(n/s);i++){const l=Tl(i,o);if(!l||l.height<4||l.x<a||l.x>n||l.z<e||l.z>t)continue;let c=1/0;for(let f=0;f<8;f++)c=Math.min(c,to(l.x+Math.cos(f*.785)*l.r*2,l.z+Math.sin(f*.785)*l.r*2));r.push({...l,base:c,top:to(l.x,l.z)})}return r}ye.landings.map(([a,e,n])=>[a,e,n]),It.map(a=>({d0:a.d0,d1:a.d1,r0:a.r0,r1:a.r1,steps:a.steps,drop:a.drop,w:a.w,short:a.short?1:0}));const vt=Q.phone?2048:3072,er=Q.phone?[{half:512,px:vt,cx:0,cz:0},{half:1536,px:vt,cx:0,cz:0},{half:4096,px:vt,cx:0,cz:0},{half:16384,px:vt,cx:0,cz:0},{half:65536,px:vt,cx:0,cz:0}]:[{half:768,px:vt,cx:0,cz:0},{half:1536,px:vt,cx:0,cz:0},{half:6144,px:vt,cx:0,cz:0},{half:24576,px:vt,cx:0,cz:0},{half:65536,px:vt,cx:0,cz:0}],Cl=[{half:448,px:1536,cx:0,cz:0},{half:1536,px:1536,cx:0,cz:0},{half:6144,px:1536,cx:0,cz:0},{half:24576,px:1536,cx:0,cz:0},{half:65536,px:1536,cx:0,cz:0}],no=2;function Xh(a){return 2*a.half/a.px}const Nl=new Float32Array([1,0,.707106769,.707106769,612323426e-25,1,-.707106769,.707106769,-1,122464685e-24,-.707106769,-.707106769,-183697015e-24,-1,.707106769,-.707106769,289.789978,130.941833,394.278107,171.594772,112.117935,0,228.437759,5.22618341,20,14,14,9,15.2261829,394.278107,171.594772,504.438232,208.94516,116.319817,112.117935,228.437759,5.22618341,20,14,14,9,15.2261829,108.931442,298.760681,153.427277,401.696503,112.141258,0,228.923523,5.27086592,20,14,14,9,15.2708654,153.427277,401.696503,208.94516,504.438232,116.782272,112.141258,228.923523,5.27086592,20,14,14,9,15.2708654,-113.511887,297.050598,-164.773193,397.177277,112.485893,0,228.486206,5.92924356,20,14,14,9,15.9292431,-164.773193,397.177277,-208.94516,504.438232,116.000305,112.485893,228.486206,5.92924356,20,14,14,9,15.9292431,-296.604553,114.672295,-397.911835,162.991318,112.240334,0,228.255966,5.46049547,20,14,14,9,15.4604959,-397.911835,162.991318,-504.438232,208.94516,116.015633,112.240334,228.255966,5.46049547,20,14,14,9,15.4604959,-289.596191,-131.369858,-392.81076,-174.927704,112.02916,0,228.724808,5.05596018,20,14,14,9,15.0559607,-392.81076,-174.927704,-504.438232,-208.94516,116.695656,112.02916,228.724808,5.05596018,20,14,14,9,15.0559607,-121.880173,-293.716217,-160.700928,-398.842346,112.064934,0,228.159714,5.12459278,20,14,14,9,15.1245928,-160.700928,-398.842346,-208.94516,-504.438232,116.094772,112.064934,228.159714,5.12459278,20,14,14,9,15.1245928,131.125931,-289.706726,163.876892,-397.547943,112.704712,0,228.707642,6.34543467,20,14,14,9,16.3454342,163.876892,-397.547943,208.94516,-504.438232,116.002937,112.704712,228.707642,6.34543467,20,14,14,9,16.3454342,296.844574,-114.049561,396.2836,-166.911072,112.616432,0,228.652145,6.17769909,20,14,14,9,16.1777,396.2836,-166.911072,504.438232,-208.94516,116.035713,112.616432,228.652145,6.17769909,20,14,14,9,16.1777,433.578308,-181.405579,523.577148,-124.772758,106.334724,0,178.73732,64.3454361,12,7,9,4,6,523.577148,-124.772758,589.272888,-94.3391113,72.4025955,106.334724,178.73732,64.3454361,12,7,9,4,6,579.542053,-98.8469315,606.18988,-119.963158,34,0,34,0,7,4,5,2,0,432.264374,184.474213,521.555664,127.323586,106.014748,0,179.319122,64.5548859,12,7,9,4,6,521.555664,127.323586,587.144165,94.5870438,73.3043747,106.014748,179.319122,64.5548859,12,7,9,4,6,577.517456,99.3919067,604.76886,119.72319,34,0,34,0,7,4,5,2,0,384.948822,167.965042,422.491058,279.967163,118.126595,0,236.638458,85.1898422,12,7,9,4,6,422.491058,279.967163,448.689911,395.546936,118.511864,118.126595,236.638458,85.1898422,12,7,9,4,6,428.811127,307.849091,475.095306,326.764069,50,0,50,0,7,4,5,2,0,149.454437,392.505798,284.092102,421.93457,137.81636,0,253.875473,91.3951721,12,7,9,4,6,284.092102,421.93457,395.43631,454.678802,116.05912,137.81636,253.875473,91.3951721,12,7,9,4,6,302.882813,427.460571,318.841034,474.84552,50,0,50,0,7,4,5,2,0,172.571381,437.124664,136.035538,502.441742,74.8410873,0,140.194366,50.4699707,12,7,9,4,6,136.035538,502.441742,101.830421,558.128906,65.3532791,74.8410873,140.194366,50.4699707,12,7,9,4,6,106.232979,550.961365,124.094078,579.892029,34,0,34,0,7,4,5,2,0,-180.004898,434.163818,-136.212997,497.118439,76.6877747,0,151.048462,54.377449,12,7,9,4,6,-136.212997,497.118439,-100.650764,562.424194,74.3606949,76.6877747,151.048462,54.377449,12,7,9,4,6,-104.985008,554.464844,-124.330513,582.424683,34,0,34,0,7,4,5,2,0,-160.196289,388.237396,-282.904297,424.644745,127.99511,0,243.622147,87.7039719,12,7,9,4,6,-282.904297,424.644745,-396.129791,448.088226,115.627037,127.99511,243.622147,87.7039719,12,7,9,4,6,-305.476166,429.318298,-325.255127,475.239868,50,0,50,0,7,4,5,2,0,-388.866547,158.677124,-427.829529,283.653687,130.909332,0,247.462479,89.0864944,12,7,9,4,6,-427.829529,283.653687,-449.591827,398.157104,116.553139,130.909332,247.462479,89.0864944,12,7,9,4,6,-432.033875,305.775085,-477.625977,326.302124,50,0,50,0,7,4,5,2,0,-434.645081,178.837463,-501.356323,143.983337,75.2675323,0,124.258789,44.7331657,12,7,9,4,6,-501.356323,143.983337,-545.992981,123.791473,48.9912567,75.2675323,124.258789,44.7331657,12,7,9,4,6,-539.200134,126.864288,-565.656738,148.219604,34,0,34,0,7,4,5,2,0,-431.303009,-186.657852,-501.636047,-143.20462,82.6735764,0,133.167801,47.9404068,12,7,9,4,6,-501.636047,-143.20462,-545.346191,-117.924446,50.4942207,82.6735764,133.167801,47.9404068,12,7,9,4,6,-538.429626,-121.924713,-566.877441,-140.545181,34,0,34,0,7,4,5,2,0,-383.595184,-171.038605,-428.115784,-282.185425,119.731796,0,234.392136,84.3811722,12,7,9,4,6,-428.115784,-282.185425,-455.166504,-393.609192,114.660339,119.731796,234.392136,84.3811722,12,7,9,4,6,-434.15332,-307.054382,-480.720703,-325.260925,50,0,50,0,7,4,5,2,0,-157.234787,-389.456085,-287.540741,-424.781555,135.009384,0,246.522568,88.7481232,12,7,9,4,6,-287.540741,-424.781555,-396.131409,-450.144165,111.513191,135.009384,246.522568,88.7481232,12,7,9,4,6,-304.907959,-428.83786,-323.519745,-475.244781,50,0,50,0,7,4,5,2,0,-157.234787,-389.456085,-97.9909439,-498.003082,123.66198,0,242.399155,87.2636948,12,7,9,4,6,-97.9909439,-498.003082,-43.3190765,-603.404724,118.737175,123.66198,242.399155,87.2636948,12,7,9,4,6,-85.7313843,-521.638245,-108.883972,-565.954773,50,0,50,0,7,4,5,2,0,160.952698,-387.91925,103.213509,-498.596191,124.832672,0,248.447891,89.4412384,12,7,9,4,6,103.213509,-498.596191,37.7232666,-603.437744,123.615219,124.832672,248.447891,89.4412384,12,7,9,4,6,87.7409515,-523.365784,107.284462,-569.388062,50,0,50,0,7,4,5,2,0,160.952698,-387.91925,279.70578,-425.580322,124.581902,0,245.482742,88.3737869,12,7,9,4,6,279.70578,-425.580322,396.884918,-455.347107,120.900833,124.581902,245.482742,88.3737869,12,7,9,4,6,306.473053,-432.379944,324.184937,-479.137695,50,0,50,0,7,4,5,2,0,387.405121,-162.191299,424.610596,-278.970428,122.562683,0,244.819717,88.1350937,12,7,9,4,6,424.610596,-278.970428,452.131958,-398.089508,122.257034,122.562683,244.819717,88.1350937,12,7,9,4,6,431.189575,-307.445831,477.551819,-326.168579,50,0,50,0,7,4,5,2,0,0,1,14,15,22,61,0,1,14,15,16,17,19,20,22,61,1,15,17,18,20,21,0,1,2,3,22,25,0,1,2,3,19,22,23,24,25,26,27,28,1,3,23,24,26,27,2,3,4,5,25,34,2,3,4,5,25,28,29,30,31,32,33,34,3,5,29,30,32,33,4,5,6,7,34,37,4,5,6,7,31,34,35,36,37,38,39,40,5,7,35,36,38,39,6,7,8,9,37,46,6,7,8,9,37,40,41,42,43,44,45,46,7,9,41,42,44,45,8,9,10,11,46,49,52,8,9,10,11,43,46,47,48,49,50,51,52,9,11,47,48,50,51,10,11,12,13,49,52,55,58,10,11,12,13,49,52,53,54,55,56,57,58,11,13,53,54,56,57,12,13,14,15,55,58,61,12,13,14,15,16,55,58,59,60,61,62,63,13,15,59,60,62,63,0,6,16,22,28,40,46,52,64,70,76,88,94,100,112,118,125,137,143,151,163,169,176,188,194,442.171417,-130.905319,13,9,.910532832,-.41343677,13,0,602.537903,-66.9082489,11,8,.97464633,.223750979,11,0,445.082306,133.689987,13,9,.97131151,-.237810835,13,0,603.060364,67.4242783,11,8,.999989092,.00467289845,11,0,237.587875,449.71991,13.5051975,9.68326187,.827343106,.561696887,13.5051975,0,479.418396,434.163574,10.2935524,7.65810013,.611058414,.791585505,10.2935524,0,124.246506,450.988983,13,9,-.496908277,.867803037,13,0,82.4444504,587.500183,10,7,-.387359232,.921928883,10,0,-130.998276,433.760223,13,9,.0377260447,.999288142,13,0,-82.4423904,587.503479,10,7,.448668629,.893698215,10,0,-237.587875,449.71991,12.8434696,8.3884058,-.920201421,.39144522,12.8434696,0,-354.509277,470.224335,11.3170042,7.30392647,-.877528489,.479524553,11.3170042,0,-449.71991,237.587875,12.3810816,9.23132992,-.431003392,.902350307,12.3810816,0,-473.640015,363.814148,10.7321491,7.8575449,-.319570512,.947562516,10.7321491,0,-479.418396,434.163574,9.26947212,6.1320262,-.471984982,.881606579,9.26947212,0,-447.581177,131.492538,13,9,-.999713719,-.0239263475,13,0,-603.856506,68.9382553,10,7,-.977030396,.213100031,10,0,-432.350708,-140.753998,13,9,-.888493598,-.458888948,13,0,-608.931396,-61.9856186,10,7,-.993959963,-.109743208,10,0,-646,-32,10,7,-.903286576,-.42903766,10,0,-229.742172,-448.156281,12.9296503,8.66735172,-.293652117,-.955912352,12.9296503,0,-434.163574,-479.418396,9.45480442,7.86948013,-.414378643,-.910104573,9.45480442,0,-32,-646,9.80869198,6.68731546,-.427127331,-.904191494,9.80869198,0,237.587875,-449.71991,14.3535719,9.9388113,.908051491,-.418858528,14.3535719,0,449.71991,-237.587875,12.4376764,8.1251812,.798342884,-.60220319,12.4376764,0,479.418396,-434.163574,9.7212019,6.65245628,.292536706,-.956254303,9.7212019,0,358.568176,82.7819901,10.7805119,6.71981335,.872616351,.488406271,10.7805119,0,312.081696,195.010284,9.76359558,7.54810858,.364233822,.931307554,9.76359558,0,195.010284,312.081696,9.96550465,7.15995026,.594256401,.804275632,9.96550465,0,82.7819901,358.568176,10.9623337,6.94973278,-.127352834,.991857469,10.9623337,0,-82.7819901,358.568176,9.25508976,7.29610825,.145120502,.989413977,9.25508976,0,-195.010284,312.081696,10.1224346,7.6523118,-.698159575,.715942204,10.1224346,0,-312.081696,195.010284,9.44109726,6.98598099,-.446422219,.894822419,9.44109726,0,-358.568176,82.7819901,9.00296593,7.46332788,-.899409771,-.437106431,9.00296593,0,-358.568176,-82.7819901,10.9223394,7.39856958,-.940532207,-.339704484,10.9223394,0,-312.081696,-195.010284,9.16342831,6.97410107,-.938583195,-.345053017,9.16342831,0,-195.010284,-312.081696,10.7479305,7.63536358,-.362227708,-.932089627,10.7479305,0,-82.7819901,-358.568176,9.0010004,7.54195166,-.250636339,-.968081295,9.0010004,0,82.7819901,-358.568176,10.1763964,7.89025879,-.330503464,-.943804801,10.1763964,0,195.010284,-312.081696,10.7146349,6.59651852,.366253227,-.93051523,10.7146349,0,312.081696,-195.010284,9.61774635,6.99019432,.627720296,-.778438985,9.61774635,0,358.568176,-82.7819901,9.03411102,7.83604908,.94655329,-.322547376,9.03411102,0,645,0,45,18,1,0,45,0,26,41,0,2,1,3,42,27,28,4,5,29,30,6,8,7,9,31,32,10,12,11,13,14,33,34,15,17,16,18,19,35,36,20,21,37,38,22,39,40,23,24,25,0,2,4,7,9,10,11,13,15,17,19,21,24,26,28,31,33,34,35,37,37,38,40,42,43,830,1150,1600,2300,3200,4400,6e3,0,25,-15,40,0,60,20,0,-.00538194459,-.00515873032,.0170634929,.00277777785,.0125000002,0,0,11.359026,21.2981739,28.3975658,30.7640305,49.6957397,52.5354958,55.0202827,56.7951317,59.398243,72.4137955,74.7802582,76.850914,78.3299561,80.6964188,91.3455048,94.185257,96.6700439,98.4448929,101.521301,122.819473,125.185936,127.256592,128.735626,131.102097,142.934418,145.77417,148.258957,150.033813,152.281952,166.480728,168.847198,170.917847,172.396896,175,201.031097,203.870865,206.355652,208.130493,210.496964,224.69574,227.06221,229.132858,230.611893,233.215012,245.047333,247.413788,249.484451,250.963486,253.92157,266.937134,269.776886,272.261658,274.036499,277.349548,291.54834,294.388092,296.872894,298.647736,302.197418,316.39621,319.235962,321.720764,323.495605,327.281952,341.480743,344.320496,346.805267,348.580109,352.721436,368.103455,370.943207,373.427979,375.20285,379.699127,395.081146,397.920898,400.40567,402.180542,407.150116,0,1.60000002,4.4000001,8,24,24.6000004,25.8799992,28.1200008,31,50,50.5,51.5999985,53.5250015,56,73,73.5,74.8000031,77.0749969,80,104,104.599998,105.68,107.57,110,127,127.5,128.800003,131.074997,134,150,150.5,151.600006,153.524994,156,175,175.600006,177.080002,179.669998,183,200,200.5,201.800003,204.074997,207,229,229.5,230.800003,233.074997,236,262,262.5,264,266.625,270,300,300.600006,302.279999,305.220001,309,343,343.600006,345.200012,348,351.600006,389.600006,390.200012,392.079987,395.369995,399.600006,444.600006,445.200012,447.079987,450.369995,454.600006,504.600006,505.200012,507.200012,510.700012,515.200012,575.200012,1,1,1,2,0,1,1,1,2,0,1,1,1,2,0,1,1,1,2,0,1,1,1,2,0,1,1,1,2,0,1,1,1,2,0,1,1,1,2,0,1,1,1,2,0,1,1,1,2,0,1,1,1,2,0,1,1,1,2,0,1,1,1,2,0,1,1,1,2,0,1,1,1,2,0,1,1,1,2,112.800003,31.1000004,147.5,25.8999996,182.100006,20.7000008,216.800003,15.5,251.5,10.3000002,286.100006,5.0999999,326,0,0,326,0,0,286.100006,5.0999999,0,251.5,10.3000002,0,216.800003,15.5,0,182.100006,20.7000008,0,147.5,25.8999996,0,112.800003,31.1000004,.997564077,.0697564706,.754709601,.656059027,92,170,3,4,26,1,.656059027,.754709601,.121869341,.992546141,92,300,6,5.19999981,34.6666679,0,-.121869341,.992546141,-.656059027,.754709601,92,170,3,4,26,1,-.754709601,.656059027,-.997564077,.0697564706,92,300,6,5.19999981,34.6666679,0,-.997564077,-.0697564706,-.754709601,-.656059027,92,170,3,4,26,1,-.656059027,-.754709601,-.0697564706,-.997564077,92,300,6,5.19999981,34.6666679,0,.0697564706,-.997564077,.656059027,-.754709601,92,170,3,4,26,1,.754709601,-.656059027,.997564077,-.0697564706,92,300,6,5.19999981,34.6666679,0]),Qh=a=>a.uniforms(Vr.structs.CanyonFill,"canyon.fill");class Jh{constructor(e,n=er,t=no){this.kit=e,this.levels=n,this.infoStep=t;const s=Math.max(...n.map(i=>i.px)),r=Math.ceil(s/t);if(n.some(i=>i.px!==s))throw new Error("canyon: every level must be the same size in texels");this.heights=e.storage({label:"canyon.heights",size:s*s*4}),this.tables=e.storage({label:"canyon.tables",data:Nl,usage:["storage"]}),this.hints=e.storage({label:"canyon.hints",size:s*s*4}),this.info=e.storage({label:"canyon.info",size:r*r*4});const o=this.u=Qh(e);this.fillPass=e.compute(Vr,{label:"canyon.fill",entry:"fill",threads:[s,s],bind:{canyonFill:o,canyonHeights:this.heights,canyonHints:this.hints,canyonTables:this.tables}}),this.infoPass=e.compute(Vr,{label:"canyon.info",entry:"info",threads:[s/t,s/t],bind:{canyonFill:o,canyonHeights:this.heights,canyonHints:this.hints,canyonInfo:this.info}})}heights;hints;info;tables;u;fillPass;infoPass;items(e,n,t){const s=this.levels[e],r=s.px/this.infoStep;this.u.set({centre:[s.cx,s.cz],half:s.half,texel:Xh(s),px:s.px,infoStep:this.infoStep});const o=[this.fillPass];return n&&o.push(new Do(i=>i.copyBufferToTexture({buffer:this.heights.gpu,bytesPerRow:s.px*4,rowsPerImage:s.px},{texture:n.gpu,origin:[0,0,e]},[s.px,s.px,1]),`canyon.heights${e}`)),t&&(o.push(this.infoPass),o.push(new Do(i=>i.copyBufferToTexture({buffer:this.info.gpu,bytesPerRow:r*4,rowsPerImage:r},{texture:t.gpu,origin:[0,0,e]},[r,r,1]),`canyon.info${e}`))),o}async compiled(){await Promise.allSettled([this.fillPass,this.infoPass].map(e=>e.pipe.pending).filter(Boolean))}async fill(e,n){const t=this.levels[e];await this.compiled(),this.kit.run(this.items(e)),n.set(new Float32Array(await this.heights.read(0,t.px*t.px*4)))}async fillAll(e,n,t){await this.compiled();let s=0;for(let r=0;r<this.levels.length;r++){const o=this.levels[r],i=performance.now();this.kit.run(this.items(r,e,n));const l=new Float32Array(await this.heights.read(0,o.px*o.px*4));s+=performance.now()-i,t(r,l)}return s}release(){this.kit.release(this.heights,this.hints,this.info,this.tables,this.fillPass,this.infoPass)}}function ep(){try{return new URLSearchParams(globalThis.location?.search??"").get("land")==="blockout"}catch{return!1}}const tp=er.map((a,e)=>e<2?{...a,cx:q.cx,cz:q.cz}:a),Cs=32,Ns=Math.ceil((q.rTip+64)/Cs),Is=2*Ns,np=[],sp=Array.from({length:Is*Is},()=>[]);Nt.forEach((a,e)=>{const n=cs(a.pts),t=Ya.filter(r=>r.ridge===e).map(r=>[r.along,r.width/2]);let s=0;for(let r=0;r<a.pts.length-1;r++){const o=a.pts[r],i=a.pts[r+1],l=i[0]-o[0],c=i[1]-o[1],f=Math.hypot(l,c),d={ax:o[0],az:o[1],dx:l,dz:c,l:f,s0:s,L:n,hw0:a.hw[0],hw1:a.hw[1],c0:a.crest[0],c1:a.crest[1],cuts:t},u=np.push(d)-1,h=a.hw[0]*1.3+2,p=Math.min(o[0],i[0])-h,m=Math.max(o[0],i[0])+h,g=Math.min(o[1],i[1])-h,v=Math.max(o[1],i[1])+h;for(let y=Math.floor(g/Cs)+Ns;y<=Math.floor(v/Cs)+Ns;y++)for(let w=Math.floor(p/Cs)+Ns;w<=Math.floor(m/Cs)+Ns;w++)w>=0&&y>=0&&w<Is&&y<Is&&sp[y*Is+w].push(u);s+=f}});fn.wedges.filter(a=>a.kind==="top").map(a=>[a.a0,a.a1]);const V0=fn.wedges.find(a=>a.kind==="flank");B.topY-V0.drop*(V0.steps-1);xa(0);const G0=we.plain.path;Math.min(...G0.map(a=>a[0])),Math.max(...G0.map(a=>a[0]));function ap(a){const e=new Worker(new URL("/portalverse/assets/blockout.worker-DRDraWFW.js",import.meta.url),{type:"module",name:"land.blockout"});return new Promise((n,t)=>{e.onmessage=s=>{n(s.data),e.terminate()},e.onerror=s=>{t(new Error(`land.blockout: ${s.message}`)),e.terminate()},e.postMessage(a)})}const zr=["sandstone_strata","cliff_flutes","desert_sand","canyon_floor"];class rp{constructor(e,n,t=er){this.kit=e,this.levels=this.blockout?tp:t,this.tables=e.storage({label:"land.tables",data:Nl,usage:["storage"]});const s=this.levels[0].px/no;this.info=e.texture({label:"land.info",format:"rgba8unorm",size:[s,s,this.levels.length],view:"2d-array"});const r=this.tex=Ba(e,[196,120,84,255],zr.length,"land.ground.none");this.textures=Promise.resolve(n).then(()=>mc(e,zr.map(o=>qa(`tex/${o}.webp`)),{srgb:!0,mips:!0,label:"land.ground"})).then(o=>{this.tex=o,r.destroy()},o=>console.warn("land: the ground textures did not load",o))}blockout=ep();levels;info;tables;textures;ms=0;tex;async fill(e,n){if(this.blockout){const s=performance.now();await Promise.all(this.levels.map(async(r,o)=>{const{heights:i,info:l}=await ap(r),c=r.px/no;this.kit.queue.writeTexture({texture:e.gpu,origin:[0,0,o]},i,{bytesPerRow:r.px*4,rowsPerImage:r.px},[r.px,r.px,1]),this.kit.queue.writeTexture({texture:this.info.gpu,origin:[0,0,o]},l,{bytesPerRow:c*4,rowsPerImage:c},[c,c,1]),n(o,i)})),this.ms=performance.now()-s;return}const t=new Jh(this.kit,this.levels);this.ms=await t.fillAll(e,this.info,n),t.release()}layer(e){return new ac(this.tex,{dimension:"2d",baseArrayLayer:zr.indexOf(e),arrayLayerCount:1})}draw(e,n){return e.draw(n,Ju,{groundTex:new Qn(()=>this.tex),groundInfo:this.info,canyonTables:this.tables},{LAND_LITE:Q.phone?1:0})}}const op=`@fragment fn down(i: FullscreenOut) -> @location(0) vec4f {
  let t = B.texel.xy;
  let uv = i.uv;
  let a = tap(uv + t * vec2f(-2.0, -2.0)); let b = tap(uv + t * vec2f(0.0, -2.0)); let c = tap(uv + t * vec2f(2.0, -2.0));
  let d = tap(uv + t * vec2f(-2.0, 0.0)); let e = tap(uv); let f = tap(uv + t * vec2f(2.0, 0.0));
  let g = tap(uv + t * vec2f(-2.0, 2.0)); let h = tap(uv + t * vec2f(0.0, 2.0)); let k = tap(uv + t * vec2f(2.0, 2.0));
  let j = tap(uv + t * vec2f(-1.0, -1.0)); let l = tap(uv + t * vec2f(1.0, -1.0));
  let m = tap(uv + t * vec2f(-1.0, 1.0)); let n = tap(uv + t * vec2f(1.0, 1.0));
  var o: vec3f;
  if (B.texel.z > 0.5) {
    let g0 = (a + b + d + e) * 0.25; let g1 = (b + c + e + f) * 0.25; let g2 = (d + e + g + h) * 0.25; let g3 = (e + f + h + k) * 0.25;
    let g4 = (j + l + m + n) * 0.25;
    let w0 = karis(g0) * 0.125; let w1 = karis(g1) * 0.125; let w2 = karis(g2) * 0.125; let w3 = karis(g3) * 0.125; let w4 = karis(g4) * 0.5;
    o = (g0 * w0 + g1 * w1 + g2 * w2 + g3 * w3 + g4 * w4) / (w0 + w1 + w2 + w3 + w4);
    o = max(o - vec3f(B.texel.w), vec3f(0.0));
  } else {
    o = e * 0.125 + (a + c + g + k) * 0.03125 + (b + d + f + h) * 0.0625 + (j + l + m + n) * 0.125;
  }
  return vec4f(o, 1.0);
}`,ip=`@fragment fn up(i: FullscreenOut) -> @location(0) vec4f {
  let t = B.texel.xy;
  let uv = i.uv;
  var o = tap(uv) * 4.0;
  o += (tap(uv + vec2f(-t.x, 0.0)) + tap(uv + vec2f(t.x, 0.0)) + tap(uv + vec2f(0.0, -t.y)) + tap(uv + vec2f(0.0, t.y))) * 2.0;
  o += tap(uv - t) + tap(uv + t) + tap(uv + vec2f(-t.x, t.y)) + tap(uv + vec2f(t.x, -t.y));
  return vec4f(o / 16.0 * select(1.0, B.texel.z, B.texel.z > 0.0), 1.0);
}`,la=ce({id:"worlds/eric-ember-havens/havens/post/bloom.wgsl",label:"bloom",code:`@group(0) @binding(2) var samp_linear: sampler;
struct FullscreenOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f }
`+pt+`
struct BloomU { texel: vec4f }
@group(2) @binding(0) var<uniform> B: BloomU;
@group(2) @binding(1) var src: texture_2d<f32>;
fn karis(c: vec3f) -> f32 { return 1.0 / (1.0 + dot(c, vec3f(0.2126, 0.7152, 0.0722)) * 0.25); }
fn tap(uv: vec2f) -> vec3f { return textureSampleLevel(src, samp_linear, uv, 0.0).rgb; }
`+op+`
`+ip,files:["worlds/eric-ember-havens/havens/post/bloom.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/fullscreen.wgsl"],runs:[1,1,31,2,2,2,10,0,7,13,0,11,14,0,13,15,0,15,25,0,26,35,0,37,41,0,44],reflect:{structs:{Frame:ve,FullscreenOut:ht,BloomU:{name:"BloomU",size:16,align:16,fields:[{name:"texel",offset:0,size:16,type:"vec4f"}]}},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},B:{name:"B",group:2,binding:0,kind:"uniform",type:"BloomU",struct:"BloomU"},src:{name:"src",group:2,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs_fullscreen",stage:"vertex",resources:[],overrides:[]},{name:"down",stage:"fragment",resources:["B","src","samp_linear"],overrides:[],targets:1,targetLocations:[0]},{name:"up",stage:"fragment",resources:["B","src","samp_linear"],overrides:[],targets:1,targetLocations:[0]}],overrides:{}}}),Eo={name:"FXU",size:112,align:16,fields:[{name:"rays",offset:0,size:16,type:"vec4f"},{name:"flare",offset:16,size:16,type:"vec4f"},{name:"lens",offset:32,size:16,type:"vec4f"},{name:"grade",offset:48,size:16,type:"vec4f"},{name:"dof",offset:64,size:16,type:"vec4f"},{name:"ao",offset:80,size:16,type:"vec4f"},{name:"misc",offset:96,size:16,type:"vec4f"}]},lp={name:"Post",size:64,align:16,fields:[{name:"ev",offset:0,size:16,type:"vec4f"},{name:"grade",offset:16,size:16,type:"vec4f"},{name:"look",offset:32,size:16,type:"vec4f"},{name:"look2",offset:48,size:16,type:"vec4f"}]},cp=`struct Frame {
  viewProj: mat4x4f,
  _p1: mat4x4f,
  proj: mat4x4f,
  _p3: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f, _p8: f32,
  camFwd: vec3f, _p10: f32,
  camRight: vec3f, _p12: f32,
  camUp: vec3f, _p14: u32,
  res: vec2f, _p16: vec2f,
  _p17: vec2f, _p18: f32, aspect: f32,
}`,fp=`struct World {
  sunDir: vec3f, _p1: f32,
  _p2: vec3f, exposure: f32,
  _p4: vec4f,
  _p5: array<mat4x4f, 4>,
  _p6: vec4f,
  _p7: vec4f,
  site: vec4f,
  haze: vec4f,
  _p10: array<vec4f, 5>,
  _p11: vec4f,
  sunTrue: vec4f,
  moon: vec4f,
  _p14: vec4f,
  _p15: vec4f, _p16: vec4f, _p17: vec4f,
  _p18: vec4f,
  _p19: vec4f,
  _p20: vec4f,
  _p21: vec4f,
  _p22: array<vec4f, 16>,
  _p23: vec4f,
  cave: array<vec4f, 8>,
}`,Pl=`fn keyOnScreen() -> vec3f {
  let c = frame.viewProj * vec4f(world.sunDir, 0.0);
  let w = max(abs(c.w), 1e-6);
  return vec3f(c.x / w * 0.5 + 0.5, 0.5 - c.y / w * 0.5, dot(world.sunDir, frame.camFwd));
}`,dp=`fn keyColour() -> vec3f {
  return transmittanceToSpace(altitudeKm(frame.camPos), world.sunDir.y) * world.haze.w * keyTint();
}`,up=`fn fxCoc(z: f32) -> f32 {
  let focus = select(fxRead[1], FX.dof.y, FX.dof.y > 0.0);
  return min(FX.dof.z * abs(1.0 - focus / max(z, 0.05)), FX.dof.w) * frame.res.y / 1080.0;
}`,hp=`fn fxEdgeAA(uv: vec2f, g: vec3f) -> vec3f {
  let t = 1.0 / vec2f(textureDimensions(hdr));
  let nw = fxEdgeLuma(textureSampleLevel(hdr, samp_linear, uv + vec2f(-t.x, -t.y), 0.0).rgb);
  let ne = fxEdgeLuma(textureSampleLevel(hdr, samp_linear, uv + vec2f(t.x, -t.y), 0.0).rgb);
  let sw = fxEdgeLuma(textureSampleLevel(hdr, samp_linear, uv + vec2f(-t.x, t.y), 0.0).rgb);
  let se = fxEdgeLuma(textureSampleLevel(hdr, samp_linear, uv + vec2f(t.x, t.y), 0.0).rgb);
  let m = fxEdgeLuma(g);
  let lo = min(m, min(min(nw, ne), min(sw, se)));
  let hi = max(m, max(max(nw, ne), max(sw, se)));
  if (hi - lo < max(0.03, hi * 0.12)) { return g; }
  var dir = vec2f(-((nw + ne) - (sw + se)), (nw + sw) - (ne + se));
  let reduce = max((nw + ne + sw + se) * 0.03125, 1.0 / 128.0);
  dir = clamp(dir / (min(abs(dir.x), abs(dir.y)) + reduce), vec2f(-8.0), vec2f(8.0)) * t;
  let a = 0.5 * (textureSampleLevel(hdr, samp_linear, uv + dir * (1.0 / 3.0 - 0.5), 0.0).rgb + textureSampleLevel(hdr, samp_linear, uv + dir * (2.0 / 3.0 - 0.5), 0.0).rgb);
  let b = a * 0.5 + 0.25 * (textureSampleLevel(hdr, samp_linear, uv - dir * 0.5, 0.0).rgb + textureSampleLevel(hdr, samp_linear, uv + dir * 0.5, 0.0).rgb);
  let lb = fxEdgeLuma(b);
  return select(b, a, lb < lo || lb > hi);
}`,pp=`fn fxScene(uv: vec2f, edgeAA: bool) -> vec3f {
  var g = textureSampleLevel(hdr, samp_linear, uv, 0.0).rgb;
  if (edgeAA) { g = fxEdgeAA(uv, g); }
  var c = g;
  if (FX.lens.x > 0.0) {
    let q = uv - 0.5;
    let ca = q * (0.25 + dot(q, q) * 2.0) * FX.lens.x * 0.006;
    c = vec3f(textureSampleLevel(hdr, samp_linear, uv + ca, 0.0).r, g.g, textureSampleLevel(hdr, samp_linear, uv - ca, 0.0).b);
  }
  if (FX.lens.y > 0.0) {
    let t = 1.0 / vec2f(textureDimensions(hdr));
    let e = world.exposure;
    let k = vec4f(fxLuma(textureSampleLevel(hdr, samp_linear, uv + vec2f(0.0, -t.y), 0.0).rgb), fxLuma(textureSampleLevel(hdr, samp_linear, uv + vec2f(0.0, t.y), 0.0).rgb),
                  fxLuma(textureSampleLevel(hdr, samp_linear, uv + vec2f(-t.x, 0.0), 0.0).rgb), fxLuma(textureSampleLevel(hdr, samp_linear, uv + vec2f(t.x, 0.0), 0.0).rgb)) * e;
    let n = k / (1.0 + k);
    let l0 = fxLuma(g) * e;
    let c0 = l0 / (1.0 + l0);
    let mn = min(c0, min(min(n.x, n.y), min(n.z, n.w)));
    let mx = max(c0, max(max(n.x, n.y), max(n.z, n.w)));
    let amp = sqrt(saturate(min(mn, 1.0 - mx) / max(mx, 1e-4)));
    let w = -amp / mix(8.0, 5.0, saturate(FX.lens.y));
    let s = clamp((c0 + w * (n.x + n.y + n.z + n.w)) / (1.0 + 4.0 * w), 0.0, 0.999);
    c *= clamp((s / (1.0 - s)) / max(l0, 1e-6), 0.6, 1.6);
  }
  if (FX.dof.x > 0.5) {
    let z = textureLoad(fxSceneZ, vec2i(uv * vec2f(textureDimensions(fxSceneZ))), 0).x;
    let d = textureSampleLevel(fxDof, samp_linear, uv, 0.0);
    c = mix(c, d.rgb, smoothstep(0.6, 1.8, max(fxCoc(min(z, 1e6)), d.a)));
  }
  return c;
}`,mp=`fn fxLight(uv: vec2f) -> vec3f {
  let s = keyOnScreen();
  if (s.z <= 0.0) { return vec3f(0.0); }
  let K = keyColour();
  let vis = fxRead[0];
  var L = vec3f(0.0);
  let rd = viewRay(uv);
  let mu = dot(rd, world.sunDir);
  if (FX.rays.x > 0.0) {
    let sh = textureSampleLevel(fxShafts, samp_linear, uv, 0.0).r;
    let z = textureLoad(fxSceneZ, vec2i(uv * vec2f(textureDimensions(fxSceneZ))), 0).x / max(dot(rd, frame.camFwd), 1e-4);
    let air = select(1.0 - exp(-z / FX.rays.w), 0.12, z >= 6e4);
    let g = 0.76;
    let phase = pow((1.0 - g) * (1.0 - g) / (1.0 + g * g - 2.0 * g * mu), 1.5);
    L += K * sh * sh * air * phase * FX.rays.x * 0.4 * smoothstep(0.0, 0.3, s.z) * mix(1.0, 0.2, world.moon.z);
  }
  if ((FX.flare.y > 0.0 || FX.flare.z > 0.0) && vis > 0.001) {
    let d = (uv - s.xy) * vec2f(frame.aspect, 1.0);
    let r = length(d);
    let a = atan2(d.y, d.x);
    let glow = exp(-r * 30.0) * 0.22 + exp(-r * 7.0) * 0.02;
    let star = (pow(abs(cos(a * 3.0 + 0.35)), 120.0) * 0.35 + pow(abs(cos(a * 8.0 + 1.1)), 300.0) * 0.12) * exp(-r * 14.0) * (0.85 + 0.15 * sin(r * 160.0));
    let streak = exp(-abs(d.y) * 240.0) * exp(-abs(d.x) * 2.2) * FX.flare.z;
    L += K * vis * ((glow + star * mix(1.0, 0.15, world.moon.z)) * FX.flare.y + streak * vec3f(0.75, 0.88, 1.15)) * smoothstep(0.0, 0.2, s.z);
  }
  if (FX.flare.x > 0.0 && vis > 0.001) {
    let axis = vec2f(0.5) - s.xy;
    var gsum = vec3f(0.0);
    var at = array<f32, 6>(0.35, 0.62, 0.9, 1.25, 1.55, 1.9);
    var sizes = array<f32, 6>(0.025, 0.06, 0.018, 0.09, 0.035, 0.14);
    for (var k = 0; k < 6; k++) {
      let fk = f32(k);
      let t = at[k];
      let size = sizes[k];
      let p = s.xy + axis * 2.0 * t;
      let dd = length((uv - p) * vec2f(frame.aspect, 1.0)) / size;
      let disc = smoothstep(1.0, 0.82, dd) * (0.45 + 0.55 * smoothstep(0.3, 0.95, dd));
      let tint = 0.6 + 0.4 * cos(6.2831 * (fk * 0.27 + 0.1 + vec3f(0.0, 0.33, 0.67)));
      gsum += tint * disc * (0.6 + 0.4 * fract(fk * 0.618)) / (1.0 + size * 30.0);
    }
    let hr = length((uv - s.xy) * vec2f(frame.aspect, 1.0));
    let ring = vec3f(exp(-pow((hr - 0.305) / 0.012, 2.0)), exp(-pow((hr - 0.3) / 0.012, 2.0)), exp(-pow((hr - 0.295) / 0.012, 2.0))) * 0.06;
    let inFrame = 1.0 - smoothstep(0.45, 0.75, max(abs(s.x - 0.5), abs(s.y - 0.5)));
    L += K * vis * (gsum + ring) * FX.flare.x * 0.025 * inFrame * smoothstep(0.2, 0.5, s.z);
  }
  return L;
}`,gp=`fn fxGrade(d0: vec3f) -> vec3f {
  let k = FX.grade.x;
  if (k <= 0.0) { return d0; }
  let alt = degrees(asin(clamp(world.sunTrue.y, -1.0, 1.0)));
  let golden = smoothstep(-3.0, 2.0, alt) * (1.0 - smoothstep(8.0, 18.0, alt));
  let dusk = smoothstep(-13.0, -5.0, alt) * (1.0 - smoothstep(-3.0, 1.0, alt));
  let noon = smoothstep(25.0, 50.0, alt);
  let night = world.sunTrue.w;
  let cover = cloudSky.dome.x * smoothstep(-4.0, 4.0, alt);
  var d = d0;
  let l = fxLuma(d);
  let shK = 1.0 - smoothstep(0.02, 0.5, l);
  let hiK = smoothstep(0.4, 0.95, l);
  let cool = mix(vec3f(0.002, -0.004, 0.028), vec3f(0.0, -0.004, 0.034), night);
  let warm = vec3f(0.024, 0.008, -0.026);
  d += (cool * shK * (1.0 + 0.6 * golden + 0.5 * dusk) + warm * hiK * (1.0 + 1.6 * golden) * (1.0 - 0.6 * night)) * P.look.w * k;
  d += vec3f(0.006, -0.008, 0.018) * dusk * k;
  d = (d - 0.45) * (1.0 + (0.04 * noon + 0.06 * cover) * k) + 0.45;
  d = fxRicher(d, P.look2.x * k * (1.0 + 0.5 * golden));
  return d * vec3f(1.0 - 0.015 * cover * k, 1.0, 1.0 + 0.02 * cover * k);
}`,vp=`fn fxRicher(d: vec3f, s: f32) -> vec3f {
  let mx = max(d.r, max(d.g, d.b));
  let ch = mx - min(d.r, min(d.g, d.b));
  if (s <= 0.0 || ch < 1e-4) { return d; }
  var h = ((d.r - d.g) / ch + 4.0) / 6.0;
  if (mx == d.r) { h = fract((d.g - d.b) / ch / 6.0); } else if (mx == d.g) { h = ((d.b - d.r) / ch + 2.0) / 6.0; }
  let w = select(smoothstep(0.965, 0.995, h), 1.0 - smoothstep(0.12, 0.18, h), h < 0.5);
  let l = fxLuma(d);
  let up = (vec3f(1.0) - l) / max(d - l, vec3f(1e-5));
  let dn = l / max(l - d, vec3f(1e-5));
  let edge = min(min(select(dn.x, up.x, d.x > l), select(dn.y, up.y, d.y > l)), select(dn.z, up.z, d.z > l));
  return l + (d - l) * min(1.0 + s * w, max(edge, 1.0));
}`,xp=`fn fxGrain(d: vec3f, px: vec2f) -> vec3f {
  if (FX.lens.z <= 0.0) { return d; }
  let f = fract(FX.misc.x * 0.6180339) * 917.0;
  let n = hash12(px + f) + hash12(px * 1.37 + f * 1.7 + 31.0) - 1.0;
  let l = fxLuma(d);
  return d + n * FX.lens.z * (0.15 + 3.0 * l * (1.0 - l));
}`,yp=`fn agxContrast(x: vec3f) -> vec3f {
  let x2 = x * x;
  let x4 = x2 * x2;
  return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232;
}`,wp=`fn agx(c: vec3f) -> vec3f {
  let m = mat3x3f(vec3f(0.842479062253094, 0.0423282422610123, 0.0423756549057051),
                  vec3f(0.0784335999999992, 0.878468636469772, 0.0784336),
                  vec3f(0.0792237451477643, 0.0791661274605434, 0.879142973793104));
  let minEv = -12.47393;
  let maxEv = 4.026069;
  var v = m * c;
  v = clamp(log2(max(v, vec3f(1e-10))), vec3f(minEv), vec3f(maxEv));
  v = (v - minEv) / (maxEv - minEv);
  return agxContrast(v);
}`,bp=`fn agxEotf(c: vec3f) -> vec3f {
  let m = mat3x3f(vec3f(1.19687900512017, -0.0528968517574562, -0.0529716355144438),
                  vec3f(-0.0980208811401368, 1.15190312990417, -0.0980434501171241),
                  vec3f(-0.0990297440797205, -0.0989611768448433, 1.15107367264116));
  return m * c;
}`,_p=`fn agxLook(c: vec3f) -> vec3f {
  let lw = vec3f(0.2126, 0.7152, 0.0722);
  let l = dot(c, lw);
  let punchy = P.grade.w;
  let slope = vec3f(1.0);
  let power = mix(vec3f(1.0), vec3f(1.35), punchy);
  let sat = mix(1.0, 1.4, punchy) * P.grade.x;
  let o = pow(c * slope, power);
  let lo = dot(o, lw);
  return lo + sat * (o - lo);
}`,kp=`fn nightVision(c: vec3f, uv: vec2f) -> vec3f {
  let lum = dot(c, vec3f(0.2126, 0.7152, 0.0722));
  let land = textureLoad(fxSceneZ, vec2i(uv * vec2f(textureDimensions(fxSceneZ))), 0).x < 6e4;
  let scot = smoothstep(-0.139, -0.276, world.sunTrue.y) * P.look.z * (1.0 - smoothstep(0.03, 0.4, lum)) * select(0.0, 1.0, land) * (1.0 - underground(frame.camPos));
  return mix(c, lum * NIGHT_HUE, scot);
}`,zp=`@fragment fn fs(i: FullscreenOut) -> @location(0) vec4f {
  var c = fxScene(i.uv, EDGE_AA > 0.5);
  let b = textureSampleLevel(bloom, samp_linear, i.uv, 0.0).rgb * FX.grade.y;
  c = mix(c, b, P.ev.y);
  let toScreen = world.exposure * exp2(P.ev.x);
  c += max(b - vec3f(P.look.y / max(toScreen, 1e-9)), vec3f(0.0)) * P.look.x;
  c += b * vec3f(1.0, 0.32, 0.1) * FX.lens.w * P.ev.y * (1.0 - 0.75 * world.sunTrue.w) + fxLight(i.uv);
  c = nightVision(c * toScreen, i.uv);
  c *= vec3f(1.0 + P.grade.z * 0.08, 1.0, 1.0 - P.grade.z * 0.08);
  var d = agx(c);
  d = agxLook(d);
  d = agxEotf(d);
  d = mix(vec3f(0.5), d, P.grade.y);
  d = fxGrade(d);
  let q = i.uv - 0.5;
  d *= 1.0 - P.ev.z * dot(q, q) * 1.6;
  let n = hash12(floor(i.uv * vec2f(frame.res)) + 0.5) - 0.5;
  d += n / 255.0 * (1.0 + P.ev.w * 6.0);
  d = fxGrain(d, i.pos.xy);
  return vec4f(clamp(d, vec3f(0.0), vec3f(1.0)), 1.0);
}`,Mp=`@fragment fn layer(i: FullscreenOut) -> @location(0) vec4f {
  let c = fxScene(i.uv, EDGE_AA > 0.5) + fxLight(i.uv);
  return vec4f(nightVision(c * world.exposure * exp2(P.ev.x), i.uv), P.look2.y);
}`,ca=ce({id:"worlds/eric-ember-havens/havens/post/post.wgsl",label:"post",code:cp+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(2) var samp_linear: sampler;
`+qs+`
`+fp+`
@group(0) @binding(1) var<uniform> world: World;
@group(3) @binding(0) var transmittanceLut: texture_2d<f32>;
const R_BOTTOM = 6360.0;
const R_TOP = 6460.0;
fn altitudeKm(p: vec3f) -> f32 { return world.site.x + p.y * 0.001; }
`+Xe+`
`+tt+`
const MOON_TINT = vec3f(0.46, 0.66, 1.55);
fn keyTint() -> vec3f { return mix(vec3f(1.0), MOON_TINT, world.moon.z); }
`+ho+`
`+kn+`
struct CloudSky {
  _p0: vec4f,
  _p1: vec4f,
  _p2: vec4f,
  dome: vec4f,
}
@group(3) @binding(9) var<uniform> cloudSky: CloudSky;
struct FXU {
  rays: vec4f,
  flare: vec4f,
  lens: vec4f,
  grade: vec4f,
  dof: vec4f,
  _p5: vec4f,
  misc: vec4f,
}
@group(2) @binding(10) var<uniform> FX: FXU;
`+Pl+`
`+dp+`
@group(2) @binding(11) var fxSceneZ: texture_2d<f32>;
@group(2) @binding(15) var<storage, read> fxRead: array<f32, 4>;
@group(2) @binding(17) var fxShafts: texture_2d<f32>;
@group(2) @binding(19) var fxDof: texture_2d<f32>;
fn fxLuma(c: vec3f) -> f32 { return dot(c, vec3f(0.2126, 0.7152, 0.0722)); }
`+up+`
fn fxEdgeLuma(c: vec3f) -> f32 { let l = fxLuma(c) * world.exposure; return l / (1.0 + l); }
`+hp+`
`+pp+`
`+mp+`
`+gp+`
`+vp+`
`+xp+`
struct FullscreenOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f }
`+pt+`
struct Post {
  ev: vec4f,
  grade: vec4f,
  look: vec4f,
  look2: vec4f,
}
@group(2) @binding(0) var<uniform> P: Post;
@group(2) @binding(1) var hdr: texture_2d<f32>;
@group(2) @binding(2) var bloom: texture_2d<f32>;
override EDGE_AA = 0.0;
`+yp+`
`+wp+`
`+bp+`
`+_p+`
const NIGHT_HUE = vec3f(0.74, 0.92, 2.36);
`+kp+`
`+zp+`
`+Mp,files:["worlds/eric-ember-havens/havens/post/post.wgsl","worlds/eric-ember-havens/havens/world/world.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-ember-havens/havens/world/cloudsky.wgsl","worlds/eric-ember-havens/havens/weather/weather.wgsl","worlds/eric-ember-havens/havens/post/fx.wgsl","worlds/eric-ember-havens/havens/post/fxu.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/fullscreen.wgsl"],runs:[1,2,4,15,2,29,18,2,84,19,2,87,22,1,9,42,1,31,43,1,33,44,1,36,46,1,39,47,1,54,49,1,60,50,1,72,59,1,83,61,1,87,69,1,105,71,1,476,79,1,485,85,1,528,90,3,9,96,3,16,97,6,3,107,6,15,112,6,22,115,5,15,119,5,20,120,5,22,124,5,31,143,5,51,174,5,83,185,5,95,188,5,99,195,5,107,197,5,110,200,5,114,214,5,129,216,5,132,221,5,138,234,5,153,237,5,157,242,5,165,246,5,171,255,5,181,257,5,184,262,7,2,270,0,14,279,0,24,280,0,26,285,0,32,296,0,44,302,0,51,313,0,64,314,0,69,317,0,74,320,0,78,324,0,83,326,0,87,328,0,90,332,0,95,334,0,98,336,0,101,341,0,109],reflect:{structs:{Frame:ve,World:Pe,CloudSky:Ie,WeatherU:Ee,FXU:Eo,FullscreenOut:ht,Post:lp},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},world:{name:"world",group:0,binding:1,kind:"uniform",type:"World",struct:"World"},cloudSky:{name:"cloudSky",group:3,binding:9,kind:"uniform",type:"CloudSky",struct:"CloudSky"},weatherU:{name:"weatherU",group:3,binding:11,kind:"uniform",type:"WeatherU",struct:"WeatherU"},FX:{name:"FX",group:2,binding:10,kind:"uniform",type:"FXU",struct:"FXU"},P:{name:"P",group:2,binding:0,kind:"uniform",type:"Post",struct:"Post"},skyIrradiance:{name:"skyIrradiance",group:3,binding:5,kind:"storage",type:"array<vec4f,4>",elem:"vec4f",access:"read"},fxRead:{name:"fxRead",group:2,binding:15,kind:"storage",type:"array<f32,4>",elem:"f32",access:"read"},transmittanceLut:{name:"transmittanceLut",group:3,binding:0,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},multiScatLut:{name:"multiScatLut",group:3,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},skyViewLut:{name:"skyViewLut",group:3,binding:2,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},aerialLut:{name:"aerialLut",group:3,binding:3,kind:"texture",type:"texture_3d<f32>",texture:{dim:"3d",sample:"float",multisampled:!1}},shadowMap:{name:"shadowMap",group:3,binding:4,kind:"texture",type:"texture_depth_2d_array",texture:{dim:"2d-array",sample:"depth",multisampled:!1}},heights:{name:"heights",group:3,binding:6,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},terrainShadow:{name:"terrainShadow",group:3,binding:7,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},auroraDome:{name:"auroraDome",group:3,binding:10,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},cloudShadowTex:{name:"cloudShadowTex",group:3,binding:8,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},fxSceneZ:{name:"fxSceneZ",group:2,binding:11,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},fxShafts:{name:"fxShafts",group:2,binding:17,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},fxDof:{name:"fxDof",group:2,binding:19,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},hdr:{name:"hdr",group:2,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},bloom:{name:"bloom",group:2,binding:2,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs_fullscreen",stage:"vertex",resources:[],overrides:[]},{name:"fs",stage:"fragment",resources:["hdr","samp_linear","world","FX","fxSceneZ","fxDof","fxRead","frame","bloom","P","transmittanceLut","fxShafts","cloudSky"],overrides:["EDGE_AA"],targets:1,targetLocations:[0]},{name:"layer",stage:"fragment",resources:["hdr","samp_linear","world","FX","fxSceneZ","fxDof","fxRead","frame","transmittanceLut","fxShafts","P"],overrides:["EDGE_AA"],targets:1,targetLocations:[0]}],overrides:{EDGE_AA:{type:"f32"}}}}),Oo=`struct Frame {
  _p0: mat4x4f,
  _p1: mat4x4f,
  _p2: mat4x4f,
  _p3: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  _p7: vec3f, _p8: f32,
  _p9: vec3f, _p10: f32,
  _p11: vec3f, near: f32,
}`,Sp=`fn dist(px: vec2i) -> f32 {
  let s = vec2i(textureDimensions(depth));
  let d = textureLoad(depth, clamp(px, vec2i(0), s - 1), 0);
  return select(frame.near / d, 1e7, d <= 0.0);
}`,Ap=`@fragment fn fs(i: FullscreenOut) -> @location(0) vec4f {
  let size = vec2f(textureDimensions(src));
  let px = vec2i(i.uv * size);
  let c = textureLoad(src, px, 0);
  let d0 = dist(px);
  let far = smoothstep(SU.p.y, SU.p.z, min(d0, 5000.0));
  if (far <= 0.0 || SU.p.x <= 0.0) { return c; }
  let r = SU.p.w * (0.6 + 0.6 * far) * size.y / 1080.0;
  var acc = vec3f(0.0);
  var wsum = 0.0;
  var edge = 0.0;
  for (var k = 0; k < 8; k++) {
    let a = f32(k) * 0.7853982 + 0.3927;
    let o = vec2i(round(vec2f(cos(a), sin(a)) * r));
    let dn = dist(px + o);
    let e = smoothstep(0.04, 0.25, abs(dn - d0) / max(min(dn, d0), 1.0));
    edge = max(edge, e);
    let cn = textureLoad(src, clamp(px + o, vec2i(0), vec2i(size) - 1), 0).rgb;
    acc += cn;
    wsum += 1.0;
  }
  let k = SU.p.x * far * edge;
  return vec4f(mix(c.rgb, acc / wsum, k * 0.75), c.a);
}`,j0=ce({id:"worlds/eric-ember-havens/havens/post/smudge.wgsl",label:"smudge",code:`@group(2) @binding(2) var depth: texture_depth_multisampled_2d;
`+Oo+`
@group(0) @binding(0) var<uniform> frame: Frame;
struct FullscreenOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f }
`+pt+`
struct SmudgeU { p: vec4f }
@group(2) @binding(0) var<uniform> SU: SmudgeU;
@group(2) @binding(1) var src: texture_2d<f32>;
`+Sp+`
`+Ap,files:["worlds/eric-ember-havens/havens/post/smudge.wgsl","worlds/eric-ember-havens/havens/post/smudge.body.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/fullscreen.wgsl"],runs:[1,0,2,2,2,4,13,2,29,15,3,2,23,1,9,26,1,13,31,1,19,46,1,35],reflect:{structs:{Frame:ve,FullscreenOut:ht,SmudgeU:{name:"SmudgeU",size:16,align:16,fields:[{name:"p",offset:0,size:16,type:"vec4f"}]}},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},SU:{name:"SU",group:2,binding:0,kind:"uniform",type:"SmudgeU",struct:"SmudgeU"},depth:{name:"depth",group:2,binding:2,kind:"texture",type:"texture_depth_multisampled_2d",texture:{dim:"2d",sample:"depth",multisampled:!0}},src:{name:"src",group:2,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs_fullscreen",stage:"vertex",resources:[],overrides:[]},{name:"fs",stage:"fragment",resources:["src","depth","frame","SU"],overrides:[],targets:1,targetLocations:[0]}],overrides:{}}}),Lp=`@fragment fn fs(i: FullscreenOut) -> @location(0) vec4f {
  let px = vec2i(i.pos.xy);
  return vec4f(dist(textureLoad(depth, px, 0)), dist(textureLoad(depth, px, 1)), dist(textureLoad(depth, px, 2)), dist(textureLoad(depth, px, 3)));
}`,Tp=ce({id:"worlds/eric-ember-havens/havens/post/scenez.wgsl",label:"scenez",code:Oo+`
@group(0) @binding(0) var<uniform> frame: Frame;
struct FullscreenOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f }
`+pt+`
@group(2) @binding(0) var depth: texture_depth_multisampled_2d;
fn dist(d: f32) -> f32 { return select(frame.near / d, 1e9, d <= 0.0); }
`+Lp,files:["worlds/eric-ember-havens/havens/post/scenez.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/fullscreen.wgsl"],runs:[1,1,4,12,1,29,14,2,2,22,0,8,23,0,10,24,0,12],reflect:{structs:{Frame:ve,FullscreenOut:ht},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},depth:{name:"depth",group:2,binding:0,kind:"texture",type:"texture_depth_multisampled_2d",texture:{dim:"2d",sample:"depth",multisampled:!0}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs_fullscreen",stage:"vertex",resources:[],overrides:[]},{name:"fs",stage:"fragment",resources:["depth","frame"],overrides:[],targets:1,targetLocations:[0]}],overrides:{}}}),Cp=`@fragment fn fs(i: FullscreenOut) -> @location(0) vec4f {
  let d = textureLoad(depth, vec2i(i.pos.xy), 0);
  return vec4f(select(frame.near / d, 1e9, d <= 0.0));
}`,Np=ce({id:"worlds/eric-ember-havens/havens/post/scenez1.wgsl",label:"scenez1",code:Oo+`
@group(0) @binding(0) var<uniform> frame: Frame;
struct FullscreenOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f }
`+pt+`
@group(2) @binding(0) var depth: texture_depth_2d;
`+Cp,files:["worlds/eric-ember-havens/havens/post/scenez1.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/fullscreen.wgsl"],runs:[1,1,4,12,1,29,14,2,2,22,0,6,23,0,8],reflect:{structs:{Frame:ve,FullscreenOut:ht},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},depth:{name:"depth",group:2,binding:0,kind:"texture",type:"texture_depth_2d",texture:{dim:"2d",sample:"depth",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs_fullscreen",stage:"vertex",resources:[],overrides:[]},{name:"fs",stage:"fragment",resources:["depth","frame"],overrides:[],targets:1,targetLocations:[0]}],overrides:{}}}),Pp=`struct Frame {
  _p0: mat4x4f,
  _p1: mat4x4f,
  proj: mat4x4f,
  _p3: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f, _p8: f32,
  camFwd: vec3f, _p10: f32,
  camRight: vec3f, _p12: f32,
  camUp: vec3f, _p14: u32,
  res: vec2f, invRes: vec2f,
}`,Ip=`struct World {
  sunDir: vec3f, _p1: f32,
  _p2: vec3f, _p3: f32,
  _p4: vec4f,
  cascades: array<mat4x4f, 4>,
  splits: vec4f,
  shadowParams: vec4f,
  site: vec4f,
  haze: vec4f,
  terrainLevels: array<vec4f, 5>,
  _p11: vec4f,
  sunTrue: vec4f,
  moon: vec4f,
  night: vec4f,
  _p15: vec4f, _p16: vec4f, _p17: vec4f,
  aurora0: vec4f,
  aurora1: vec4f,
  _p20: vec4f,
  _p21: vec4f,
  _p22: array<vec4f, 16>,
  _p23: vec4f,
  cave: array<vec4f, 8>,
}`,Ep=`fn bayer4(p: vec2i) -> f32 {
  var m = array<f32, 16>(0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
  return m[(p.y & 3) * 4 + (p.x & 3)];
}`,Op=`fn fastAcos(x: f32) -> f32 {
  let a = abs(x);
  let r = (-0.156583 * a + PI * 0.5) * sqrt(max(1.0 - a, 0.0));
  return select(r, PI - r, x < 0.0);
}`,Rp=`fn fullZ(p: vec2i) -> f32 {
  let dim = vec2i(textureDimensions(sceneZ));
  return textureLoad(sceneZ, clamp(p, vec2i(0), dim - 1), 0).x;
}`,Up=`fn viewPosAt(px: vec2f, z: f32) -> vec3f {
  let ndc = vec2f(px.x * frame.invRes.x * 2.0 - 1.0, 1.0 - px.y * frame.invRes.y * 2.0);
  return vec3f(ndc.x * z / frame.proj[0][0], ndc.y * z / frame.proj[1][1], z);
}`,Fp=`@fragment fn prep(i: FullscreenOut) -> @location(0) vec4f {
  return vec4f(fullZ(vec2i(i.pos.xy) * 2), 0.0, 0.0, 1.0);
}`,Dp=`@fragment fn zdown(i: FullscreenOut) -> @location(0) vec4f {
  let p = vec2i(i.pos.xy) * 2;
  let m = vec2i(textureDimensions(texA)) - 1;
  let a = textureLoad(texA, min(p, m), 0).r;
  let b = textureLoad(texA, min(p + vec2i(1, 0), m), 0).r;
  let c = textureLoad(texA, min(p + vec2i(0, 1), m), 0).r;
  let d = textureLoad(texA, min(p + vec2i(1, 1), m), 0).r;
  return vec4f(min(min(a, b), min(c, d)), 0.0, 0.0, 1.0);
}`,Wp=`@fragment fn ao(i: FullscreenOut) -> @location(0) vec4f {
  let hp = vec2i(i.pos.xy);
  let fp = hp * 2;
  let zc0 = fullZ(fp);
  if (zc0 >= SKY_Z) { return vec4f(1.0, 0.0, 1.0, 1.0); }
  let pxc = vec2f(fp) + 0.5;
  let P = viewPosAt(pxc, zc0);
  let Pl = viewPosAt(pxc - vec2f(1.0, 0.0), fullZ(fp - vec2i(1, 0)));
  let Pr = viewPosAt(pxc + vec2f(1.0, 0.0), fullZ(fp + vec2i(1, 0)));
  let Pu = viewPosAt(pxc - vec2f(0.0, 1.0), fullZ(fp - vec2i(0, 1)));
  let Pd = viewPosAt(pxc + vec2f(0.0, 1.0), fullZ(fp + vec2i(0, 1)));
  let dxv = select(P - Pl, Pr - P, abs(Pr.z - P.z) < abs(Pl.z - P.z));
  let dyv = select(P - Pu, Pd - P, abs(Pd.z - P.z) < abs(Pu.z - P.z));
  var N = normalize(cross(dyv, dxv));
  if (dot(N, P) > 0.0) { N = -N; }
  let V = normalize(-P);
  let z = P.z;
  let R = FX.ao.y * (1.0 + z * 0.02);
  let pxPerM = frame.proj[1][1] * 0.5 * frame.res.y / z;
  let rWant = R * pxPerM;
  let rPx = min(rWant, 90.0 * frame.res.y / 1080.0);
  let Reff = R * rPx / max(rWant, 1e-4);
  var vis = 1.0;
  if (rPx > 3.0) {
    let falloffRange = 0.6 * Reff;
    let falloffMul = -1.0 / falloffRange;
    let falloffAdd = (Reff - falloffRange) / falloffRange + 1.0;
    let sliceNoise = (bayer4(hp) + 0.5) / 16.0;
    let stepNoise = fract(ign(vec2f(hp)) + sliceNoise * 0.618);
    let pk = vec2f(2.0 * frame.invRes.x / frame.proj[0][0], -2.0 * frame.invRes.y / frame.proj[1][1]);
    let pb = vec2f(-1.0 / frame.proj[0][0], 1.0 / frame.proj[1][1]);
    let dim0 = vec2i(textureDimensions(zHalf));
    var acc = 0.0;
    for (var s = 0; s < AO_SLICES; s++) {
      let phi = (f32(s) + sliceNoise) * PI / f32(AO_SLICES);
      let cp = cos(phi); let sp = sin(phi);
      let omega = vec2f(cp, -sp);
      let dirV = vec3f(cp, sp, 0.0);
      let orthoDir = dirV - dot(dirV, V) * V;
      let axis = normalize(cross(orthoDir, V));
      let projN = N - axis * dot(N, axis);
      let projLen = length(projN);
      let signN = sign(dot(orthoDir, projN));
      let cosN = sat(dot(projN, V) / max(projLen, 1e-4));
      let n = signN * fastAcos(cosN);
      let low0 = cos(n + PI * 0.5);
      let low1 = cos(n - PI * 0.5);
      var hc0 = low0; var hc1 = low1;
      for (var j = 0; j < AO_STEPS; j++) {
        var t = (f32(j) + stepNoise) / f32(AO_STEPS);
        t = t * t;
        let ol = 2.5 + t * (rPx - 2.5);
        let off = omega * ol;
        let mip = u32(clamp(log2(ol) - 3.3, 0.0, 2.0));
        let sz = f32(1u << mip);
        let qm = max((dim0 >> vec2u(mip)) - 1, vec2i(0));
        let q0 = clamp(vec2i(floor((pxc + off) * (0.5 / sz))), vec2i(0), qm);
        let q1 = clamp(vec2i(floor((pxc - off) * (0.5 / sz))), vec2i(0), qm);
        let z0 = textureLoad(zHalf, q0, mip).r;
        let z1 = textureLoad(zHalf, q1, mip).r;
        let d0 = vec3f((vec2f(q0) * (2.0 * sz) + (sz - 0.5)) * pk * z0 + pb * z0, z0) - P;
        let d1 = vec3f((vec2f(q1) * (2.0 * sz) + (sz - 0.5)) * pk * z1 + pb * z1, z1) - P;
        let il0 = inverseSqrt(dot(d0, d0)); let il1 = inverseSqrt(dot(d1, d1));
        let w0 = sat(falloffMul / il0 + falloffAdd);
        let w1 = sat(falloffMul / il1 + falloffAdd);
        hc0 = max(hc0, mix(low0, dot(d0, V) * il0, w0));
        hc1 = max(hc1, mix(low1, dot(d1, V) * il1, w1));
      }
      let pl = mix(projLen, 1.0, 0.05);
      var h0 = -fastAcos(hc1);
      var h1 = fastAcos(hc0);
      h0 = n + clamp(h0 - n, -PI * 0.5, PI * 0.5);
      h1 = n + clamp(h1 - n, -PI * 0.5, PI * 0.5);
      let sn = sin(n);
      acc += pl * ((cosN + 2.0 * h0 * sn - cos(2.0 * h0 - n)) + (cosN + 2.0 * h1 * sn - cos(2.0 * h1 - n))) * 0.25;
    }
    vis = sat(acc / f32(AO_SLICES));
  }
  let Nw = viewToWorld(N);
  let wp = frame.camPos + viewToWorld(P);
  let nl = max(dot(Nw, world.sunDir), 0.0);
  var sun = 0.0;
  if (nl > 0.0) { sun = sunShadowFast(wp + Nw * 0.05, Nw); }
  let direct = luminance(sunLight(wp)) * nl * sun / PI;
  let amb = luminance(skyAmbient(Nw)) + 1e-7;
  let share = amb / (amb + direct);
  let fade = 1.0 - smoothstep(FX.ao.z, FX.ao.w, z);
  return vec4f(vis, (share + 0.15 * (1.0 - share)) * fade * FX.ao.x, amb + direct, 1.0);
}`,Hp=`@fragment fn blur(i: FullscreenOut) -> @location(0) vec4f {
  let hp = vec2i(i.pos.xy);
  let zc = textureLoad(zHalf, hp, 0).r;
  if (zc >= SKY_Z * 0.5) { return vec4f(1.0); }
  let dim = vec2i(textureDimensions(zHalf)) - 1;
  var s = vec3f(0.0); var ws = 0.0;
  let tol = 1.0 / (zc * 0.04 + 0.03);
  for (var y = -2; y < 2; y++) {
    for (var x = -2; x < 2; x++) {
      let q = clamp(hp + vec2i(x, y), vec2i(0), dim);
      let zq = textureLoad(zHalf, q, 0).r;
      let a = textureLoad(texA, q, 0).xyz;
      let w = max(0.0, 1.0 - abs(zq - zc) * tol) + 1e-4 * f32(x == 0 && y == 0);
      s += a * w; ws += w;
    }
  }
  let a = s / ws;
  let vis = a.x;
  let c = textureSampleLevel(hdrTex, samp_linear, i.uv, 0.0).rgb;
  let alb = clamp(c / max(a.z, 1e-7), vec3f(0.0), vec3f(0.9));
  let ka = 2.0404 * alb - 0.3324;
  let kb = -4.7951 * alb + 0.6417;
  let kc = 2.7552 * alb + 0.6903;
  let mb = max(vec3f(vis), ((vis * ka + kb) * vis + kc) * vis);
  return vec4f(vec3f(1.0) - (vec3f(1.0) - mb) * a.y, 1.0);
}`,qp=`@fragment fn apply(i: FullscreenOut) -> @location(0) vec4f {
  let p = vec2i(i.pos.xy);
  let z = fullZ(p);
  if (z >= SKY_Z) { return vec4f(1.0); }
  let t = vec2f(p) * 0.5;
  let b = vec2i(floor(t));
  let f = t - vec2f(b);
  let dim = vec2i(textureDimensions(zHalf)) - 1;
  var s = vec3f(0.0); var ws = 0.0;
  let tol = 1.0 / (z * 0.03 + 0.02);
  for (var k = 0; k < 4; k++) {
    let o = vec2i(k & 1, k >> 1u);
    let q = clamp(b + o, vec2i(0), dim);
    let bw = select(1.0 - f.x, f.x, o.x == 1) * select(1.0 - f.y, f.y, o.y == 1);
    let w = (bw + 1e-3) * max(1e-3, 1.0 - abs(textureLoad(zHalf, q, 0).r - z) * tol);
    s += textureLoad(texA, q, 0).rgb * w; ws += w;
  }
  return vec4f(s / ws, 1.0);
}`,xs=ce({id:"worlds/eric-ember-havens/havens/post/ao.wgsl",label:"ao",code:Pp+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(2) var samp_linear: sampler;
@group(0) @binding(5) var samp_shadow: sampler_comparison;
`+Ip+`
@group(0) @binding(1) var<uniform> world: World;
@group(3) @binding(0) var transmittanceLut: texture_2d<f32>;
@group(3) @binding(4) var shadowMap: texture_depth_2d_array;
@group(3) @binding(5) var<storage, read> skyIrradiance: array<vec4f, 4>;
@group(3) @binding(7) var terrainShadow: texture_2d_array<f32>;
@group(3) @binding(10) var auroraDome: texture_2d<f32>;
const PI = 3.14159265359;
const TERRAIN_LEVELS = 5;
const R_BOTTOM = 6360.0;
const R_TOP = 6460.0;
fn altitudeKm(p: vec3f) -> f32 { return world.site.x + p.y * 0.001; }
`+Xe+`
`+tt+`
`+Jt+`
const MOON_TINT = vec3f(0.46, 0.66, 1.55);
fn keyTint() -> vec3f { return mix(vec3f(1.0), MOON_TINT, world.moon.z); }
`+en+`
`+bt+`
`+Ot+`
`+Rt+`
`+nn+`
`+Va+`
`+Ga+`
fn levelUv(i: i32, xz: vec2f) -> vec2f {
  let L = world.terrainLevels[i];
  return (xz - L.zw + L.x) / (2.0 * L.x);
}
`+wt+`
`+sn+`
`+an+`
`+rn+`
struct CloudSky {
  e1: vec4f,
  e2: vec4f,
  map: vec4f,
  dome: vec4f,
}
@group(3) @binding(8) var cloudShadowTex: texture_2d<f32>;
@group(3) @binding(9) var<uniform> cloudSky: CloudSky;
`+on+`
`+ln+`
`+Ft+`
struct WeatherU {
  _p0: vec4f,
  _p1: vec4f,
  flashC: vec4f,
  flashL: vec4f,
  fall: vec4f,
}
@group(3) @binding(11) var<uniform> weatherU: WeatherU;
`+Dt+`
`+cn+`
struct FXU {
  _p0: vec4f,
  _p1: vec4f,
  _p2: vec4f,
  _p3: vec4f,
  _p4: vec4f,
  ao: vec4f,
}
@group(2) @binding(10) var<uniform> FX: FXU;
struct FullscreenOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f }
`+pt+`
@group(2) @binding(11) var sceneZ: texture_2d<f32>;
@group(2) @binding(12) var zHalf: texture_2d<f32>;
@group(2) @binding(13) var texA: texture_2d<f32>;
@group(2) @binding(16) var hdrTex: texture_2d<f32>;
const SKY_Z = 6e4;
const AO_SLICES = 2;
const AO_STEPS = 3;
fn sat(x: f32) -> f32 { return clamp(x, 0.0, 1.0); }
fn luminance(c: vec3f) -> f32 { return dot(c, vec3f(0.2126, 0.7152, 0.0722)); }
fn ign(p: vec2f) -> f32 { return fract(52.9829189 * fract(dot(p, vec2f(0.06711056, 0.00583715)))); }
`+Ep+`
`+Op+`
`+Rp+`
`+Up+`
fn viewToWorld(v: vec3f) -> vec3f { return frame.camRight * v.x + frame.camUp * v.y + frame.camFwd * v.z; }
`+Fp+`
`+Dp+`
`+Wp+`
`+Hp+`
`+qp,files:["worlds/eric-ember-havens/havens/post/ao.wgsl","worlds/eric-ember-havens/havens/world/world.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-ember-havens/havens/world/cloudsky.wgsl","worlds/eric-ember-havens/havens/weather/weather.wgsl","worlds/eric-ember-havens/havens/post/fxu.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/fullscreen.wgsl"],runs:[1,2,4,14,2,29,17,2,34,18,1,9,38,1,31,39,1,33,40,1,36,42,1,39,43,1,43,45,1,46,47,1,49,48,1,51,49,1,54,51,1,60,52,1,72,61,1,83,63,1,87,71,1,97,76,1,105,78,1,109,82,1,115,86,1,124,96,1,137,106,1,290,111,1,333,127,1,351,132,1,378,136,1,384,141,1,452,144,1,456,160,1,500,186,3,9,194,3,19,199,3,25,203,3,32,209,3,39,213,3,44,215,3,47,218,4,10,226,4,19,231,4,25,236,5,3,243,5,11,245,6,2,253,0,13,257,0,19,260,0,23,276,0,40,281,0,47,293,0,61,300,0,69,310,0,80,322,0,93,371,0,143,382,0,156,400,0,175,408,0,185,412,0,190],reflect:{structs:{Frame:ve,World:Pe,CloudSky:Ie,WeatherU:Ee,FXU:Eo,FullscreenOut:ht},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},world:{name:"world",group:0,binding:1,kind:"uniform",type:"World",struct:"World"},cloudSky:{name:"cloudSky",group:3,binding:9,kind:"uniform",type:"CloudSky",struct:"CloudSky"},weatherU:{name:"weatherU",group:3,binding:11,kind:"uniform",type:"WeatherU",struct:"WeatherU"},FX:{name:"FX",group:2,binding:10,kind:"uniform",type:"FXU",struct:"FXU"},skyIrradiance:{name:"skyIrradiance",group:3,binding:5,kind:"storage",type:"array<vec4f,4>",elem:"vec4f",access:"read"},transmittanceLut:{name:"transmittanceLut",group:3,binding:0,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},multiScatLut:{name:"multiScatLut",group:3,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},skyViewLut:{name:"skyViewLut",group:3,binding:2,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},aerialLut:{name:"aerialLut",group:3,binding:3,kind:"texture",type:"texture_3d<f32>",texture:{dim:"3d",sample:"float",multisampled:!1}},shadowMap:{name:"shadowMap",group:3,binding:4,kind:"texture",type:"texture_depth_2d_array",texture:{dim:"2d-array",sample:"depth",multisampled:!1}},heights:{name:"heights",group:3,binding:6,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},terrainShadow:{name:"terrainShadow",group:3,binding:7,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},auroraDome:{name:"auroraDome",group:3,binding:10,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},cloudShadowTex:{name:"cloudShadowTex",group:3,binding:8,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},sceneZ:{name:"sceneZ",group:2,binding:11,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},zHalf:{name:"zHalf",group:2,binding:12,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},texA:{name:"texA",group:2,binding:13,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},hdrTex:{name:"hdrTex",group:2,binding:16,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs_fullscreen",stage:"vertex",resources:[],overrides:[]},{name:"prep",stage:"fragment",resources:["sceneZ"],overrides:[],targets:1,targetLocations:[0]},{name:"zdown",stage:"fragment",resources:["texA"],overrides:[],targets:1,targetLocations:[0]},{name:"ao",stage:"fragment",resources:["sceneZ","frame","FX","zHalf","world","shadowMap","samp_shadow","terrainShadow","samp_linear","transmittanceLut","cloudSky","weatherU","cloudShadowTex","skyIrradiance","auroraDome"],overrides:[],targets:1,targetLocations:[0]},{name:"blur",stage:"fragment",resources:["zHalf","texA","hdrTex","samp_linear"],overrides:[],targets:1,targetLocations:[0]},{name:"apply",stage:"fragment",resources:["sceneZ","zHalf","texA"],overrides:[],targets:1,targetLocations:[0]}],overrides:{}}}),Bp=`struct Frame {
  viewProj: mat4x4f,
  _p1: mat4x4f,
  _p2: mat4x4f,
  _p3: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  _p7: vec3f, _p8: f32,
  camFwd: vec3f, _p10: f32,
  _p11: vec3f, _p12: f32,
  _p13: vec3f, _p14: u32,
  _p15: vec2f, _p16: vec2f,
  _p17: vec2f, fovY: f32, aspect: f32,
}`,$p=`fn skyOpen(uv: vec2f) -> f32 {
  let dim = vec2f(textureDimensions(sceneZ));
  let px = vec2i(clamp(uv, vec2f(0.0), vec2f(0.9999)) * dim);
  let z = textureLoad(sceneZ, px, 0).x;
  let open = z >= SKY;
  return select(0.0, saturate(textureLoad(hdrTex, px, 0).a), open);
}`,Vp=`@compute @workgroup_size(64) fn measure(@builtin(local_invocation_index) li: u32) {
  let s = keyOnScreen();
  let r = sqrt((f32(li) + 0.5) / 64.0) * 2.0;
  let a = f32(li) * 2.39996323;
  let k = tan(SUN_RADIUS) / tan(frame.fovY * 0.5) * 0.5;
  let uv = s.xy + vec2f(cos(a) / frame.aspect, sin(a)) * r * k;
  let inside = all(uv >= vec2f(0.0)) && all(uv <= vec2f(1.0));
  wgV[li] = select(0.7, skyOpen(uv), inside) * select(0.0, 1.0, s.z > 0.0);
  let dim = vec2f(textureDimensions(sceneZ));
  let c = vec2f(0.5) + vec2f(f32(li % 8u) - 3.5, f32(li / 8u) - 3.5) * 0.004;
  wgZ[li] = min(textureLoad(sceneZ, vec2i(c * dim), 0).x, 2.0e4);
  workgroupBarrier();
  var n = 32u;
  while (n > 0u) {
    if (li < n) { wgV[li] += wgV[li + n]; wgZ[li] = min(wgZ[li], wgZ[li + n]); }
    workgroupBarrier();
    n = n / 2u;
  }
  if (li == 0u) {
    let v = wgV[0] / 64.0;
    let first = fxState[3] < 0.5;
    fxState[0] = select(mix(fxState[0], v, 0.25), v, first);
    let z = max(wgZ[0], 0.3);
    fxState[1] = select(exp(mix(log(max(fxState[1], 0.3)), log(z), 0.12)), z, first);
    fxState[3] = 1.0;
  }
}`,Gp=`@fragment fn shafts(i: FullscreenOut) -> @location(0) vec4f {
  let s = keyOnScreen();
  if (s.z <= 0.0) { return vec4f(0.0); }
  var dir = s.xy - i.uv;
  let len = length(dir * vec2f(frame.aspect, 1.0));
  dir *= min(1.0, FX.rays.y / max(len, 1e-5));
  let jit = ign(i.pos.xy + f32(u32(FX.misc.x) % 64u) * 5.588);
  let off = max(max(-s.x, s.x - 1.0), max(-s.y, s.y - 1.0));
  let outside = 0.6 * smoothstep(0.5, 0.15, off);
  var acc = 0.0; var ws = 0.0; var w = 1.0;
  if (SHAFT_PASS == 0u) {
    let step = dir / f32(SHAFT_N);
    for (var k = 0; k < SHAFT_N; k++) {
      let q = i.uv + step * (f32(k) + jit);
      let inside = all(q >= vec2f(0.0)) && all(q <= vec2f(1.0));
      acc += select(outside, textureSampleLevel(src, samp_linear, q, 0.0).r, inside) * w;
      ws += w; w *= FX.rays.z;
    }
  } else {
    let step = dir / f32(SHAFT_N * SHAFT_N);
    let decay = pow(FX.rays.z, 1.0 / f32(SHAFT_N));
    for (var k = 0; k < SHAFT_N; k++) {
      acc += textureSampleLevel(src, samp_linear, i.uv + step * (f32(k) + jit), 0.0).r * w;
      ws += w; w *= decay;
    }
  }
  return vec4f(acc / ws, 0.0, 0.0, 1.0);
}`,jp=`fn coc(z: f32) -> f32 {
  let k = f32(textureDimensions(sceneZ).y) / 1080.0;
  return min(FX.dof.z * abs(1.0 - focusDist() / max(z, 0.05)), FX.dof.w) * k;
}`,Kp=`@fragment fn dof(i: FullscreenOut) -> @location(0) vec4f {
  let dim = vec2f(textureDimensions(sceneZ));
  let zc = textureLoad(sceneZ, vec2i(i.uv * dim), 0).x;
  let cc = coc(min(zc, 1e6));
  var acc = vec3f(0.0); var ws = 0.0;
  let R = max(cc, 1.0);
  for (var k = 0; k < 40; k++) {
    let f = (f32(k) + 0.5) / 40.0;
    let a = f32(k) * 2.39996323;
    let o = vec2f(cos(a), sin(a)) * sqrt(f) * R;
    let q = i.uv + o / dim;
    let zt = textureLoad(sceneZ, vec2i(clamp(q, vec2f(0.0), vec2f(0.9999)) * dim), 0).x;
    let ct = coc(min(zt, 1e6));
    let reach = select(min(ct, cc), max(ct, cc), zt < zc);
    let w = saturate(reach - length(o) + 1.0);
    acc += textureSampleLevel(src, samp_linear, q, 0.0).rgb * w;
    ws += w;
  }
  return vec4f(acc / max(ws, 1e-4), cc);
}`,Un=ce({id:"worlds/eric-ember-havens/havens/post/rays.wgsl",label:"rays",code:Bp+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(2) var samp_linear: sampler;
struct World {
  sunDir: vec3f,
}
@group(0) @binding(1) var<uniform> world: World;
struct FXU {
  rays: vec4f,
  _p1: vec4f,
  _p2: vec4f,
  _p3: vec4f,
  dof: vec4f,
  _p5: vec4f,
  misc: vec4f,
}
@group(2) @binding(10) var<uniform> FX: FXU;
`+Pl+`
struct FullscreenOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f }
`+pt+`
@group(2) @binding(11) var sceneZ: texture_2d<f32>;
@group(2) @binding(12) var hdrTex: texture_2d<f32>;
@group(2) @binding(13) var src: texture_2d<f32>;
@group(2) @binding(14) var<storage, read_write> fxState: array<f32, 4>;
@group(2) @binding(15) var<storage, read> fxRead: array<f32, 4>;
const SKY = 6e4;
const SUN_RADIUS = 0.00467;
fn ign(p: vec2f) -> f32 { return fract(52.9829189 * fract(dot(p, vec2f(0.06711056, 0.00583715)))); }
`+$p+`
var<workgroup> wgV: array<f32, 64>;
var<workgroup> wgZ: array<f32, 64>;
`+Vp+`
@fragment fn skymask(i: FullscreenOut) -> @location(0) vec4f { return vec4f(skyOpen(i.uv), 0.0, 0.0, 1.0); }
override SHAFT_PASS: u32 = 0u;
const SHAFT_N = 24;
`+Gp+`
fn focusDist() -> f32 { return select(fxRead[1], FX.dof.y, FX.dof.y > 0.0); }
`+jp+`
`+Kp,files:["worlds/eric-ember-havens/havens/post/rays.wgsl","worlds/eric-ember-havens/havens/world/world.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-ember-havens/havens/world/cloudsky.wgsl","worlds/eric-ember-havens/havens/weather/weather.wgsl","worlds/eric-ember-havens/havens/post/fxu.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/fullscreen.wgsl"],runs:[1,2,4,15,2,29,18,1,9,20,1,36,22,5,3,32,5,15,37,6,2,45,0,12,50,0,19,52,0,22,53,0,25,60,0,34,62,0,37,64,0,40,69,0,46,70,0,48,83,0,62,84,0,64,89,0,71,90,0,73,92,0,76,99,0,85,111,0,98,120,0,109,121,0,111,125,0,116,138,0,130],reflect:{structs:{Frame:ve,World:Pe,CloudSky:Ie,WeatherU:Ee,FXU:Eo,FullscreenOut:ht},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},world:{name:"world",group:0,binding:1,kind:"uniform",type:"World",struct:"World"},cloudSky:{name:"cloudSky",group:3,binding:9,kind:"uniform",type:"CloudSky",struct:"CloudSky"},weatherU:{name:"weatherU",group:3,binding:11,kind:"uniform",type:"WeatherU",struct:"WeatherU"},FX:{name:"FX",group:2,binding:10,kind:"uniform",type:"FXU",struct:"FXU"},skyIrradiance:{name:"skyIrradiance",group:3,binding:5,kind:"storage",type:"array<vec4f,4>",elem:"vec4f",access:"read"},fxState:{name:"fxState",group:2,binding:14,kind:"storage",type:"array<f32,4>",elem:"f32",access:"read_write"},fxRead:{name:"fxRead",group:2,binding:15,kind:"storage",type:"array<f32,4>",elem:"f32",access:"read"},transmittanceLut:{name:"transmittanceLut",group:3,binding:0,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},multiScatLut:{name:"multiScatLut",group:3,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},skyViewLut:{name:"skyViewLut",group:3,binding:2,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},aerialLut:{name:"aerialLut",group:3,binding:3,kind:"texture",type:"texture_3d<f32>",texture:{dim:"3d",sample:"float",multisampled:!1}},shadowMap:{name:"shadowMap",group:3,binding:4,kind:"texture",type:"texture_depth_2d_array",texture:{dim:"2d-array",sample:"depth",multisampled:!1}},heights:{name:"heights",group:3,binding:6,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},terrainShadow:{name:"terrainShadow",group:3,binding:7,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},auroraDome:{name:"auroraDome",group:3,binding:10,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},cloudShadowTex:{name:"cloudShadowTex",group:3,binding:8,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},sceneZ:{name:"sceneZ",group:2,binding:11,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},hdrTex:{name:"hdrTex",group:2,binding:12,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},src:{name:"src",group:2,binding:13,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs_fullscreen",stage:"vertex",resources:[],overrides:[]},{name:"skymask",stage:"fragment",resources:["sceneZ","hdrTex"],overrides:[],targets:1,targetLocations:[0]},{name:"shafts",stage:"fragment",resources:["frame","world","FX","src","samp_linear"],overrides:["SHAFT_PASS"],targets:1,targetLocations:[0]},{name:"dof",stage:"fragment",resources:["sceneZ","FX","fxRead","src","samp_linear"],overrides:[],targets:1,targetLocations:[0]},{name:"measure",stage:"compute",resources:["frame","world","sceneZ","hdrTex","fxState"],overrides:[],workgroupSize:[64,1,1]}],overrides:{SHAFT_PASS:{type:"u32"}}}});class Zp{constructor(e,n,t){this.kit=e,this.hdr=n,this.depth=t;const s=this.settings;Q.ao||(s.ao=0),this.u=e.uniforms(Un.structs.FXU,"fx"),this.state=e.storage({label:"fx.state",size:16,usage:["storage","copy-dst","copy-src"]}),this.state.write(new Float32Array([1,10,0,0])),this.sceneZ=e.texture({label:"sceneZ",format:Q.sceneDepthFormat,size:"render",usage:["render","sample"]}),this.zPass=e.pass({label:"sceneZ",color:[{target:this.sceneZ,clear:[0,0,0,0]}]}),this.zPass.fullscreen(t.samples>1?Tp:Np,{label:"sceneZ",bind:{depth:t}});const r=(o,i,l=1)=>e.texture({label:o,format:i,size:"render",scale:.5,mips:l,usage:["render","sample"]});if(this.overlay=e.pass({label:"overlay",color:[{target:n,clear:!1}]}),Q.ao){const o=r("ao.z","r32float","full"),i=r("ao.raw","rgba16float"),l=r("ao.blur","rgba16float"),c=()=>s.ao>0,f=(u,h,p,m=[0,0,0,0])=>{const g=e.pass({label:u,color:[{target:h,clear:m}],enabled:p});return this.aoPasses.push(g),g};f("ao.prep",o.mip(0),c).fullscreen(xs,{label:"ao.prep",fragment:"prep",bind:{sceneZ:this.sceneZ}});for(let u=1;u<3;u++)f(`ao.z${u}`,o.mip(u),c).fullscreen(xs,{label:`ao.z${u}`,fragment:"zdown",bind:{texA:o.mip(u-1)}});f("ao",i,c).fullscreen(xs,{label:"ao",fragment:"ao",bind:{FX:this.u,sceneZ:this.sceneZ,zHalf:o}}),f("ao.blur",l,c).fullscreen(xs,{label:"ao.blur",fragment:"blur",bind:{FX:this.u,zHalf:o,texA:i,hdrTex:n}});const d={color:{srcFactor:"dst",dstFactor:"zero",operation:"add"},alpha:{srcFactor:"zero",dstFactor:"one",operation:"add"}};this.overlay.fullscreen(xs,{label:"ao.apply",fragment:"apply",blend:d,bind:{FX:this.u,sceneZ:this.sceneZ,zHalf:o,texA:l},enabled:c})}this.shaftB=Q.rays?e.texture({label:"rays.b",format:"r16float",size:"render",scale:.25,usage:["render","sample"]}):e.texture({label:"rays.b",format:"r16float",size:[1,1],usage:["render","sample"]}),this.dofTex=Q.rays?r("dof","rgba16float"):e.texture({label:"dof",format:"rgba16float",size:[1,1],usage:["render","sample"]})}settings={ao:Q.ao?1:0,aoRadius:.9,rays:Q.rays?1.5:0,raysLength:.55,raysAir:300,flare:1,glare:.6,streak:0,aberration:.5,sharpen:.35,grain:.02,halation:.4,grade:1,bloomRadius:.6,dof:!1,focus:0,aperture:8,dofMax:18};sceneZ;u;state;zPass;overlay;aoPasses=[];after=[];shaftB;dofTex;frame=0;attach(e){const n=this.kit,t=this.settings,s=h=>n.texture({label:h,format:"r16float",size:"render",scale:.25,usage:["render","sample"]}),r=n.texture({label:"rays.mask",format:"r16float",size:"render",scale:.5,usage:["render","sample"]}),o=s("rays.a"),i=n.compute(Un,{label:"fx.measure",entry:"measure",workgroups:[1],bind:{FX:this.u,sceneZ:this.sceneZ,hdrTex:this.hdr,fxState:this.state}}),l=()=>t.rays>0;if(!Q.rays){this.after=[i];return}const c=n.pass({label:"rays.mask",color:[{target:r,clear:[0,0,0,0]}],enabled:l});c.fullscreen(Un,{label:"rays.mask",fragment:"skymask",bind:{sceneZ:this.sceneZ,hdrTex:this.hdr}});const f=n.pass({label:"rays.0",color:[{target:o,clear:[0,0,0,0]}],enabled:l});f.fullscreen(Un,{label:"rays.0",fragment:"shafts",constants:{SHAFT_PASS:0},bind:{FX:this.u,src:r}});const d=n.pass({label:"rays.1",color:[{target:this.shaftB,clear:[0,0,0,0]}],enabled:l});d.fullscreen(Un,{label:"rays.1",fragment:"shafts",constants:{SHAFT_PASS:1},bind:{FX:this.u,src:o}});const u=n.pass({label:"dof",color:[{target:this.dofTex,clear:[0,0,0,0]}],enabled:()=>t.dof});u.fullscreen(Un,{label:"dof",fragment:"dof",bind:{FX:this.u,sceneZ:this.sceneZ,src:e,fxRead:this.state}}),this.after=[i,c,f,d,u]}bindings(){return{FX:this.u,fxSceneZ:this.sceneZ,fxRead:this.state,fxShafts:this.shaftB,fxDof:this.dofTex}}get bloomWeight(){return .55+.9*this.settings.bloomRadius}levels=6;bloomNorm(){let e=0,n=1;for(let t=0;t<this.levels;t++)e+=n,n*=this.bloomWeight;return 6/e}beforeOverlay=()=>[];pre(){return this.setU(),[this.zPass,...this.aoPasses,...this.beforeOverlay(),this.overlay]}setU(){const e=this.settings;this.u.set({rays:[e.rays,e.raysLength,.93,e.raysAir],flare:[e.flare,e.glare,e.streak,0],lens:[e.aberration,Math.min(1,e.sharpen*(1+(1-this.kit.renderScale)*.9)),e.grain,e.halation],grade:[e.grade,this.bloomNorm(),0,0],dof:[e.dof?1:0,e.focus,e.aperture,e.dofMax],ao:[e.ao,e.aoRadius,40,260],misc:[this.frame++,0,0,0]})}passes(){return this.after}}const Yp={name:"MotionU",size:80,align:16,fields:[{name:"a",offset:0,size:16,type:"vec4f"},{name:"her",offset:16,size:16,type:"vec4f"},{name:"herV",offset:32,size:16,type:"vec4f"},{name:"speed",offset:48,size:16,type:"vec4f"},{name:"deal",offset:64,size:16,type:"vec4f"}]},Xp=`struct Frame {
  _p0: mat4x4f,
  _p1: mat4x4f,
  _p2: mat4x4f,
  invViewProj: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  prevViewProj: mat4x4f,
  _p7: vec3f, _p8: f32,
  _p9: vec3f, _p10: f32,
  _p11: vec3f, near: f32,
}`,Qp="fn lhash(p: vec2f) -> f32 { var q = fract(vec3f(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }",Jp=`fn speedLines(c0: vec3f, c: vec2i, dim: vec2i) -> vec3f {
  let S = MU.speed;
  if (S.x <= 0.001) { return c0; }
  let res = vec2f(dim);
  let uv = (vec2f(c) + 0.5) / res;
  let asp = res.x / res.y;
  let d = (uv - vec2f(0.5, MU.deal.y)) * vec2f(asp, 1.0);
  let r = length(d);
  let ang = atan2(d.y, d.x);
  let col = c0;
  let u = fract(ang / 6.2832 + 0.5) * S.y;
  let bin = floor(u);
  let h = lhash(vec2f(bin, MU.deal.x));
  let h2 = lhash(vec2f(bin * 1.7 + 0.3, MU.deal.x + 3.1));
  let off = abs(fract(u) - 0.5);
  let thick = 0.05 + 0.08 * h2;
  let start = S.w + 0.3 * h2;
  let reach = S.z * (0.5 + 0.5 * h);
  let along = smoothstep(start, start + 0.14, r) * (1.0 - smoothstep(start + reach * 0.55, start + reach, r));
  let lines = smoothstep(thick, thick * 0.3, off) * step(0.66, h) * along * smoothstep(0.25, 0.75, r);
  let lift = col * 1.7 + vec3f(1.0, 0.98, 0.94) * (0.35 / max(world.exposure, 1e-6));
  return mix(col, lift, lines * S.x * 0.32);
}`,em=`@fragment fn fs(i: FullscreenOut) -> @location(0) vec4f {
  let dim = vec2i(textureDimensions(src));
  let c = clamp(vec2i(i.uv * vec2f(dim)), vec2i(0), dim - 1);
  let srcC = textureLoad(src, c, 0);
  let d = depthAt(c);
  let uv = (vec2f(c) + 0.5) / vec2f(dim);
  let wp = frame.invViewProj * vec4f(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0, d, 1.0);
  let pc = frame.prevViewProj * wp;
  if (pc.w <= 1e-6) { return vec4f(speedLines(srcC.rgb, c, dim), srcC.a); }
  let puv = vec2f(pc.x / pc.w * 0.5 + 0.5, 0.5 - pc.y / pc.w * 0.5);
  let ld = frame.near / d;
  let onHer = MU.her.z > 0.0 && distance(vec2f(c), MU.her.xy) < MU.her.z && abs(ld - MU.her.w) < 1.5;
  var vel = select((uv - puv) * vec2f(dim), MU.herV.xy, onHer) * MU.a.x * smoothstep(MU.a.z, MU.a.w, ld);
  let L = length(vel);
  if (L < 0.75) { return vec4f(speedLines(srcC.rgb, c, dim), srcC.a); }
  vel *= min(1.0, MU.a.y / L);
  let j = fract(52.9829189 * fract(dot(vec2f(c), vec2f(0.06711056, 0.00583715))));
  let n = i32(clamp(MU.herV.z, 4.0, 32.0));
  var acc = vec3f(0.0);
  var ws = 0.0;
  for (var k = 0; k < n; k++) {
    let q = clamp(vec2i(vec2f(c) + vel * ((f32(k) + j) / f32(n) - 0.5)), vec2i(0), dim - 1);
    let lq = frame.near / depthAt(q);
    let qHer = MU.her.z > 0.0 && distance(vec2f(q), MU.her.xy) < MU.her.z && abs(lq - MU.her.w) < 1.5;
    let w = select(1.0, 0.0, (lq < ld * 0.6 && lq < MU.a.w) || (qHer && !onHer));
    acc += textureLoad(src, q, 0).rgb * w;
    ws += w;
  }
  return vec4f(speedLines(select(srcC.rgb, acc / ws, ws > 0.5), c, dim), srcC.a);
}`,K0=ce({id:"worlds/eric-ember-havens/havens/post/motionblur.wgsl",label:"motionblur",code:`@group(2) @binding(2) var depth: texture_depth_multisampled_2d;
`+Xp+`
@group(0) @binding(0) var<uniform> frame: Frame;
struct World {
  _p0: vec3f, _p1: f32,
  _p2: vec3f, exposure: f32,
}
@group(0) @binding(1) var<uniform> world: World;
struct FullscreenOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f }
`+pt+`
struct MotionU {
  a: vec4f,
  her: vec4f,
  herV: vec4f,
  speed: vec4f,
  deal: vec4f,
}
@group(2) @binding(0) var<uniform> MU: MotionU;
@group(2) @binding(1) var src: texture_2d<f32>;
fn depthAt(c: vec2i) -> f32 { return max(textureLoad(depth, c, 0), 1e-7); }
`+Qp+`
`+Jp+`
`+em,files:["worlds/eric-ember-havens/havens/post/motionblur.wgsl","worlds/eric-ember-havens/havens/post/motionblur.body.wgsl","worlds/eric-ember-havens/havens/world/world.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-ember-havens/havens/world/cloudsky.wgsl","worlds/eric-ember-havens/havens/weather/weather.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/fullscreen.wgsl"],runs:[1,0,2,2,3,4,13,3,29,15,2,9,18,2,36,20,6,2,28,1,12,37,1,22,39,1,26,49,1,37,58,1,47,59,1,49,62,1,53,68,1,60,85,1,78],reflect:{structs:{Frame:ve,World:Pe,CloudSky:Ie,WeatherU:Ee,FullscreenOut:ht,MotionU:Yp},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},world:{name:"world",group:0,binding:1,kind:"uniform",type:"World",struct:"World"},cloudSky:{name:"cloudSky",group:3,binding:9,kind:"uniform",type:"CloudSky",struct:"CloudSky"},weatherU:{name:"weatherU",group:3,binding:11,kind:"uniform",type:"WeatherU",struct:"WeatherU"},MU:{name:"MU",group:2,binding:0,kind:"uniform",type:"MotionU",struct:"MotionU"},skyIrradiance:{name:"skyIrradiance",group:3,binding:5,kind:"storage",type:"array<vec4f,4>",elem:"vec4f",access:"read"},depth:{name:"depth",group:2,binding:2,kind:"texture",type:"texture_depth_multisampled_2d",texture:{dim:"2d",sample:"depth",multisampled:!0}},transmittanceLut:{name:"transmittanceLut",group:3,binding:0,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},multiScatLut:{name:"multiScatLut",group:3,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},skyViewLut:{name:"skyViewLut",group:3,binding:2,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},aerialLut:{name:"aerialLut",group:3,binding:3,kind:"texture",type:"texture_3d<f32>",texture:{dim:"3d",sample:"float",multisampled:!1}},shadowMap:{name:"shadowMap",group:3,binding:4,kind:"texture",type:"texture_depth_2d_array",texture:{dim:"2d-array",sample:"depth",multisampled:!1}},heights:{name:"heights",group:3,binding:6,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},terrainShadow:{name:"terrainShadow",group:3,binding:7,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},auroraDome:{name:"auroraDome",group:3,binding:10,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},cloudShadowTex:{name:"cloudShadowTex",group:3,binding:8,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},src:{name:"src",group:2,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs_fullscreen",stage:"vertex",resources:[],overrides:[]},{name:"fs",stage:"fragment",resources:["src","depth","frame","MU","world"],overrides:[],targets:1,targetLocations:[0]}],overrides:{}}});class tm{out;u;pass;settings={shutter:0,maxPx:40,near0:1.2,near1:3.5,taps:10};speed={w:0,lines:150,reach:.7,clear:.36,middle:.48,deal:0};her=null;constructor(e,n,t){this.out=e.texture({label:"hdr.blurred",format:"rgba16float",size:Q.motionBlur?"render":[1,1]}),this.u=e.uniforms(K0.structs.MotionU,"motionblur"),this.pass=e.pass({label:"motionblur",color:[{target:this.out,clear:!1}]}),Q.motionBlur&&this.pass.fullscreen(K0,{label:"motionblur",bind:{MU:this.u,src:n,depth:t}})}allowed=Q.motionBlur;capable=!0;get active(){return this.capable&&this.allowed&&(this.settings.shutter>.001||this.speed.w>.001)}run(e){if(!this.active)return[];const n=this.settings,t=this.her;return this.u.set({a:[n.shutter,n.maxPx*e/1080,n.near0,n.near1],her:t?[t.x,t.y,t.r,t.d]:[0,0,0,0],herV:t?[t.vx,t.vy,n.taps,0]:[0,0,n.taps,0],speed:[this.speed.w,this.speed.lines,this.speed.reach,this.speed.clear],deal:[this.speed.deal,this.speed.middle,0,0]}),[this.pass]}}class nm{constructor(e,n,t,s=6,r="screen"){this.kit=e,this.u=e.uniforms(ca.structs.Post,"post"),this.fx=new Zp(e,n,t);const o=t.samples>1,i=o?t:e.texture({label:"depth.stand-in",format:"depth32float",size:[4,4],samples:4});this.smudgeOn=o&&Q.smudge,this.smudged=this.smudgeOn?e.texture({label:"hdr.smudged",format:"rgba16float",size:"render"}):n,this.smudgeU=e.uniforms(j0.structs.SmudgeU,"smudge"),this.motionBlur=new tm(e,n,i),this.motionBlur.capable=o,this.motionBlur.allowed=Q.motionBlur;const l=new Qn(()=>this.motionBlur.active?this.motionBlur.out:n,"post.src");this.smudgeOn&&(this.smudgePass=e.pass({label:"smudge",color:[{target:this.smudged,clear:[0,0,0,0]}]}),this.smudgePass.fullscreen(j0,{label:"smudge",bind:{SU:this.smudgeU,src:l,depth:i}}));const c=this.smudged;let f=c;const d=[],u=r?s:0;for(let h=0;h<u;h++){const p=e.texture({label:`bloom${h}`,format:"rgba16float",size:"render",scale:.5**(h+1)}),m=e.uniforms(la.structs.BloomU,`bloom${h}`),g=f,v=e.pass({label:`bloom.down${h}`,color:[{target:p,clear:[0,0,0,0]}]});v.fullscreen(la,{label:`bloom.down${h}`,fragment:"down",bind:{B:m,src:g}}),this.bloomU.push(()=>m.set({texel:[1/g.width,1/g.height,h===0?1:0,0]})),this.passes.push(v),this.levels.push(p),f=p}for(let h=u-1;h>0;h--){const p=this.levels[h],m=this.levels[h-1],g=e.uniforms(la.structs.BloomU,`bloomUp${h}`),v=e.pass({label:`bloom.up${h}`,color:[{target:m,clear:!1}]});v.fullscreen(la,{label:`bloom.up${h}`,fragment:"up",blend:"add",bind:{B:g,src:p}}),this.bloomU.push(()=>g.set({texel:[1/p.width,1/p.height,this.fx.bloomWeight,0]})),d.push(v)}this.passes.push(...d),this.fx.levels=s,this.fx.attach(c),this.edgeAA=o?0:1,this.out=r?e.pass({label:"post",color:[{target:r,clear:[0,0,0,1]}]}):null,this.out?.fullscreen(ca,{label:"post",constants:{EDGE_AA:this.edgeAA},bind:{P:this.u,hdr:c,bloom:this.levels[0],...this.fx.bindings()}})}u;levels=[];passes=[];bloomU=[];out;settings={exposure:0,bloom:.045,vignette:.22,grain:0,saturation:1,contrast:1.08,warmth:0,punchy:.5,smudge:.8,smudgeStart:120,smudgeFull:700,smudgeRadius:1.6,glow:.3,glowFrom:5,nightVision:.4,split:1,rich:.07,layer:1};smudged;smudgeOn;smudgeU;smudgePass=null;edgeAA;fx;motionBlur;layer(e){const n={P:this.u,hdr:this.smudged,...this.fx.bindings()},t={EDGE_AA:this.edgeAA},s=this.kit.pass({label:"post.layer",color:[{target:e,clear:!1}]});s.fullscreen(ca,{label:"post.layer",fragment:"layer",blend:"alpha",constants:t,bind:n});const r=this.kit.pass({label:"post.layer.whole",color:[{target:e,clear:[0,0,0,1]}]});return r.fullscreen(ca,{label:"post.layer.whole",fragment:"layer",constants:t,bind:n}),{over:s,whole:r}}run(){const e=this.settings;this.u.set({ev:[e.exposure,e.bloom,e.vignette,e.grain],grade:[e.saturation,e.contrast,e.warmth,e.punchy],look:[e.glow,e.glowFrom,e.nightVision,e.split],look2:[e.rich,e.layer,0,0]}),this.smudgeU.set({p:[e.smudge,e.smudgeStart,e.smudgeFull,e.smudgeRadius]});for(const n of this.bloomU)n();return[...this.motionBlur.run(this.smudged.height),...this.smudgePass?[this.smudgePass]:[],...this.passes,...this.fx.passes(),...this.out?[this.out]:[]]}}class sm{constructor(e,n,t){this.pass=e,this.fallback=t;for(const o of n){const i={label:`slot:${o}`,enabled:!1,encode(){}};this.marks.set(o,i),e.draws.push(i)}const s=e.draw.bind(e);e.draw=((o,i)=>{const l=s(o,i),c=e.draws;return c.splice(c.lastIndexOf(l),1),c.splice(c.indexOf(this.marks.get(this.target??this.fallback)),0,l),l});const r=e.bundle.bind(e);e.bundle=(o=>{const i=r(o),l=e.draws;return l.splice(l.lastIndexOf(i),1),l.splice(l.indexOf(this.marks.get(this.target??this.fallback)),0,i),i})}marks=new Map;target=null;into(e,n){const t=this.target;this.target=e;try{return n()}finally{this.target=t}}}const am={name:"MatU",size:80,align:16,fields:[{name:"base",offset:0,size:16,type:"vec4f"},{name:"tex",offset:16,size:16,type:"vec4f"},{name:"look",offset:32,size:16,type:"vec4f"},{name:"glow",offset:48,size:16,type:"vec4f"},{name:"paint",offset:64,size:16,type:"vec4f"}]},rm={name:"ArchU",size:2960,align:16,fields:[{name:"mats",offset:0,size:2320,type:"array",array:{count:29,stride:80,elem:"struct",elemStruct:"MatU"}},{name:"night",offset:2320,size:16,type:"vec4f"},{name:"look",offset:2336,size:16,type:"vec4f"},{name:"pal",offset:2352,size:480,type:"array",array:{count:30,stride:16,elem:"vec4f"}},{name:"room",offset:2832,size:96,type:"array",array:{count:6,stride:16,elem:"vec4f"}},{name:"paint",offset:2928,size:16,type:"vec4f"},{name:"wear",offset:2944,size:16,type:"vec4f"}]},om={name:"VIn",size:96,align:16,fields:[{name:"piece",offset:0,size:4,type:"u32"},{name:"q",offset:16,size:16,type:"vec4u"},{name:"oct",offset:32,size:8,type:"vec2f"},{name:"uv",offset:40,size:8,type:"vec2f"},{name:"tint",offset:48,size:16,type:"vec4f"},{name:"night",offset:64,size:16,type:"vec4f"},{name:"fire",offset:80,size:4,type:"u32"}]},im={name:"VOut",size:112,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"p",offset:16,size:12,type:"vec3f"},{name:"n",offset:32,size:12,type:"vec3f"},{name:"uv",offset:48,size:8,type:"vec2f"},{name:"tint",offset:64,size:16,type:"vec4f"},{name:"lamp",offset:80,size:16,type:"vec4f"},{name:"id",offset:96,size:16,type:"vec4u"}]},lm={name:"ArchEye",size:80,align:16,fields:[{name:"at",offset:0,size:16,type:"vec4f"},{name:"viewProj",offset:16,size:64,type:"mat4x4f"}]},cm={name:"PartInst",size:32,align:16,fields:[{name:"p",offset:0,size:16,type:"vec4f"},{name:"k",offset:16,size:16,type:"vec4u"}]},fm={name:"PartIn",size:80,align:16,fields:[{name:"slot",offset:0,size:4,type:"u32"},{name:"p",offset:16,size:12,type:"vec3f"},{name:"oct",offset:32,size:8,type:"vec2f"},{name:"uv",offset:40,size:8,type:"vec2f"},{name:"tint",offset:48,size:16,type:"vec4f"},{name:"id",offset:64,size:4,type:"u32"}]},dm={name:"Tiled",size:32,align:16,fields:[{name:"c",offset:0,size:12,type:"vec3f"},{name:"grout",offset:12,size:4,type:"f32"},{name:"piece",offset:16,size:8,type:"vec2f"}]},um={name:"UvFrame",size:32,align:16,fields:[{name:"gu",offset:0,size:12,type:"vec3f"},{name:"gv",offset:16,size:12,type:"vec3f"}]},hm=`struct World {
  sunDir: vec3f, _p1: f32,
  moonDir: vec3f, exposure: f32,
  _p4: vec4f,
  cascades: array<mat4x4f, 4>,
  splits: vec4f,
  shadowParams: vec4f,
  site: vec4f,
  haze: vec4f,
  terrainLevels: array<vec4f, 5>,
  _p11: vec4f,
  sunTrue: vec4f,
  moon: vec4f,
  night: vec4f,
  _p15: vec4f, _p16: vec4f, _p17: vec4f,
  aurora0: vec4f,
  aurora1: vec4f,
  _p20: vec4f,
  _p21: vec4f,
  lamps: array<vec4f, 16>,
  glow: vec4f,
  cave: array<vec4f, 8>,
}`,pm=`struct ArchU {
  mats: array<MatU, 29>,
  night: vec4f,
  look: vec4f,
  pal: array<vec4f, 30>,
  room: array<vec4f, 6>,
  paint: vec4f,
  wear: vec4f,
}`,mm=`struct VIn {
  @builtin(instance_index) piece: u32,
  @location(0) q: vec4u,
  @location(1) oct: vec2f,
  @location(2) uv: vec2f,
  @location(3) tint: vec4f,
  @location(4) night: vec4f,
  @location(5) fire: u32,
}`,gm=`struct VOut {
  @builtin(position) pos: vec4f,
  @location(0) p: vec3f,
  @location(1) n: vec3f,
  @location(2) uv: vec2f,
  @location(3) @interpolate(perspective, centroid) tint: vec4f,
  @location(4) @interpolate(perspective, centroid) lamp: vec4f,
  @location(5) @interpolate(flat) id: vec4u,
}`,vm=`fn octNormal(e: vec2f) -> vec3f {
  var n = vec3f(e.x, e.y, 1.0 - abs(e.x) - abs(e.y));
  let t = max(-n.z, 0.0);
  n.x += select(t, -t, n.x >= 0.0);
  n.y += select(t, -t, n.y >= 0.0);
  return normalize(n);
}`,xm=`fn lightsOn() -> f32 {
  if (AU.night.w >= 0.0) { return AU.night.w; }
  return smoothstep(0.06, -0.08, world.sunTrue.y);
}`,ym=`fn liveLamps(p: vec3f, n: vec3f) -> vec3f {
  var e = vec3f(0.0);
  for (var i = 0u; i < 8u; i++) {
    let a = world.lamps[i * 2u];
    let b = world.lamps[i * 2u + 1u];
    if (a.w <= 0.0 || b.w > ARCH_LAMP) { continue; }
    let d = a.xyz - p;
    let d2 = max(dot(d, d), 0.04);
    let l = d * inverseSqrt(d2);
    var face = 1.0;
    var cosT = saturate(dot(n, l));
    if (b.w < 8.0) {
      let ax = vec3f(cos(b.w), 0.0, sin(b.w));
      face = smoothstep(-0.35, 0.15, dot(-l, ax));
      cosT = max(cosT, 0.45 * saturate(dot(n, ax)) * exp(-d2 * 0.6));
    }
    let win = saturate(1.0 - d2 / 196.0);
    e += b.rgb * a.w * face * cosT * win * win / d2;
  }
  return e;
}`,wm=`fn roomLocal(p: vec3f) -> vec3f {
  let d = p - AU.room[0].xyz;
  let c = AU.room[0].w;
  let s = AU.room[1].w;
  return vec3f(c * d.x - s * d.z, d.y, s * d.x + c * d.z);
}`,bm=`fn roomDir(v: vec3f) -> vec3f {
  let c = AU.room[0].w;
  let s = AU.room[1].w;
  return vec3f(c * v.x - s * v.z, v.y, s * v.x + c * v.z);
}`,_m=`fn roomWorld(q: vec3f) -> vec3f {
  let c = AU.room[0].w;
  let s = AU.room[1].w;
  return AU.room[0].xyz + vec3f(c * q.x + s * q.z, q.y, -s * q.x + c * q.z);
}`,km=`fn rectCover(d: vec2f, h: vec2f, e: f32) -> f32 {
  let k = h - abs(d);
  return saturate(min(k.x, k.y) / max(e, 1e-4) + 0.5);
}`,zm=`fn roomKey(q: vec3f, l: vec3f) -> f32 {
  let h = AU.room[1].xyz;
  let T = AU.room[4].x;
  var k = 0.0;
  if (l.x < -0.02) {
    let w = AU.room[2];
    let tIn = (-h.x - q.x) / l.x;
    let a = q + l * tIn;
    let b = q + l * (tIn + T / -l.x);
    let pen = 0.008 + 0.012 * tIn;
    let open = rectCover(vec2f(a.z - w.x, a.y - w.y), w.zw, pen) * rectCover(vec2f(b.z - w.x, b.y - w.y), w.zw, pen);
    if (open > 0.0) {
      let m = (a + b) * 0.5;
      let P = AU.room[4].y;
      let u = m.z - w.x;
      let v = m.y - w.y;
      let da = abs(fract((u + v) / P + 0.5) - 0.5) * P * 0.70711;
      let db = abs(fract((u - v) / P + 0.5) - 0.5) * P * 0.70711;
      let bars = 1.0 - smoothstep(AU.room[4].z - pen, AU.room[4].z + pen, min(da, db));
      let wn = roomWorld(b) + roomWorldDir(vec3f(-0.25, 0.0, 0.0));
      k = open * (1.0 - bars) * sunShadowFast(wn, roomWorldDir(vec3f(-1.0, 0.0, 0.0)));
    }
  }
  if (l.z > 0.02) {
    let d = AU.room[3];
    let tIn = (h.z - q.z) / l.z;
    let a = q + l * tIn;
    let b = q + l * (tIn + T / l.z);
    let pen = 0.008 + 0.012 * tIn;
    let open = rectCover(vec2f(a.x - d.x, a.y - d.y), d.zw, pen) * rectCover(vec2f(b.x - d.x, b.y - d.y), d.zw, pen);
    if (open > 0.0) {
      let wn = roomWorld(b) + roomWorldDir(vec3f(0.0, 0.0, 0.25));
      k = max(k, open * sunShadowFast(wn, roomWorldDir(vec3f(0.0, 0.0, 1.0))));
    }
  }
  return k;
}`,Mm=`fn roomWorldDir(v: vec3f) -> vec3f {
  let c = AU.room[0].w;
  let s = AU.room[1].w;
  return vec3f(c * v.x + s * v.z, v.y, -s * v.x + c * v.z);
}`,Sm=`fn roomAmbient(q: vec3f, n: vec3f, l: vec3f, sunE: vec3f) -> vec3f {
  let h = AU.room[1].xyz;
  let sky = dot(skyAmbient(vec3f(0.0, 1.0, 0.0)), LUMA);
  let w = AU.room[2];
  let d = AU.room[3];
  let toWin = vec3f(-h.x, w.y, w.x) - q;
  let toDoor = vec3f(d.x, d.y, h.z) - q;
  let fw = exp(-dot(toWin, toWin) / 3.0) * (0.55 + 0.45 * saturate(dot(n, normalize(toWin))));
  let fd = exp(-dot(toDoor, toDoor) / 5.0) * (0.55 + 0.45 * saturate(dot(n, normalize(toDoor))));
  let skyIn = sky * AU.room[4].w * (0.3 + 1.6 * fw + 1.8 * fd);
  var sunIn = 0.0;
  if (l.x < -0.02 && l.y > 0.0) {
    let wc = vec3f(-h.x, w.y, w.x);
    let spot = clamp(wc - l * ((wc.y + h.y) / l.y), -h + vec3f(0.3), h - vec3f(0.3));
    let toP = spot - q;
    let near = 1.0 / (1.0 + dot(toP, toP) * 0.3);
    let facing = 0.45 + 0.55 * saturate(dot(n, normalize(toP + vec3f(0.0, 0.3, 0.0))));
    sunIn = dot(sunE, LUMA) * 0.05 * saturate(-l.x) * (0.25 + near * facing);
  }
  sunIn += dot(sunE, LUMA) * 0.025 * saturate(l.z) * step(0.0, l.y) * (0.3 + fd);
  let lp = AU.room[5];
  let toL = lp.xyz - q;
  let t = world.site.z;
  let flick = 0.72 + 0.28 * noise2(vec2f(t * 6.5, 0.0)) + 0.08 * sin(t * 23.0);
  let fill = lp.w * flick * AU.night.x * held() * (0.5 + 0.5 * saturate(dot(n, normalize(toL)))) / (1.0 + dot(toL, toL) * 0.55) / PI;
  let up = 0.8 + 0.2 * -n.y;
  let near3 = exp(-max(h - abs(q), vec3f(0.0)) * 2.2);
  let occ = 1.0 - 0.42 * saturate(near3.x * near3.y + near3.y * near3.z + near3.x * near3.z);
  return ((skyIn + sunIn * up) * vec3f(1.0, 0.84, 0.72) + fill * vec3f(1.0, 0.9, 0.7)) * occ;
}`,Am=`fn cullTint(verdict: u32) -> vec3f {
  if (verdict == 2u) { return vec3f(2.4, 0.28, 0.22); }
  if (verdict == 3u) { return vec3f(0.3, 0.55, 2.0); }
  return vec3f(1.0);
}`,Lm=`fn _weft_orig_vs(v: VIn) -> VOut {
  let piece = v.piece & 0xffffffu;
  let p = latticePos(piece, v.q.xyz);
  var o: VOut;
  o.pos = AE.viewProj * vec4f(eyePos(piece, v.q.xyz), 1.0);
  o.p = p;
  o.n = octNormal(v.oct);
  o.uv = v.uv;
  o.tint = vec4f(v.tint.rgb * (255.0 / 128.0), v.tint.a);
  if (i32(AU.look.z) == 5) { o.tint = vec4f(o.tint.rgb * cullTint(v.piece >> 24u), o.tint.a); }
  let under = underground(p);
  let on = mix(lightsOn(), 1.0, under);
  var lamp = v.night.rgb * (v.night.a * v.night.a * RGBM_RANGE) * on;
  var gate = on;
  let fi = v.fire & 0xffffu;
  if (fi != 0xffffu) {
    let f = fires[fi];
    let t = world.site.z;
    let flick = 0.72 + 0.28 * noise2(vec2f(t * 6.5, f32(fi) * 7.31)) + 0.08 * sin(t * 23.0 + f32(fi));
    lamp += f.rgb * f.w * unpack2x16float(v.fire & 0x7fffffffu).y * flick;
    if ((v.fire >> 31u) == 1u) { gate = f.w * flick; }
  }
  o.lamp = vec4f(lamp * AU.night.x * mix(held(), 1.0 / max(world.exposure, 1e-6), under), gate);
  o.id = vec4u(v.q.w & 0xffu, v.q.w >> 8u, piece, 0u);
  return o;
}`,Tm=`fn _weft_orig_vsShadow(piece: u32, q: vec4u) -> vec4f {
  return frame.viewProj * vec4f(latticePos(piece & 0xffffffu, q.xyz), 1.0);
}`,Cm=`struct PartIn {
  @builtin(instance_index) slot: u32,
  @location(0) p: vec3f,
  @location(1) oct: vec2f,
  @location(2) uv: vec2f,
  @location(3) tint: vec4f,
  @location(4) id: u32,
}`,Nm=`fn partTurn(I: PartInst, q: vec3f) -> vec3f {
  let c = cos(I.p.w);
  let s = sin(I.p.w);
  return vec3f(c * q.x + s * q.z, q.y, -s * q.x + c * q.z);
}`,Pm=`fn _weft_orig_vsInst(v: PartIn) -> VOut {
  let k = partVis[v.slot];
  let I = partInsts[k];
  let p = I.p.xyz + partTurn(I, v.p * bitcast<f32>(I.k.x));
  var o: VOut;
  o.pos = frame.viewProj * vec4f(p, 1.0);
  o.p = p;
  o.n = normalize(partTurn(I, octNormal(v.oct)));
  o.uv = v.uv;
  o.tint = vec4f(v.tint.rgb * (255.0 / 128.0) * unpack4x8unorm(I.k.y).rgb * (255.0 / 128.0), v.tint.a);
  let L = unpack4x8unorm(I.k.z);
  let dir = unpack4x8snorm(I.k.w).xyz;
  let face = saturate(dot(o.n, dir) + (1.0 - length(dir)) * 0.5);
  let under = underground(p);
  let on = mix(lightsOn(), 1.0, under);
  let lamp = L.rgb * (L.a * L.a * RGBM_RANGE) * face * on;
  o.lamp = vec4f(lamp * AU.night.x * mix(held(), 1.0 / max(world.exposure, 1e-6), under), on);
  o.id = vec4u(v.id & 0xffu, (v.id >> 8u) & 0xffu, k, 0u);
  return o;
}`,Im=`fn _weft_orig_vsInstShadow(slot: u32, q: vec3f) -> vec4f {
  let I = partInsts[partVis[slot]];
  return frame.viewProj * vec4f(I.p.xyz + partTurn(I, q * bitcast<f32>(I.k.x)), 1.0);
}`,Em=`fn wander(p: vec3f, k: f32, seed: f32) -> vec3f {
  if (k <= 0.0) { return vec3f(1.0); }
  let q = p.xz + vec2f(p.y * 0.61, -p.y * 0.37);
  let a = fbm2(q * 0.035 + vec2f(seed * 17.3, seed * 5.1), 3) - 0.44;
  let b = noise2(q * 0.27 + vec2f(seed * 3.3, 11.0)) - 0.5;
  let val = 1.0 + (a * 0.3 + b * 0.12) * k;
  return val * vec3f(1.0 + a * 0.12 * k, 1.0, 1.0 - a * 0.16 * k);
}`,Om=`fn clothOf(uv: vec2f, tint: vec3f, fw: f32, base: vec3f) -> vec3f {
  let hi = max(tint.r, max(tint.g, tint.b));
  let sat = (hi - min(tint.r, min(tint.g, tint.b))) / max(hi, 1e-3);
  let alt = mix(vec3f(0.035, 0.26, 0.24), vec3f(0.8, 0.71, 0.52), smoothstep(0.18, 0.42, sat));
  let x = uv.x / 0.6;
  let e = max(fw / 0.6, 1e-4);
  let s = smoothstep(0.25 - e, 0.25 + e, abs(fract(x) - 0.5));
  let weave = 0.92 + 0.08 * noise2(uv * vec2f(43.0, 7.0));
  return mix(base * tint, alt, s) * weave;
}`,Rm=`fn paneOf(uv: vec2f, fw: vec2f) -> vec2f {
  let ex = max(fw, vec2f(1e-4));
  let up = 1.0 - smoothstep(0.035 - ex.x, 0.035 + ex.x, abs(uv.x - 0.5));
  let across = 1.0 - smoothstep(0.03 - ex.y, 0.03 + ex.y, abs(uv.y - 0.64));
  let rim = 1.0 - smoothstep(0.0, 0.05 + ex.x, min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y)));
  let fall = (0.7 + 0.45 * (1.0 - uv.y)) * (1.0 - 0.35 * smoothstep(0.2, 0.5, abs(uv.x - 0.5)));
  return vec2f(max(max(up, across), rim * 0.8), fall);
}`,Um=`fn palMix(p: u32, w: vec4f, wInk: f32) -> vec3f {
  return palC(p, 0u) * w.x + palC(p, 1u) * w.y + palC(p, 2u) * w.z + palC(p, 4u) * w.w + palC(p, 3u) * wInk;
}`,Fm=`fn star8(q: vec2f, r: f32) -> f32 {
  let a = abs(q);
  return min((a.x + a.y - r) * 0.70710678, max(a.x, a.y) - r * 0.70710678);
}`,Dm=`fn starField(t: vec2f, aa: f32, p: u32) -> Tiled {
  let ci = round(t);
  let q = t - ci;
  let sd = star8(q, 0.5);
  let alt = ((i32(ci.x) + i32(ci.y)) & 1) == 1;
  let starC = select(palC(p, 1u), palC(p, 2u), alt);
  let x = fract(t) - 0.5;
  let inStar = fillAA(sd, aa);
  var c = mix(palC(p, 0u), starC, inStar);
  c = mix(c, select(palC(p, 2u), palC(p, 1u), alt), fillAA((abs(x.x) + abs(x.y) - 0.1) * 0.70710678, aa) * (1.0 - inStar));
  let ros = star8(q, 0.17);
  c = mix(c, palC(p, 4u), fillAA(ros, aa));
  let ink = max(lineAA(abs(sd), 0.02, aa), lineAA(abs(ros), 0.011, aa));
  c = mix(c, palC(p, 3u), ink);
  return Tiled(c, ink, select(floor(t) + 0.5, ci, sd < 0.0));
}`,Wm=`fn starBand(t: vec2f, aa: f32, p: u32) -> Tiled {
  let ci = floor(t) + 0.5;
  let q = t - ci;
  let a = abs(q);
  let R = 0.37;
  let dA = (a.x + a.y - R) * 0.70710678;
  let dB = max(a.x, a.y) - R * 0.70710678;
  var c = mix(palC(p, 2u), palC(p, 1u), fillAA(min(dA, dB), aa));
  c = mix(c, palC(p, 0u), fillAA(star8(q, 0.12), aa));
  let dd = (0.5 - a.x + a.y - 0.13) * 0.70710678;
  c = mix(c, palC(p, 0u), fillAA(dd, aa));
  var ink = lineAA(abs(dd), 0.01, aa);
  let ed = a.y - 0.445;
  c = mix(c, palC(p, 0u), fillAA(-ed, aa));
  ink = max(ink, lineAA(abs(ed), 0.011, aa));
  c = mix(c, palC(p, 3u), ink);
  let rw = 0.04;
  let aTop = (q.x * q.y > 0.0) == (a.x > a.y);
  let dU = select(dA, dB, aTop);
  let dO = select(dB, dA, aTop);
  let gold = palC(p, 4u);
  let inkC = palC(p, 3u);
  c = mix(c, gold, lineAA(abs(dU), rw, aa));
  let eU = lineAA(abs(abs(dU) - rw), 0.01, aa);
  c = mix(c, inkC, eU);
  let oO = lineAA(abs(dO), rw, aa);
  c = mix(c, gold, oO);
  let eO = lineAA(abs(abs(dO) - rw), 0.01, aa);
  c = mix(c, inkC, eO);
  return Tiled(c, max(ink, max(eU * (1.0 - oO), eO)), ci);
}`,Hm=`fn chevronBorder(t: vec2f, aa: f32, p: u32) -> Tiled {
  let ci = floor(t) + 0.5;
  let q = t - ci;
  let a = abs(q);
  let E = 0.4;
  let k = 1.0 / sqrt(4.0 + 1.0 / (E * E));
  let dm = (a.x * 2.0 + a.y / E - 1.0) * k;
  let din = (a.x * 2.0 + a.y / E - 0.5) * k;
  let dh = (a.x * 2.0 + a.y / E - 0.16) * k;
  var c = palC(p, 0u);
  let chev = max(lineAA(abs(dm - 0.06), 0.017, aa), lineAA(abs(dm - 0.115), 0.017, aa)) * fillAA(a.y - 0.43, aa);
  c = mix(c, palC(p, 2u), chev);
  c = mix(c, palC(p, 1u), fillAA(dm, aa));
  c = mix(c, palC(p, 4u), fillAA(din, aa));
  c = mix(c, palC(p, 0u), fillAA(dh, aa));
  let ed = a.y - 0.445;
  c = mix(c, palC(p, 2u), fillAA(-ed, aa));
  let ink = max(max(lineAA(abs(dm), 0.016, aa), lineAA(abs(din), 0.01, aa)), lineAA(abs(ed), 0.011, aa));
  c = mix(c, palC(p, 3u), ink);
  return Tiled(c, ink, ci + select(vec2f(0.0), vec2f(0.0, 0.37), dm > 0.0));
}`,qm=`fn latticeAt(q: vec2f, aa: f32, grow: f32) -> vec3f {
  let S = 2.0;
  let kN = 0.89442719;
  let bd = abs(q.x - round(q.x));
  let bw = 0.085 + grow;
  var cov = lineAA(bd, bw, aa);
  var h = cov * sqrt(saturate(1.0 - bd * bd / (bw * bw)));
  let a1 = q.x + q.y / S;
  let a2 = q.x - q.y / S;
  let dg = min(abs(a1 - round(a1)), abs(a2 - round(a2))) * kN;
  let gw = 0.05 + grow;
  let cg = lineAA(dg, gw, aa);
  cov = max(cov, cg);
  h = max(h, cg * 0.8 * sqrt(saturate(1.0 - dg * dg / (gw * gw))));
  let cc = vec2f((floor(a1) + floor(a2) + 1.0) * 0.5, S * (floor(a1) - floor(a2)) * 0.5);
  let r = abs(q - cc);
  let dr = r.x + r.y / S;
  let iw = 0.032 + grow;
  let di = abs(dr - 0.27) * kN;
  let ci = lineAA(di, iw, aa);
  cov = max(cov, ci);
  h = max(h, ci * 0.6 * sqrt(saturate(1.0 - di * di / (iw * iw))));
  let whole = abs(fract(cc.x) - 0.5) < 0.25;
  let cs = select(0.0, fillAA((dr - 0.075 - grow) * kN, aa), whole);
  cov = max(cov, cs);
  h = max(h, cs * (0.9 - 4.0 * dr));
  let bq = abs(q);
  let bk = bq.x / 0.6 + bq.y / 0.95;
  let cb = fillAA((bk - 1.0) * 0.5 - grow, aa);
  let groove = 1.0 - smoothstep(0.0, 0.07, abs(bk - 0.62));
  h = max(h, cb * (1.25 + 0.35 * (1.0 - bk) - 0.4 * groove));
  cov = max(cov, cb);
  let gap = fillAA(bq.x - 0.016, aa) * (1.0 - cb);
  return vec3f(cov * (1.0 - gap), h * (1.0 - gap), gap);
}`,Bm=`fn envOf(r: vec3f, sunE: vec3f) -> vec3f {
  let sky = skyRadiance(normalize(vec3f(r.x, max(r.y, 0.02), r.z)));
  let ground = vec3f(0.42, 0.21, 0.12) * (sunE * max(world.sunDir.y, 0.0) / PI + skyAmbient(vec3f(0.0, 1.0, 0.0)));
  return mix(ground, sky, smoothstep(-0.15, 0.05, r.y));
}`,$m=`fn pieceColour(k: u32) -> vec3f {
  let h = hashU(k * 2654435761u + 17u);
  return vec3f(f32(h & 255u), f32((h >> 8u) & 255u), f32((h >> 16u) & 255u)) / 255.0 * 0.8 + 0.1;
}`,Vm=`fn cavernGlow(i: VOut, p: vec3f, n: vec3f, v: vec3f, fw: vec2f) -> vec3f {
  let ex = 1.0 / max(world.exposure, 1e-6);
  let k = f32(i.id.y) / 255.0;
  let t = world.site.z;
  if (i.id.x == 25u) {
    let along = i.tint.a;
    let hue = saturate((i.tint.r - 0.86) / 0.14);
    let L = normalize(vec3f(0.35, 0.85, 0.25) + v * 0.5);
    let f = dot(n, L);
    let rim = 1.0 - saturate(dot(n, v));
    let body = mix(CAVE_EMERALD, CAVE_MINT, smoothstep(0.1, 0.95, along) * (0.5 + 0.5 * hue));
    var col = mix(CAVE_DEEP * 1.3, CAVE_EMERALD * 0.75, step(-0.25, f));
    col = mix(col, body * 1.15, step(0.3, f));
    col = mix(col, CAVE_WHITE * 1.5, step(0.84, f) * smoothstep(0.4, 0.85, along));
    let breath = 0.9 + 0.1 * sin(t * 0.8 + p.x * 0.3 + p.z * 0.2);
    col = col * (0.55 + 0.45 * along) * breath + CAVE_MINT * smoothstep(0.6, 0.95, rim) * 0.25 * (0.4 + 0.6 * along);
    let ex2 = min(i.uv.x, 1.0 - i.uv.x) / max(fw.x, 1e-4);
    col = mix(col, CAVE_WHITE * 1.3, (1.0 - smoothstep(0.6, 1.6, ex2)) * (0.25 + 0.6 * along) * step(i.uv.x, 1.001));
    return col * (0.35 + 0.9 * k) * ex;
  }
  if (abs(n.y) < 0.6) {
    let fall = i.uv.y + t * 3.2;
    let a = noise2(vec2f(i.uv.x * 2.6, fall * 0.35));
    let b = noise2(vec2f(i.uv.x * 6.5 + 3.7, fall * 0.9));
    let streak = smoothstep(0.42, 0.78, a * 0.6 + b * 0.4);
    var col = mix(CAVE_EMERALD * 0.8, CAVE_MINT, streak);
    col = mix(col, CAVE_WHITE, smoothstep(0.72, 0.92, b) * 0.7);
    col = mix(col, CAVE_WHITE, smoothstep(1.4, 0.0, i.uv.y) * 0.65);
    return col * (0.6 + 0.9 * k) * ex;
  }
  let q = i.uv - vec2f(12.0);
  let r = length(q);
  let ring = 0.5 + 0.5 * sin(r * 3.2 - t * 2.6 + noise2(q * 0.7) * 2.0);
  let rings = smoothstep(0.82, 0.98, ring) * exp(-r * 0.16);
  let ripple = noise2(q * 1.6 + vec2f(t * 0.3, -t * 0.2));
  var col = mix(CAVE_DEEP * 1.4, CAVE_EMERALD, saturate(0.12 + 0.3 * ripple + 0.7 * exp(-r * 0.28)));
  col = mix(col, CAVE_MINT, rings * 0.75);
  col = mix(col, CAVE_WHITE, smoothstep(2.2, 0.4, r) * 0.6);
  return col * (0.5 + 0.8 * k) * ex;
}`,Gm=`fn uvFrame(n: vec3f, dpx: vec3f, dpy: vec3f, duvx: vec2f, duvy: vec2f) -> UvFrame {
  let r1 = cross(dpy, n);
  let r2 = cross(n, dpx);
  let det = dot(dpx, r1);
  if (abs(det) < 1e-14) { return UvFrame(vec3f(0.0), vec3f(0.0)); }
  return UvFrame((r1 * duvx.x + r2 * duvy.x) / det, (r1 * duvx.y + r2 * duvy.y) / det);
}`,jm=`fn groundUnder(p: vec3f, under: f32) -> f32 {
  var i = 0;
  for (; i < TERRAIN_LEVELS - 1; i++) {
    if (levelE(i, p.xz) < 0.85) { break; }
  }
  return heightAtLevel(i, p.xz) + CAVE_CARVE * under;
}`,Km=`fn sdSeg(q: vec2f, a: vec2f, b: vec2f) -> f32 {
  let qa = q - a;
  let ba = b - a;
  return length(qa - ba * saturate(dot(qa, ba) / max(dot(ba, ba), 1e-8)));
}`,Zm=`fn reliefGrad(n: vec3f, dpx: vec3f, dpy: vec3f, fx: f32, fy: f32) -> vec3f {
  let r1 = cross(dpy, n);
  let r2 = cross(n, dpx);
  let det = dot(dpx, r1);
  if (abs(det) < 1e-14) { return vec3f(0.0); }
  return (r1 * fx + r2 * fy) / det;
}`,Ym=`fn blocksOf(uv: vec2f, F: UvFrame, fpm: f32, full: bool, k: f32) -> Painted {
  let lu = max(length(F.gu), 1e-4);
  let lv = max(length(F.gv), 1e-4);
  let len = 1.0 / lu;
  let jd = uv.x - round(uv.x);
  let dm = abs(jd) * len;
  let ey = select(1e3, min(uv.y, 1.0 - uv.y) / lv, uv.y > -0.01 && uv.y < 1.01);
  let aa = max(fpm, 1e-4);
  let hb = hash22(vec2f(floor(uv.x) * 1.37, 7.7)) - 0.5;
  let tone = k * (1.0 - smoothstep(len * 0.08, len * 0.3, fpm));
  var c = (1.0 + hb.x * 0.12 * tone) * vec3f(1.0 + hb.y * 0.06 * tone, 1.0, 1.0 - hb.y * 0.06 * tone);
  c *= 1.0 - 0.42 * lineAA(dm, 0.0035, aa) * k;
  let near = 1.0 - smoothstep(0.012, 0.05, fpm);
  let worn = (1.0 - smoothstep(0.0, 0.035 + aa, ey)) + 0.6 * (1.0 - smoothstep(0.004, 0.03 + aa, dm));
  c *= 1.0 + 0.07 * saturate(worn) * near * k;
  var g = vec3f(0.0);
  if (full && near > 0.0) {
    let b = 0.025;
    let tj = saturate(dm / b);
    let te = saturate(ey / b);
    let sj = 0.004 * 6.0 * tj * (1.0 - tj) / b;
    let se = 0.004 * 6.0 * te * (1.0 - te) / b;
    g = F.gu * (sj * len * sign(jd)) + F.gv * (se / lv * select(-1.0, 1.0, uv.y < 0.5));
    g *= k * (1.0 - smoothstep(b * 0.3, b * 1.2, fpm));
  }
  return Painted(c, g);
}`,Xm=`fn plasterOf(c0: vec3f, s: f32, y: f32, hg: f32, wall: f32, fpm: f32, k: f32, full: bool, seed: f32, edge: f32) -> vec3f {
  var c = c0;
  let aa = max(fpm, 0.004);
  let top = 1.3 + 0.25 * (edge - 0.5);
  c *= mix(vec3f(1.0), DADO, (1.0 - smoothstep(top - 0.25 - aa, top + aa, hg)) * wall * k);
  let PC = vec2f(3.0, 2.4);
  let cell = floor(vec2f(s, y) / PC);
  let h1 = hash22(cell + vec2f(seed * 2.7, 19.1));
  let pf = (1.0 - smoothstep(0.12, 0.3, fpm)) * k * wall;
  if (h1.x < 0.22 && pf > 0.0) {
    let h2 = hash22(cell * 2.31 + vec2f(5.3, seed));
    let r = vec2f(0.3 + 0.45 * h1.y, 0.25 + 0.35 * fract(h1.x * 31.7));
    let d = vec2f(s, y) - (cell + 0.3 + 0.4 * h2) * PC;
    let sd = (length(d / r) - 1.0 + 0.28 * (noise2(d * 2.6 + h2 * 9.0) - 0.5)) * min(r.x, r.y);
    c *= mix(1.0, mix(0.94, 1.05, fract(h1.y * 7.3)), fillAA(sd, aa) * 0.9 * pf);
    c *= 1.0 - 0.07 * lineAA(abs(sd), 0.005, aa) * (0.4 + 0.6 * saturate(-d.y / r.y)) * pf;
  }
  if (!full) { return c; }
  let tf = (1.0 - smoothstep(0.02, 0.08, fpm)) * k * wall;
  if (tf > 0.0) {
    let q = vec2f(s, y);
    let a = noise2(vec2f(dot(q, vec2f(0.82, 0.57)) * 0.9, dot(q, vec2f(-0.57, 0.82)) * 3.4) + vec2f(seed * 5.0, 0.0));
    let b = noise2(vec2f(dot(q, vec2f(0.82, -0.57)) * 0.9, dot(q, vec2f(0.57, 0.82)) * 3.4) + vec2f(0.0, seed * 3.0));
    c *= 1.0 + (a + b - 1.0) * 0.06 * tf;
  }
  let cf = (1.0 - smoothstep(0.006, 0.02, fpm)) * k * wall;
  if (cf > 0.0) {
    let CC = vec2f(3.0, 2.6);
    let cc = floor(vec2f(s, y) / CC);
    let h3 = hash22(cc + vec2f(seed * 4.3, 41.0));
    if (h3.x < 0.16) {
      var a = (cc + vec2f(0.35, 0.55) + vec2f(0.3, 0.2) * hash22(cc * 1.9 + 7.0)) * CC;
      var dir = normalize(vec2f(h3.y - 0.5, -1.0));
      var d = 1e9;
      for (var j = 0; j < 4; j++) {
        let hj = hash22(cc * 3.1 + vec2f(f32(j) * 5.7, 2.0));
        dir = normalize(dir + vec2f(hj.x - 0.5, (hj.y - 0.5) * 0.4) * 0.9);
        let b = a + dir * (0.08 + 0.14 * hj.y);
        d = min(d, sdSeg(vec2f(s, y), a, b));
        a = b;
      }
      c *= 1.0 - 0.45 * lineAA(d, 0.0011, aa) * cf;
    }
  }
  return c;
}`,Qm=`fn wearOf(c0: vec3f, p: vec3f, s: f32, hg: f32, n: vec3f, wall: f32, ao: f32, fpm: f32, k: f32, full: bool, seed: f32,
          edge: f32, drift: f32) -> vec3f {
  var c = c0;
  let aa = max(fpm, 0.01);
  let up = smoothstep(0.5, 0.9, n.y);
  var gr = (1.0 - ao) * 0.45;
  if (wall > 0.0 && AU.wear.x > 0.0) {
    let reach = 1.6 + 1.0 * edge;
    gr += (pow(saturate(1.0 - hg / reach), 1.7) * 0.7 + (1.0 - smoothstep(0.0, 0.2 + aa, hg)) * 0.3) * wall;
  }
  c *= mix(vec3f(1.0), GRIME, saturate(gr) * k * AU.wear.x);
  let sf = (1.0 - smoothstep(0.04, 0.16, fpm)) * wall * k * AU.wear.y;
  if (full && sf > 0.0) {
    let SC = vec2f(1.6, 4.0);
    var st = 0.0;
    for (var j = 0; j < 2; j++) {
      let cell = floor(vec2f(s, p.y) / SC) + vec2f(0.0, f32(j));
      let h1 = hash22(cell + vec2f(seed * 1.31, 0.7));
      if (h1.x < 0.35) {
        let h2 = hash22(cell * 1.73 + vec2f(4.1, seed));
        let t = ((cell.y + 0.5 + 0.45 * h2.y) * SC.y - p.y) / (1.5 + 3.0 * h1.y);
        if (t > -0.05 && t < 1.0) {
          let w = (0.05 + 0.12 * fract(h1.x * 17.3)) * (1.0 + 0.8 * saturate(t));
          let wob = (noise2(vec2f(p.y * 1.6, cell.x * 3.3)) - 0.5) * 0.08;
          let ax = abs(s - (cell.x + 0.2 + 0.6 * h2.x) * SC.x - wob);
          let breaks = 0.55 + 0.45 * noise2(vec2f(p.y * 2.3, cell.x * 7.1 + seed));
          st = max(st, (1.0 - smoothstep(0.0, w + aa, ax)) * smoothstep(-0.05, 0.08, t) * pow(1.0 - saturate(t), 1.3) * breaks);
        }
      }
    }
    c *= mix(vec3f(1.0), STREAK, st * sf);
  }
  let dz = k * AU.wear.z;
  if (up > 0.0 && dz > 0.0) { c = mix(c, DUST, up * drift * 0.25 * dz); }
  let fade = (smoothstep(2.5, 12.0, hg) * wall * (0.5 + 0.5 * saturate(n.z)) + up * 0.5) * 0.09 * dz;
  c = mix(c, mix(vec3f(dot(c, LUMA)), c, 0.55) * 1.1, fade);
  return c;
}`,Jm=`@fragment fn fs(i: VOut) -> @location(0) vec4f {
  let mat = AU.mats[min(i.id.x, 28u)];
  let p = i.p;
  let toCam = frame.camPos - p;
  let dist = length(toCam);
  let v = toCam / max(dist, 1e-4);
  var n = normalize(i.n);
  let ng = n;
  let map = i32(mat.look.w);
  let layer = i32(mat.tex.x);
  var ts = select(vec2f(1.0 / max(mat.tex.y, 1e-3)), vec2f(1.0), map == 1 || map == 2);
  if (map == 9) { ts = vec2f(1.0, 0.5) * mat.paint.y / max(mat.tex.y, 1e-3); }
  ts.y = -ts.y;
  let tuv = i.uv * ts;
  let texel = textureSample(matTex, samp_repeat, tuv, max(layer, 0)).rgb;
  let mean = textureSampleLevel(matTex, samp_repeat, vec2f(0.5), max(layer, 0), 12.0).rgb;
  let fw = fwidth(i.uv);
  let dpx = dpdx(p);
  let dpy = dpdy(p);
  let duvx = dpdx(i.uv);
  let duvy = dpdy(i.uv);
  let dn = fwidth(i.n);
  var dhx = 0.0;
  var dhy = 0.0;
  if (AU.paint.x > 0.0 && AU.paint.y > 0.0 && AU.paint.w > 0.5) {
    let hb = dot(textureSampleBias(matTex, samp_repeat, tuv, max(layer, 0), 2.0).rgb, LUMA);
    dhx = dpdxFine(hb);
    dhy = dpdyFine(hb);
  }
  if (i.id.x == 25u || i.id.x == 26u) { return vec4f(cavernGlow(i, p, n, v, fw), 1.0); }
  let under = underground(p);
  var albedo = mat.base.rgb;
  if (layer >= 0) {
    let own = mix(mean, texel, mat.tex.w) * mat.base.rgb;
    let detail = mix(1.0, dot(texel, LUMA) / max(dot(mean, LUMA), 1e-4), mat.tex.w);
    albedo = mix(mat.base.rgb * detail, own, mat.tex.z);
  }
  if (map == 3) { albedo = clothOf(i.uv, i.tint.rgb, fw.x, mat.base.rgb); } else { albedo *= i.tint.rgb; }
  var pane = vec2f(0.0, 1.0);
  if (map == 4 && i.uv.x > -0.5) {
    pane = paneOf(i.uv, fw);
    albedo = mix(albedo, vec3f(0.42, 0.34, 0.24), pane.x);
  }
  var rough = max(mat.base.w, 0.05);
  var metal = mat.look.x;
  var latShade = 1.0;
  if (map >= 5 && map <= 8) {
    let pal = i.id.y;
    let fp = max(fw.x, fw.y);
    let aa = max(fp, 1e-4);
    let far = smoothstep(0.07, 0.3, fp);
    let up = select(vec3f(0.0, 1.0, 0.0), vec3f(1.0, 0.0, 0.0), abs(n.y) > 0.9);
    let T = normalize(cross(up, n));
    let B = cross(n, T);
    if (map == 8) {
      let L = latticeAt(i.uv, aa, 0.0);
      if (fp < 0.12) {
        let e = 0.03;
        let hx = latticeAt(i.uv + vec2f(e, 0.0), aa, 0.0).y;
        let hy = latticeAt(i.uv + vec2f(0.0, e), aa, 0.0).y;
        let bump = 0.5 * (LATTICE_DEPTH / LATTICE_PITCH) * (1.0 - smoothstep(0.03, 0.12, fp)) / e;
        var g = vec2f(hx - L.y, hy - L.y) * bump;
        g = g * min(1.0, 0.75 / max(length(g), 1e-4));
        n = normalize(n - T * g.x - B * g.y);
      }
      let l = world.sunDir;
      let ln = dot(l, n);
      var sh = 0.0;
      if (ln > 0.0 && far < 1.0 && L.x < 1.0) {
        var off = vec2f(dot(l, T), dot(l, B)) / max(ln, 0.08) * (LATTICE_DEPTH / LATTICE_PITCH);
        off = off * min(1.0, 0.6 / max(length(off), 1e-4));
        sh = latticeAt(i.uv + off, aa + 0.05, 0.015).x * (1.0 - L.x) * (1.0 - far);
      }
      let wood = albedo * (1.0 - 0.22 * sh) * (1.0 - 0.75 * L.z);
      let gold = palC(pal, 4u) * 1.15;
      let cov = mix(L.x, W_LATTICE, far);
      albedo = mix(mix(wood, albedo, far), gold, cov);
      metal = mix(0.0, 0.7, cov);
      rough = mix(rough, 0.34, cov);
      latShade = 1.0 - 0.85 * sh;
    } else {
      var t: Tiled;
      var mean: vec3f;
      if (map == 5) { t = starField(i.uv, aa, pal); mean = palMix(pal, W_FIELD, W_FIELD_INK); }
      else if (map == 6) { t = starBand(i.uv, aa, pal); mean = palMix(pal, W_BAND, W_BAND_INK); }
      else { t = chevronBorder(i.uv, aa, pal); mean = palMix(pal, W_BORDER, W_BORDER_INK); }
      albedo = mix(t.c, mean, far) * i.tint.rgb;
      rough = mix(mix(rough, 0.75, t.grout), mix(rough, 0.75, 0.15), far);
      if (n.y > 0.7) { rough = max(rough, 0.5); }
      let tilt = (hash22(t.piece * 1.618 + vec2f(f32(pal) * 7.1, 3.3)) - 0.5) * 0.14 * (1.0 - smoothstep(0.02, 0.07, fp));
      n = normalize(n + T * tilt.x + B * tilt.y);
    }
  }
  let ao = i.tint.a;
  let mp = mat.paint;
  let before = albedo;
  var hg = 1e4;
  if (AU.paint.x > 0.0 && any(mp > vec4f(0.0))) {
    let pk = AU.paint.x;
    let full = AU.paint.w > 0.5;
    let fpm = max(length(dpx), length(dpy));
    var g = vec3f(0.0);
    if (full && mp.x > 0.0 && AU.paint.y > 0.0 && layer >= 0 && (map <= 2 || map == 9)) {
      let tdx = duvx * ts;
      let tdy = duvy * ts;
      let tpp = max(length(tdx), length(tdy)) * f32(textureDimensions(matTex).x);
      let rf = 1.0 - smoothstep(8.0, 24.0, tpp);
      if (rf > 0.0) {
        g += reliefGrad(ng, dpx, dpy, dhx, dhy) / max(dot(mean, LUMA), 1e-3) * (mp.x * AU.paint.y * RELIEF_DEPTH * rf * pk);
      }
    }
    if (map == 9 && mp.y > 0.0 && AU.paint.z > 0.0 && abs(ng.y) < 0.8) {
      let b = blocksOf(i.uv, uvFrame(ng, dpx, dpy, duvx, duvy), fpm, full, AU.paint.z * pk * (1.0 - smoothstep(0.5, 0.8, abs(ng.y))));
      albedo *= b.c;
      g += b.g;
    }
    if ((mp.z > 0.0 || mp.w > 0.0) && !inRoom(roomLocal(p))) {
      let ax = vec2f(ng.z, -ng.x);
      let sw = dot(p.xz, ax) / max(length(ax), 1e-3);
      let s = select(sw, i.uv.x, length(dn) > 1e-5 && map == 0);
      let wall = (1.0 - smoothstep(0.5, 0.8, abs(ng.y))) * (1.0 - smoothstep(0.4, 0.8, fpm));
      let seed = f32(i.id.x) * 0.618;
      var edge = 0.5;
      if (wall > 0.0) {
        hg = p.y - groundUnder(p, under);
        edge = noise2(vec2f(s * 0.8, seed * 3.1));
      }
      let drift = saturate(0.8 + 0.6 * (1.0 - dot(texel, LUMA) / max(dot(mean, LUMA), 1e-3)));
      if (mp.w > 0.0 && AU.wear.w > 0.0 && wall > 0.0) {
        albedo = plasterOf(albedo, s, p.y, hg, wall, fpm, mp.w * AU.wear.w * pk, full, seed, edge);
      }
      if (mp.z > 0.0) { albedo = wearOf(albedo, p, s, hg, ng, wall, ao, fpm, mp.z * pk, full, seed, edge, drift); }
    }
    n = normalize(n - g * min(1.0, 0.6 / max(length(g), 1e-4)));
  }
  albedo = clamp(albedo * wander(p, mat.look.z * AU.look.y, f32(i.id.x)), vec3f(0.0), vec3f(0.92));
  let l = world.sunDir;
  let ndl = dot(n, l);
  let rq = roomLocal(p);
  let inside = inRoom(rq);
  var vis = 0.0;
  if (ndl > 0.0 && dot(ng, l) > 0.0 && under < 0.999) {
    if (inside) { vis = roomKey(rq, roomDir(l)); } else { vis = sunShadow(p, ng) * latShade * (1.0 - under); }
  }
  let sunE = sunLight(p);
  let key = sunE * vis;
  let lit = saturate(ndl) * vis;
  let day = saturate(world.sunTrue.y * 5.0 + 0.25) * (1.0 - under);
  let lean = AU.look.x * select(1.0, 0.3, inside);
  let shade = saturate(1.0 - smoothstep(0.0, 0.35, lit) + (1.0 - ao) * 0.5) * day;
  var skyE = mix(skyAmbient(n), caveAmbient(n), under);
  if (inside) { skyE = roomAmbient(rq, roomDir(n), roomDir(l), sunE); }
  let sky = mix(skyE, dot(skyE, LUMA) * VIOLET, shade * lean) * mix(0.25, 1.0, ao);
  let bounce = sunE * max(l.y, 0.0) * vec3f(0.5, 0.25, 0.15) * (0.5 - 0.5 * n.y) * AU.look.w / PI * (1.0 - under) * select(1.0, 0.0, inside);
  let f0 = mix(vec3f(mat.look.y), albedo, metal);
  let lamp = max(i.lamp.rgb, vec3f(0.0));
  let live = liveLamps(p, n);
  let lightE = key * saturate(ndl) * mix(1.0, ao, 0.35) / PI + live / PI + lamp / PI;
  let shaded = mix(albedo, dot(albedo, LUMA) * GLAZE, 0.4 * shade * lean);
  var c = (albedo * lightE + shaded * (sky + bounce * mix(0.4, 1.0, ao))) * (1.0 - metal);
  c += f0 * (lamp + live) / PI * metal;
  c += key * ggx(n, v, l, rough, f0);
  if (rough < 0.75) {
    let nv = saturate(dot(n, v));
    var env = mix(envOf(reflect(-v, n), sunE), caveAmbient(reflect(-v, n)) * PI, under);
    if (inside) { env = roomAmbient(rq, roomDir(reflect(-v, n)), roomDir(l), sunE) * PI; }
    env = mix(env, vec3f(dot(env, LUMA)), metal);
    let F = f0 + (max(vec3f(1.0 - rough), f0) - f0) * pow(1.0 - nv, 5.0);
    c += env * F * (1.0 - rough) * mix(0.3, 1.0, ao) * (1.0 - pane.x);
  }
  let g = select(f32(i.id.y) / 255.0, 0.0, map >= 5 && map <= 8);
  if (g > 0.0) {
    let own = mix(i.tint.rgb, albedo * 2.2, mat.glow.w);
    c += mat.glow.rgb * own * g * i.lamp.a * AU.night.z * mix(held(), 1.0 / max(world.exposure, 1e-6), under) * pane.y * (1.0 - pane.x);
  }
  let dbg = i32(AU.look.z);
  let ex = max(world.exposure, 1e-6);
  if (dbg == 1) { return vec4f(pieceColour(i.id.z) * (0.45 + 0.55 * saturate(dot(n, normalize(vec3f(0.3, 1.0, 0.4))))) * 0.6 / ex, 1.0); }
  if (dbg == 2) { c = vec3f(0.5) * (lamp / PI + vec3f(0.02 / ex)); }
  if (dbg == 3) { return vec4f(albedo * 0.7 / ex, 1.0); }
  if (dbg == 4) { return vec4f((n * 0.5 + 0.5) * 0.6 / ex, 1.0); }
  if (dbg == 6) {
    let r = select(vec3f(1.0), (albedo / max(before * wander(p, mat.look.z * AU.look.y, f32(i.id.x)), vec3f(1e-4))), any(before > vec3f(0.0)));
    return vec4f(min(r, vec3f(2.0)) * 0.5 * (0.35 + 0.65 * saturate(dot(n, normalize(vec3f(0.3, 1.0, 0.4))))) * 0.6 / ex, 1.0);
  }
  if (dbg == 7) {
    let band = 0.6 + 0.4 * step(0.5, fract(hg));
    let hc = select(select(vec3f(0.25, 0.35, 0.8), vec3f(0.9, 0.3, 0.2), hg < 1.0), vec3f(0.3), hg > 1e3);
    return vec4f(hc * band * 0.6 / ex, 1.0);
  }
  c = mix(wetLook(c, p, n, v, vis, dist, 0.0), c, under);
  return vec4f(applyAerial(c, p), 1.0);
}`,e3="@vertex fn vsShadow(@builtin(instance_index) piece: u32, @location(0) q: vec4u) -> @builtin(position) vec4f { return _weft_ibias(_weft_orig_vsShadow(piece, q), piece); }",t3="@vertex fn vsInst(v: PartIn) -> VOut { var _wo = _weft_orig_vsInst(v); _wo.pos = _weft_ibias(_wo.pos, v.slot); return _wo; }",n3="@vertex fn vsInstShadow(@builtin(instance_index) slot: u32, @location(0) q: vec3f) -> @builtin(position) vec4f { return _weft_ibias(_weft_orig_vsInstShadow(slot, q), slot); }",At=ce({id:"worlds/eric-ember-havens/havens/arch/arch.wgsl",label:"arch",code:ls+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(2) var samp_linear: sampler;
@group(0) @binding(3) var samp_repeat: sampler;
@group(0) @binding(5) var samp_shadow: sampler_comparison;
`+hm+`
@group(0) @binding(1) var<uniform> world: World;
@group(3) @binding(0) var transmittanceLut: texture_2d<f32>;
@group(3) @binding(2) var skyViewLut: texture_2d<f32>;
@group(3) @binding(3) var aerialLut: texture_3d<f32>;
@group(3) @binding(4) var shadowMap: texture_depth_2d_array;
@group(3) @binding(5) var<storage, read> skyIrradiance: array<vec4f, 4>;
@group(3) @binding(6) var heights: texture_2d_array<f32>;
@group(3) @binding(7) var terrainShadow: texture_2d_array<f32>;
@group(3) @binding(10) var auroraDome: texture_2d<f32>;
const PI = 3.14159265359;
const TERRAIN_LEVELS = 5;
const R_BOTTOM = 6360.0;
const R_TOP = 6460.0;
const AP_MAX_KM = 128.0;
fn altitudeKm(p: vec3f) -> f32 { return world.site.x + p.y * 0.001; }
`+Xe+`
`+tt+`
`+Jt+`
const MOON_TINT = vec3f(0.46, 0.66, 1.55);
fn keyTint() -> vec3f { return mix(vec3f(1.0), MOON_TINT, world.moon.z); }
`+en+`
`+bt+`
`+Ot+`
`+Rt+`
`+Ut+`
fn applyAerial(c: vec3f, p: vec3f) -> vec3f {
  let ap = aerial(p);
  return c * ap.a + ap.rgb;
}
`+tn+`
`+zn+`
`+Mn+`
`+is+`
`+nn+`
`+Sn+`
`+An+`
`+Va+`
`+Ga+`
`+Ln+`
fn levelUv(i: i32, xz: vec2f) -> vec2f {
  let L = world.terrainLevels[i];
  return (xz - L.zw + L.x) / (2.0 * L.x);
}
`+wt+`
`+$s+`
`+sn+`
`+ho+`
const CAVE_AMBIENT = vec3f(0.055, 0.16, 0.14);
fn caveAmbient(n: vec3f) -> vec3f { return CAVE_AMBIENT * (0.8 + 0.2 * n.y) / max(world.exposure, 1e-6); }
`+an+`
`+rn+`
`+kn+`
`+lo+`
`+ja+`
`+os+`
`+Ka+`
`+Tn+`
struct CloudSky {
  e1: vec4f,
  e2: vec4f,
  map: vec4f,
  dome: vec4f,
}
@group(3) @binding(8) var cloudShadowTex: texture_2d<f32>;
@group(3) @binding(9) var<uniform> cloudSky: CloudSky;
`+on+`
`+ln+`
`+Ft+`
struct WeatherU {
  wet: vec4f,
  _p1: vec4f,
  flashC: vec4f,
  flashL: vec4f,
  fall: vec4f,
}
@group(3) @binding(11) var<uniform> weatherU: WeatherU;
`+Dt+`
`+cn+`
`+go+`
`+vo+`
struct MatU {
  base: vec4f,
  tex: vec4f,
  look: vec4f,
  glow: vec4f,
  paint: vec4f,
}
`+pm+`
struct Chunk { o: vec4f }
@group(2) @binding(0) var<storage, read> chunks: array<Chunk>;
@group(2) @binding(1) var<uniform> AU: ArchU;
@group(2) @binding(2) var matTex: texture_2d_array<f32>;
@group(2) @binding(3) var<storage, read> fires: array<vec4f>;
const LUMA = vec3f(0.2126, 0.7152, 0.0722);
const VIOLET = vec3f(1.04, 0.9, 1.58);
const GLAZE = vec3f(0.96, 0.96, 1.42);
const RGBM_RANGE = 4096.0;
`+mm+`
`+gm+`
fn latticePos(piece: u32, q: vec3u) -> vec3f {
  let c = chunks[piece].o;
  return c.xyz + vec3f(q) * c.w;
}
`+vm+`
`+xm+`
fn held() -> f32 {
  let e = max(world.exposure, 1e-6);
  return min(e, AU.night.y) / (AU.night.y * e);
}
const ARCH_LAMP = 9.5;
`+ym+`
`+wm+`
`+bm+`
`+_m+`
fn inRoom(q: vec3f) -> bool {
  return AU.room[1].x > 0.0 && all(abs(q) <= AU.room[1].xyz + vec3f(0.02));
}
`+km+`
`+zm+`
`+Mm+`
`+Sm+`
struct ArchEye {
  at: vec4f,
  viewProj: mat4x4f,
}
@group(2) @binding(7) var<uniform> AE: ArchEye;
fn eyePos(piece: u32, q: vec3u) -> vec3f {
  let c = chunks[piece].o;
  return (c.xyz - AE.at.xyz) + vec3f(q) * c.w;
}
`+Am+`
`+Lm+`
`+Tm+`
@fragment fn fsDepth() {}
struct PartInst {
  p: vec4f,
  k: vec4u,
}
@group(2) @binding(16) var<storage, read> partInsts: array<PartInst>;
@group(2) @binding(17) var<storage, read> partVis: array<u32>;
`+Cm+`
`+Nm+`
`+Pm+`
`+Im+`
`+Em+`
`+Om+`
`+Rm+`
const PALS = 6u;
fn palC(p: u32, k: u32) -> vec3f { return AU.pal[min(p, PALS - 1u) * 5u + k].rgb; }
`+Um+`
fn lineAA(d: f32, w: f32, aa: f32) -> f32 { return saturate((w - d) / aa + 0.5) * saturate(2.0 * w / aa); }
fn fillAA(sd: f32, aa: f32) -> f32 { return saturate(0.5 - sd / aa); }
`+Fm+`
struct Tiled { c: vec3f, grout: f32, piece: vec2f }
`+Dm+`
`+Wm+`
`+Hm+`
const W_FIELD = vec4f(0.33, 0.23, 0.23, 0.056);
const W_FIELD_INK = 0.155;
const W_BAND = vec4f(0.146, 0.115, 0.379, 0.183);
const W_BAND_INK = 0.177;
const W_BORDER = vec4f(0.299, 0.247, 0.227, 0.077);
const W_BORDER_INK = 0.15;
const LATTICE_PITCH = 0.3;
const LATTICE_DEPTH = 0.028;
const W_LATTICE = 0.49;
`+qm+`
`+Bm+`
`+$m+`
const CAVE_DEEP = vec3f(0.02, 0.2, 0.12);
const CAVE_EMERALD = vec3f(0.02, 0.5, 0.2);
const CAVE_MINT = vec3f(0.28, 1.0, 0.6);
const CAVE_WHITE = vec3f(0.86, 1.0, 0.9);
`+Vm+`
const GRIME = vec3f(0.7, 0.6, 0.56);
const STREAK = vec3f(0.72, 0.63, 0.6);
const DUST = vec3f(0.7, 0.42, 0.18);
const DADO = vec3f(0.84, 0.8, 0.84);
const RELIEF_DEPTH = 0.018;
const CAVE_CARVE = 2.3;
struct UvFrame { gu: vec3f, gv: vec3f }
`+Gm+`
`+jm+`
`+Km+`
`+Zm+`
struct Painted { c: vec3f, g: vec3f }
`+Ym+`
`+Xm+`
`+Qm+`
`+Jm+`
override WEFT_INST_BIAS: f32 = 0.0;
`+Et+`
@vertex fn vs(v: VIn) -> VOut { var _wo = _weft_orig_vs(v); _wo.pos = _weft_ibias(_wo.pos, v.piece); return _wo; }
`+e3+`
`+t3+`
`+n3,files:["worlds/eric-ember-havens/havens/arch/arch.wgsl","worlds/eric-ember-havens/havens/world/world.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-ember-havens/havens/world/cloudsky.wgsl","worlds/eric-ember-havens/havens/weather/weather.wgsl"],runs:[1,2,4,11,2,29,15,2,34,16,1,9,36,1,31,37,1,33,38,1,36,40,1,39,41,1,41,48,1,49,49,1,51,50,1,54,53,1,60,54,1,72,63,1,83,65,1,87,73,1,97,78,1,105,80,1,109,84,1,115,88,1,124,98,1,137,108,1,149,115,1,157,120,1,234,124,1,241,146,1,265,156,1,277,159,1,283,164,1,290,169,1,299,176,1,307,180,1,312,183,1,317,184,1,320,195,1,333,211,1,351,216,1,358,224,1,367,232,1,378,236,1,384,241,1,390,245,1,452,248,1,456,264,1,476,272,1,485,278,1,494,280,1,500,306,1,528,316,1,539,321,1,546,334,1,565,347,3,9,355,3,19,360,3,25,364,3,32,370,3,39,374,3,44,376,3,47,379,4,10,387,4,19,392,4,25,397,4,41,407,4,52,421,4,67,424,4,72,430,4,79,431,4,81,438,4,89,439,4,92,442,4,96,446,0,20,449,0,24,450,0,27,452,0,30,456,0,35,457,0,38,458,0,47,459,0,51,463,0,56,467,0,61,468,0,64,470,0,67,471,0,69,479,0,78,486,0,89,489,0,93,493,0,98,500,0,107,504,0,114,508,0,120,509,0,126,530,0,149,546,0,166,549,0,170,553,0,177,595,0,222,600,0,228,605,0,235,614,0,245,615,0,247,620,0,254,625,0,265,630,0,271,634,0,278,639,0,284,640,0,286,649,0,297,661,0,310,665,0,316,668,0,320,669,0,330,672,0,334,675,0,338,683,0,347,688,0,353,698,0,364,708,0,375,712,0,383,720,0,393,730,0,406,738,0,421,740,0,424,743,0,429,744,0,431,745,0,434,749,0,440,750,0,445,766,0,465,775,0,475,778,0,479,782,0,484,797,0,503,802,0,509,807,0,515,812,0,521,818,0,530,824,0,538,827,0,548,853,0,575,862,0,586,867,0,592,871,0,601,882,0,613,885,0,618,889,0,623,891,0,627,895,0,632,902,0,640,905,0,644,910,0,650,915,0,679,919,0,685,920,0,688,921,0,692,929,0,703,936,0,711,941,0,721,948,0,730,949,0,735,955,0,742,966,0,754,976,0,766,979,0,771,981,0,775,994,0,789,1001,0,797,1022,0,821,1027,0,827,1033,0,837,1054,0,860,1060,0,867,1068,0,877,1077,0,888,1082,0,895,1089,0,903,1091,0,907,1098,0,916,1103,0,923,1116,0,937,1125,0,947,1148,0,971,1154,0,980,1163,0,990,1171,0,999,1177,0,1007,1180,0,1011,1182,0,1016,1196,0,1032,1207,0,1047,1208,0,1049,1220,0,1062,1221,0,1065,1225,0,1070,1230,0,1077,1235,0,1083,1241,0,1091,1250,0,1101,1253,0,1105],reflect:{structs:{Frame:ve,World:Pe,CloudSky:Ie,WeatherU:Ee,MatU:am,ArchU:rm,Chunk:{name:"Chunk",size:16,align:16,fields:[{name:"o",offset:0,size:16,type:"vec4f"}]},VIn:om,VOut:im,ArchEye:lm,PartInst:cm,PartIn:fm,Tiled:dm,UvFrame:um,Painted:{name:"Painted",size:32,align:16,fields:[{name:"c",offset:0,size:12,type:"vec3f"},{name:"g",offset:16,size:12,type:"vec3f"}]}},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},world:{name:"world",group:0,binding:1,kind:"uniform",type:"World",struct:"World"},cloudSky:{name:"cloudSky",group:3,binding:9,kind:"uniform",type:"CloudSky",struct:"CloudSky"},weatherU:{name:"weatherU",group:3,binding:11,kind:"uniform",type:"WeatherU",struct:"WeatherU"},AU:{name:"AU",group:2,binding:1,kind:"uniform",type:"ArchU",struct:"ArchU"},AE:{name:"AE",group:2,binding:7,kind:"uniform",type:"ArchEye",struct:"ArchEye"},skyIrradiance:{name:"skyIrradiance",group:3,binding:5,kind:"storage",type:"array<vec4f,4>",elem:"vec4f",access:"read"},chunks:{name:"chunks",group:2,binding:0,kind:"storage",type:"array<Chunk,0>",elemStruct:"Chunk",access:"read"},fires:{name:"fires",group:2,binding:3,kind:"storage",type:"array<vec4f,0>",elem:"vec4f",access:"read"},partInsts:{name:"partInsts",group:2,binding:16,kind:"storage",type:"array<PartInst,0>",elemStruct:"PartInst",access:"read"},partVis:{name:"partVis",group:2,binding:17,kind:"storage",type:"array<u32,0>",elem:"u32",access:"read"},transmittanceLut:{name:"transmittanceLut",group:3,binding:0,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},multiScatLut:{name:"multiScatLut",group:3,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},skyViewLut:{name:"skyViewLut",group:3,binding:2,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},aerialLut:{name:"aerialLut",group:3,binding:3,kind:"texture",type:"texture_3d<f32>",texture:{dim:"3d",sample:"float",multisampled:!1}},shadowMap:{name:"shadowMap",group:3,binding:4,kind:"texture",type:"texture_depth_2d_array",texture:{dim:"2d-array",sample:"depth",multisampled:!1}},heights:{name:"heights",group:3,binding:6,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},terrainShadow:{name:"terrainShadow",group:3,binding:7,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},auroraDome:{name:"auroraDome",group:3,binding:10,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},cloudShadowTex:{name:"cloudShadowTex",group:3,binding:8,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},matTex:{name:"matTex",group:2,binding:2,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs",stage:"vertex",resources:["chunks","AE","AU","world","fires"],overrides:["WEFT_INST_BIAS"]},{name:"vsShadow",stage:"vertex",resources:["frame","chunks"],overrides:["WEFT_INST_BIAS"]},{name:"vsInst",stage:"vertex",resources:["partVis","partInsts","frame","world","AU"],overrides:["WEFT_INST_BIAS"]},{name:"vsInstShadow",stage:"vertex",resources:["partInsts","partVis","frame"],overrides:["WEFT_INST_BIAS"]},{name:"fsDepth",stage:"fragment",resources:[],overrides:[],targets:0},{name:"fs",stage:"fragment",resources:["AU","frame","matTex","samp_repeat","world","heights","samp_linear","shadowMap","samp_shadow","terrainShadow","transmittanceLut","cloudSky","weatherU","cloudShadowTex","skyIrradiance","auroraDome","skyViewLut","aerialLut"],overrides:[],targets:1,targetLocations:[0]}],overrides:{WEFT_INST_BIAS:{type:"f32"}}}}),s3={name:"CullU",size:880,align:16,fields:[{name:"planes",offset:0,size:768,type:"array",array:{count:48,stride:16,elem:"vec4f"}},{name:"viewProj",offset:768,size:64,type:"mat4x4f"},{name:"eye",offset:832,size:16,type:"vec4f"},{name:"screen",offset:848,size:16,type:"vec4f"},{name:"n",offset:864,size:16,type:"vec4u"}]},a3=`fn inFrustum(view: u32, lo: vec3f, hi: vec3f) -> bool {
  for (var k = 0u; k < 6u; k++) {
    let p = CU.planes[view * 6u + k];
    if (dot(p.xyz, select(lo, hi, p.xyz > vec3f(0.0))) + p.w < 0.0) { return false; }
  }
  return true;
}`,r3=`fn farthest(a: vec2u, b: vec2u, level: u32, near: f32) -> f32 {
  let q = min(b, vec2u(textureDimensions(hiz, level)) - 1u);
  var d = 1.0;
  for (var y = a.y; y <= q.y; y++) {
    for (var x = a.x; x <= q.x; x++) {
      d = min(d, textureLoad(hiz, vec2u(x, y), level).r);
      if (d <= near) { return d; }
    }
  }
  return d;
}`,o3=`fn occluded(lo: vec3f, hi: vec3f) -> bool {
  if ((CU.n.w & FLAG_OCCLUSION) == 0u) { return false; }
  var mn = vec2f(1e9);
  var mx = vec2f(-1e9);
  var near = 0.0;
  for (var k = 0u; k < 8u; k++) {
    let c = vec3f(select(lo.x, hi.x, (k & 1u) != 0u), select(lo.y, hi.y, (k & 2u) != 0u), select(lo.z, hi.z, (k & 4u) != 0u));
    let q = CU.viewProj * vec4f(c, 1.0);
    if (q.w <= 1e-3) { return false; }
    let ndc = q.xyz / q.w;
    mn = min(mn, ndc.xy);
    mx = max(mx, ndc.xy);
    near = max(near, ndc.z);
  }
  let size = CU.screen.xy;
  let p0 = clamp(vec2f(mn.x, -mx.y) * 0.5 + 0.5, vec2f(0.0), vec2f(1.0)) * size;
  let p1 = clamp(vec2f(mx.x, -mn.y) * 0.5 + 0.5, vec2f(0.0), vec2f(1.0)) * size;
  let a = vec2u(min(floor(p0), size - 1.0));
  let b = vec2u(min(floor(p1), size - 1.0));
  let span = max(b.x - a.x, b.y - a.y);
  let s = max(1u, 32u - countLeadingZeros(span >> 2u));
  let level = s - 1u;
  if (f32(level) >= CU.screen.z) { return false; }
  let n = near * 1.00001;
  return n < farthest(a >> vec2u(s), b >> vec2u(s), level, n);
}`,i3=`fn put(region: u32, i: u32, on: bool) {
  let a = (region * CU.n.z + i) * 5u;
  args[a + 1u] = select(0u, 1u, on);
  if (on) {
    atomicAdd(&counts[region * 2u], 1u);
    atomicAdd(&counts[region * 2u + 1u], args[a] / 3u);
  }
}`,l3=`@compute @workgroup_size(64) fn frustum(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x;
  if (i >= CU.n.x) { return; }
  let lo = boxes[i].lo.xyz;
  let hi = boxes[i].hi.xyz;
  for (var c = 0u; c < CU.n.y; c++) {
    if (cascadeDrawn(c)) { put(CASCADES + c, i, inFrustum(1u + c, lo, hi)); }
  }
  if (frozen()) { return; }
  let seen = inFrustum(0u, lo, hi);
  let was = state[i];
  let gap = max(max(lo - CU.eye.xyz, CU.eye.xyz - hi), vec3f(0.0));
  let near = seen && (was & STATE_DRAWN) != 0u && dot(gap, gap) < CU.eye.w * CU.eye.w;
  put(OCCLUDERS, i, near && (CU.n.w & FLAG_OCCLUSION) != 0u);
  if (near) { atomicAdd(&counts[(CASCADES + CU.n.y) * 2u + 2u], 1u); }
  state[i] = (was & STATE_DRAWN) | select(0u, STATE_IN_VIEW, seen);
}`,c3=`@compute @workgroup_size(64) fn occlude(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x;
  if (i >= CU.n.x) { return; }
  let was = state[i];
  let seen = (was & STATE_IN_VIEW) != 0u;
  var hidden = false;
  if (seen) { hidden = occluded(boxes[i].lo.xyz, boxes[i].hi.xyz); }
  let drawn = seen && !hidden;
  put(SCENE, i, drawn);
  if (hidden) {
    let n = args[i * 5u];
    atomicAdd(&counts[(CASCADES + CU.n.y) * 2u], 1u);
    atomicAdd(&counts[(CASCADES + CU.n.y) * 2u + 1u], n / 3u);
  }
  state[i] = select(0u, STATE_IN_VIEW, seen) | select(0u, STATE_DRAWN, drawn) | select(0u, STATE_HIDDEN, hidden);
  let e = (EVERY * CU.n.z + i) * 5u + 4u;
  let verdict = select(select(OUTSIDE, HIDDEN, seen), SHOWN, drawn);
  args[e] = (args[e] & 0xffffffu) | (verdict << 24u);
}`,Mr=ce({id:"worlds/eric-ember-havens/havens/arch/cull.wgsl",label:"cull",code:`struct CullU {
  planes: array<vec4f, 48>,
  viewProj: mat4x4f,
  eye: vec4f,
  screen: vec4f,
  n: vec4u,
}
@group(2) @binding(0) var<uniform> CU: CullU;
@group(2) @binding(5) var hiz: texture_2d<f32>;
const FLAG_OCCLUSION = 1u;
const FLAG_FROZEN = 2u;
`+a3+`
fn cascadeDrawn(c: u32) -> bool { return (CU.n.w & (256u << c)) != 0u; }
fn frozen() -> bool { return (CU.n.w & FLAG_FROZEN) != 0u; }
`+r3+`
`+o3+`
struct Box { lo: vec4f, hi: vec4f }
@group(2) @binding(1) var<storage, read> boxes: array<Box>;
@group(2) @binding(2) var<storage, read_write> args: array<u32>;
@group(2) @binding(3) var<storage, read_write> state: array<u32>;
@group(2) @binding(4) var<storage, read_write> counts: array<atomic<u32>>;
const STATE_DRAWN = 1u;
const STATE_IN_VIEW = 2u;
const STATE_HIDDEN = 4u;
const SCENE = 0u;
const OCCLUDERS = 1u;
const EVERY = 2u;
const CASCADES = 3u;
const SHOWN = 1u;
const HIDDEN = 2u;
const OUTSIDE = 3u;
`+i3+`
`+l3+`
`+c3,files:["worlds/eric-ember-havens/havens/arch/cull.wgsl","worlds/eric-ember-havens/havens/arch/cullviews.wgsl"],runs:[1,1,5,7,1,12,8,1,14,9,1,16,10,1,18,12,1,22,13,1,24,19,1,32,20,1,35,21,1,39,32,1,55,47,1,71,51,1,77,55,1,82,58,0,17,59,0,19,61,0,22,62,0,25,63,0,27,70,0,35,73,0,40,81,0,49,92,0,61,98,0,68,113,0,84],reflect:{structs:{CullU:s3,Box:{name:"Box",size:32,align:16,fields:[{name:"lo",offset:0,size:16,type:"vec4f"},{name:"hi",offset:16,size:16,type:"vec4f"}]}},bindings:{CU:{name:"CU",group:2,binding:0,kind:"uniform",type:"CullU",struct:"CullU"},boxes:{name:"boxes",group:2,binding:1,kind:"storage",type:"array<Box,0>",elemStruct:"Box",access:"read"},args:{name:"args",group:2,binding:2,kind:"storage",type:"array<u32,0>",elem:"u32",access:"read_write"},state:{name:"state",group:2,binding:3,kind:"storage",type:"array<u32,0>",elem:"u32",access:"read_write"},counts:{name:"counts",group:2,binding:4,kind:"storage",type:"array<atomic<u32>,0>",elem:"atomic<u32>",access:"read_write"},hiz:{name:"hiz",group:2,binding:5,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}}},entries:[{name:"frustum",stage:"compute",resources:["CU","boxes","args","counts","state"],overrides:[],workgroupSize:[64,1,1]},{name:"occlude",stage:"compute",resources:["CU","state","boxes","hiz","args","counts"],overrides:[],workgroupSize:[64,1,1]}],overrides:{}}}),f3=`fn put(k: u32, p: vec2u, d: f32) {
  if (k == 0u) { if (all(p < textureDimensions(dst0))) { textureStore(dst0, p, vec4f(d)); } }
  else if (k == 1u) { if (all(p < textureDimensions(dst1))) { textureStore(dst1, p, vec4f(d)); } }
  else if (k == 2u) { if (all(p < textureDimensions(dst2))) { textureStore(dst2, p, vec4f(d)); } }
  else { if (all(p < textureDimensions(dst3))) { textureStore(dst3, p, vec4f(d)); } }
}`,d3=`fn finish(d: f32, l: vec2u, w: vec2u) {
  put(0u, w * 8u + l, d);
  tile[l.y * 8u + l.x] = d;
  var n = 8u;
  for (var k = 1u; k < 4u; k++) {
    if (k >= HZ.at.y) { break; }
    workgroupBarrier();
    n = n / 2u;
    let inside = all(l < vec2u(n));
    var m = 0.0;
    if (inside) {
      let i = l.y * 16u + l.x * 2u;
      m = min(min(tile[i], tile[i + 1u]), min(tile[i + 8u], tile[i + 9u]));
      put(k, w * n + l, m);
    }
    workgroupBarrier();
    if (inside) { tile[l.y * 8u + l.x] = m; }
  }
}`,u3=`@compute @workgroup_size(8, 8) fn fromDepth(@builtin(global_invocation_id) g: vec3u, @builtin(local_invocation_id) l: vec3u, @builtin(workgroup_id) w: vec3u) {
  let p = g.xy * 2u;
  finish(min(min(depthAt(p), depthAt(p + vec2u(1u, 0u))), min(depthAt(p + vec2u(0u, 1u)), depthAt(p + vec2u(1u, 1u)))), l.xy, w.xy);
}`,h3=`@compute @workgroup_size(8, 8) fn fromLevel(@builtin(global_invocation_id) g: vec3u, @builtin(local_invocation_id) l: vec3u, @builtin(workgroup_id) w: vec3u) {
  let p = g.xy * 2u;
  finish(min(min(srcAt(p), srcAt(p + vec2u(1u, 0u))), min(srcAt(p + vec2u(0u, 1u)), srcAt(p + vec2u(1u, 1u)))), l.xy, w.xy);
}`,Z0=ce({id:"worlds/eric-ember-havens/havens/arch/hiz.wgsl",label:"hiz",code:`struct HizU {
  at: vec4u,
}
@group(2) @binding(0) var<uniform> HZ: HizU;
@group(2) @binding(1) var depth: texture_depth_2d;
@group(2) @binding(2) var src: texture_2d<f32>;
@group(2) @binding(3) var dst0: texture_storage_2d<r32float, write>;
@group(2) @binding(4) var dst1: texture_storage_2d<r32float, write>;
@group(2) @binding(5) var dst2: texture_storage_2d<r32float, write>;
@group(2) @binding(6) var dst3: texture_storage_2d<r32float, write>;
var<workgroup> tile: array<f32, 64>;
fn depthAt(p: vec2u) -> f32 {
  if (any(p >= HZ.at.zw)) { return 1.0; }
  return textureLoad(depth, p, 0);
}
fn srcAt(p: vec2u) -> f32 {
  return textureLoad(src, min(p, vec2u(textureDimensions(src)) - 1u), 0).r;
}
`+f3+`
`+d3+`
`+u3+`
`+h3,files:["worlds/eric-ember-havens/havens/arch/hiz.wgsl"],runs:[1,0,7,4,0,11,11,0,19,12,0,21,16,0,26,19,0,30,25,0,38,30,0,44,44,0,59,48,0,64],reflect:{structs:{HizU:{name:"HizU",size:16,align:16,fields:[{name:"at",offset:0,size:16,type:"vec4u"}]}},bindings:{HZ:{name:"HZ",group:2,binding:0,kind:"uniform",type:"HizU",struct:"HizU"},dst0:{name:"dst0",group:2,binding:3,kind:"storageTexture",type:"texture_storage_2d<r32float>",access:"write",format:"r32float",texture:{dim:"2d",sample:"float",multisampled:!1}},dst1:{name:"dst1",group:2,binding:4,kind:"storageTexture",type:"texture_storage_2d<r32float>",access:"write",format:"r32float",texture:{dim:"2d",sample:"float",multisampled:!1}},dst2:{name:"dst2",group:2,binding:5,kind:"storageTexture",type:"texture_storage_2d<r32float>",access:"write",format:"r32float",texture:{dim:"2d",sample:"float",multisampled:!1}},dst3:{name:"dst3",group:2,binding:6,kind:"storageTexture",type:"texture_storage_2d<r32float>",access:"write",format:"r32float",texture:{dim:"2d",sample:"float",multisampled:!1}},depth:{name:"depth",group:2,binding:1,kind:"texture",type:"texture_depth_2d",texture:{dim:"2d",sample:"depth",multisampled:!1}},src:{name:"src",group:2,binding:2,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}}},entries:[{name:"fromDepth",stage:"compute",resources:["HZ","depth","dst0","dst1","dst2","dst3"],overrides:[],workgroupSize:[8,8,1]},{name:"fromLevel",stage:"compute",resources:["src","dst0","dst1","dst2","dst3","HZ"],overrides:[],workgroupSize:[8,8,1]}],overrides:{}}}),Y0=0,Ra=1,p3=2,so=3,Ua=20,X0=32,Q0=7,m3=1,g3=2;class v3{constructor(e,n,t,s,r,o,i){this.cull=e,this.label=n,this.base=t,this.count=s,this.boxes=r,this.draws=o,this.solid=i}indirect(e){const n=this.cull;return{buffer:n.args,offset:()=>((typeof e=="function"?e():e)*n.cap+this.base)*Ua,count:this.count,stride:Ua}}}class x3{constructor(e,n,t=()=>!0,s=e.mainView){if(this.kit=e,this.shadows=n,this.due=t,this.scene=s,n.length>Q0)throw new Error(`cull: at most ${Q0} cascades`);this.supported=e.features.has("indirect-first-instance"),this.regions=so+n.length,this.args=e.storage({label:"cull.args",size:64,usage:["storage","indirect","copy-dst","copy-src"]}),this.boxes=e.storage({label:"cull.boxes",size:64}),this.state=e.storage({label:"cull.state",size:64});const r=(this.regions*2+4)*4;this.counts=e.storage({label:"cull.counts",size:r,usage:["storage","copy-src","copy-dst"]}),this.readback={buf:e.device.createBuffer({label:"cull.counts.read",size:Math.ceil(r/16)*16,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),busy:!1},this.u=e.uniforms(Mr.structs.CullU,"cull"),this.prezDepth=e.texture({label:"cull.occluders",format:"depth32float",size:"render",usage:["render","sample"]}),this.prez=e.pass({label:"cull.occluders",depth:{target:this.prezDepth,clear:0},enabled:()=>this.occluding}),this.fit();const o=this.hizRef=new Qn(()=>this.hiz),i={CU:this.u,boxes:this.boxes,args:this.args,state:this.state,counts:this.counts},l=()=>[this.total];this.frustum=e.compute(Mr,{label:"cull.frustum",entry:"frustum",threads:l,bind:i,enabled:()=>this.total>0}),this.occlude=e.compute(Mr,{label:"cull.occlude",entry:"occlude",threads:l,bind:{...i,hiz:o},enabled:()=>this.total>0&&!this.settings.freeze}),this.dummies=[0,1,2].map(c=>e.texture({label:`cull.hiz.unused${c}`,format:"r32float",size:[1,1],usage:["storage","sample"]}));for(let c=0;c<4;c++){const f=e.uniforms(Z0.structs.HizU,`cull.hiz${c}`),d=(p,m)=>new Qn(()=>this.hizMips[p]??this.dummies[m]),u=p=>d(4*c+p,Math.max(0,p-1)),h=p=>[Math.max(1,this.hiz.width>>p),Math.max(1,this.hiz.height>>p)];this.downs.push(e.compute(Z0,{label:`cull.hiz${c}`,entry:c===0?"fromDepth":"fromLevel",workgroups:()=>{const[p,m]=h(4*c);return[Math.ceil(p/8),Math.ceil(m/8)]},bind:{HZ:f,...c===0?{depth:this.prezDepth}:{src:d(4*c-1,0)},dst0:u(0),dst1:u(1),dst2:u(2),dst3:u(3)},enabled:()=>this.occluding&&4*c<this.hizMips.length})),this.downU.push(f)}this.items=[new hi(()=>this.begin(),"cull.begin"),e.raw(c=>c.clearBuffer(this.counts.gpu),"cull.clear"),this.frustum,this.prez,...this.downs,this.occlude,e.raw(c=>this.read(c),"cull.read")]}settings={occlusion:!0,reach:260,pays:15e4,probe:30,freeze:!1};supported;sets=[];cap=0;total=0;args;prez;prezDepth;drawn=new Map;hidden={pieces:0,triangles:0};candidates=1;occluding=!1;paying=!0;sinceTried=0;was={at:[0,0,0],fwd:[0,0,0]};regions;boxes;state;counts;u;planes=new Float32Array(192);frustum;occlude;hiz;hizMips=[];dummies;downs=[];downU=[];readback;items;hizRef;add(e,n,t,s=null){const r=t.length/3,o=new v3(this,e,this.total,r,n,t,s);if(this.sets.push(o),this.total+=r,this.total>this.cap){this.cap=Math.max(256,2**Math.ceil(Math.log2(this.total))),this.args.ensure(this.regions*this.cap*Ua),this.boxes.ensure(this.cap*X0),this.state.ensure(this.cap*4),this.kit.queue.writeBuffer(this.state.gpu,0,new Uint32Array(this.cap));for(const i of this.sets)this.upload(i)}else this.upload(o);return o}passes(){return this.items}views(){return{CU:this.u,hiz:this.hizRef}}hook(e,...n){const t=this.items.indexOf(e==="frustum"?this.frustum:this.occlude);this.items.splice(t+1,0,...n)}upload(e){const n=new Float32Array(e.count*8),t=e.boxes,s=e.draws,r=e.solid;for(let i=0;i<e.count;i++)n.set([t[i*6],t[i*6+1],t[i*6+2],0,t[i*6+3],t[i*6+4],t[i*6+5],0],i*8);this.boxes.write(n,e.base*X0);const o=new Uint32Array(e.count*5);for(let i=0;i<this.regions;i++){for(let l=0;l<e.count;l++)o.set([i===Ra&&r?r[l]:s[l*3+1],i===Ra?0:1,s[l*3],s[l*3+2],l],l*5);this.args.write(o,(i*this.cap+e.base)*Ua)}}fit(){const e=this.kit,[n,t]=e.size.render,s=2**Math.ceil(Math.log2(Math.ceil(n/2))),r=2**Math.ceil(Math.log2(Math.ceil(t/2)));this.hiz&&this.hiz.width===s&&this.hiz.height===r||(this.hiz&&e.release(this.hiz),this.hiz=e.texture({label:"cull.hiz",format:"r32float",size:[s,r],mips:"full",usage:["sample","storage"]}),this.hizMips=Array.from({length:this.hiz.mips},(o,i)=>this.hiz.mip(i)))}begin(){const e=this.kit,[n,t]=e.size.render;this.fit();const s=this.hizMips.length;this.downU.forEach((m,g)=>{m.set({at:[4*g,Math.max(1,Math.min(4,s-4*g)),n,t]}),m.upload()});const r=this.settings,o=r.occlusion&&!r.freeze&&this.total>0&&this.candidates>0&&!!this.occlude.pipe.pipeline&&this.downs.every(m=>!!m.pipe.pipeline),i=this.scene.camera,l=this.was.at,c=this.was.fwd,f=i.position,d=i.forward,u=Math.hypot(f[0]-l[0],f[1]-l[1],f[2]-l[2])>10||d[0]*c[0]+d[1]*c[1]+d[2]*c[2]<.95;this.was={at:[f[0],f[1],f[2]],fwd:[d[0],d[1],d[2]]},u&&(this.sinceTried=r.probe),this.occluding=o&&(this.paying||r.pays<=0||++this.sinceTried>=r.probe),this.occluding&&(this.sinceTried=0);let h=0;this.shadows.forEach((m,g)=>{this.due(g)&&(h|=256<<g)});const p=this.scene.camera;this.planes.set(p.planes,0),this.shadows.forEach((m,g)=>this.planes.set(m.camera.planes,(1+g)*24)),this.u.set({planes:this.planes,viewProj:p.viewProj,eye:[p.position[0],p.position[1],p.position[2],r.reach],screen:[n,t,s,0],n:[this.total,this.shadows.length,this.cap,(this.occluding?m3:0)|(r.freeze?g3:0)|h]}),this.u.upload()}read(e){const n=this.readback,t=this.occluding;if(n.busy||!this.total){t&&!this.paying&&(this.sinceTried=this.settings.probe);return}e.copyBufferToBuffer(this.counts.gpu,0,n.buf,0,this.counts.size),n.busy=!0,queueMicrotask(()=>{n.buf.mapAsync(GPUMapMode.READ).then(()=>{const s=new Uint32Array(n.buf.getMappedRange().slice(0));n.buf.unmap(),n.busy=!1;for(let r=0;r<this.regions;r++)this.drawn.set(r,{pieces:s[r*2],triangles:s[r*2+1]});this.hidden={pieces:s[this.regions*2],triangles:s[this.regions*2+1]},this.settings.freeze||(this.candidates=s[this.regions*2+2]),t&&(this.paying=this.hidden.triangles>=this.settings.pays)}).catch(()=>{n.busy=!1})})}}const ys=.25,y3=.35,w3=1.85,b3=.1,_3=.12;class k3{constructor(e,n,t={}){this.c=e,this.levels=t;const s=n;this.A=[s[0],s[1],s[2],s[4],s[5],s[6],s[8],s[9],s[10]],this.b=[s[12],s[13],s[14]];const[r,o,i,l,c,f,d,u,h]=this.A,p=r*(c*h-u*f)-l*(o*h-u*i)+d*(o*f-c*i);this.inv=[(c*h-u*f)/p,-(o*h-u*i)/p,(o*f-c*i)/p,-(l*h-d*f)/p,(r*h-d*i)/p,-(r*f-l*i)/p,(l*u-d*c)/p,-(r*u-d*o)/p,(r*c-l*o)/p],this.kh=Math.hypot(s[0],s[2]),this.kv=s[5],this.walls=M3(e.solids),this.stairOpen=e.stairs.map(([m,g,v,y])=>{const w=(m+v)/2,b=(g+y)/2;return e.floors.some(x=>!x[5]&&w>=x[0]&&w<=x[2]&&b>=x[1]&&b<=x[3])?0:1})}A;b;inv;kh;kv;walls;props=[];moving=[];stairOpen;toPlan(e,n,t){const s=[e-this.b[0],n-this.b[1],t-this.b[2]],r=this.inv;return[r[0]*s[0]+r[3]*s[1]+r[6]*s[2],r[1]*s[0]+r[4]*s[1]+r[7]*s[2],r[2]*s[0]+r[5]*s[1]+r[8]*s[2]]}toWorld(e,n,t){const s=this.A;return[s[0]*e+s[3]*n+s[6]*t+this.b[0],s[1]*e+s[4]*n+s[7]*t+this.b[1],s[2]*e+s[5]*n+s[8]*t+this.b[2]]}surfaces(e,n){const t=[];for(const s of this.c.floors)e>=s[0]&&e<=s[2]&&n>=s[1]&&n<=s[3]&&t.push([s[4],0,s[5]??0]);for(const s of this.c.doors)e>=s[0]&&e<=s[2]&&n>=s[1]&&n<=s[3]&&t.push([s[4],1,0]);return this.c.stairs.forEach((s,r)=>{const[o,i,l,c,f,d,u,h]=s;if(e<o||e>l||n<i||n>c)return;const p=u?i:o,m=u?c:l,g=u?n:e,v=Math.min(1,Math.max(0,h>0?(g-p)/(m-p):(m-g)/(m-p)));t.push([f+d*v,2,this.stairOpen[r]])}),t}standing(e,n,t,s){let r=null;for(const o of this.surfaces(e,n))o[0]<=t+s/this.kv&&(!r||o[0]>r[0])&&(r=o);return r}floorAt(e,n,t,s=.45){const[r,o,i]=this.toPlan(e,t,n),l=_3/this.kh;let c=null;for(const[f,d]of[[0,0],[l,0],[-l,0],[0,l],[0,-l]]){const u=this.standing(r+f,i+d,o,s);u&&(!c||u[0]>c[0])&&(c=u)}return c?this.toWorld(r,c[0],i)[1]:null}openFloorAt(e,n,t){const[s,r,o]=this.toPlan(e,t,n);let i=null;for(const l of this.surfaces(s,o))l[1]===0&&l[2]===1&&l[0]<=r+.3/this.kv&&(i===null||l[0]>i)&&(i=l[0]);return i===null?null:this.toWorld(s,i,o)[1]}ceilingAt(e,n,t){const[s,r,o]=this.toPlan(e,t,n),i=r+.45/this.kv,l=this.surfaces(s,o);let c=this.storeyCeiling(r,l);for(const f of l){if(f[0]<=i||f[1]===1)continue;const d=this.underside(f[0],f[1]===2);d>r&&(c===null||d<c)&&(c=d)}return c===null?null:this.toWorld(s,c,o)[1]}indoors(e,n,t){const[s,r,o]=this.toPlan(e,t,n);return this.storeyCeiling(r,this.surfaces(s,o))!==null}storeyCeiling(e,n){const t=Object.values(this.levels);let s=null;for(const o of n)o[0]<=e+.45/this.kv&&(!s||o[0]>s[0])&&(s=o);if(!s||!t.length||s[1]===1||s[2]===1)return null;let r=null;if(s[1]===2)r=Math.max(...t.map(o=>o.height+o.ceiling));else{const o=t.find(i=>Math.abs(i.height-s[0])<.6);o&&(r=o.height+o.ceiling)}return r!==null&&e>r?null:r}underside(e,n){if(n)return e-1;let t=null;for(const s of Object.values(this.levels)){const r=s.height+s.ceiling;r<=e+.05&&r>e-2.5&&(t===null||r>t)&&(t=r)}return t??e-1}sightBlocked(e,n){if(!this.moving.length)return!1;const t=this.toPlan(e[0],e[1],e[2]),s=this.toPlan(n[0],n[1],n[2]),r=[s[0]-t[0],s[1]-t[1],s[2]-t[2]];for(const o of this.moving){let i=0,l=1;for(const[c,f,d]of[[0,o[0],o[2]],[2,o[1],o[3]],[1,o[4],o[5]]]){if(Math.abs(r[c])<1e-9){(t[c]<f||t[c]>d)&&(i=2);continue}const u=(f-t[c])/r[c],h=(d-t[c])/r[c];i=Math.max(i,Math.min(u,h)),l=Math.min(l,Math.max(u,h))}if(i<=l)return!0}return!1}near(e,n,t,s){const r=t+y3/this.kv,o=t+b3/this.kv,i=t+w3/this.kv,l=[],c=(f,d)=>{f[5]<=d||f[4]>=i||f[0]>e+s||f[2]<e-s||f[1]>n+s||f[3]<n-s||l.push(f)};for(const f of this.walls)c(f,r);for(const f of this.moving)c(f,r);for(const f of this.props)c(f,o);for(const[f,d,u,h,p,m,g,v]of this.c.stairs){const y=Math.max(0,(r-p)/m);if(y>=1)continue;const w=g?d:f,b=g?h:u,x=v>0?w+(b-w)*y:b-(b-w)*y,[M,z]=v>0?[x,b]:[w,x];c(g?[f,M,u,z,p,p+m]:[M,d,z,h,p,p+m],r)}return l}blocked(e,n,t=ys){const[s,r,o]=this.toPlan(e[0],n,e[2]),i=t/this.kh;for(const l of this.near(s,o,r,i)){const c=Math.max(l[0]-s,0,s-l[2]),f=Math.max(l[1]-o,0,o-l[3]);if(c*c+f*f<i*i-1e-9)return!0}return!1}move(e,n,t,s=ys){const r=this.toPlan(e[0],e[1]-t,e[2]),o=this.toPlan(n[0],e[1]-t,n[2]),i=s/this.kh,l=o[0]-r[0],c=o[2]-r[2],f=Math.hypot(l,c),d=this.near(r[0],r[2],r[1],f+i+.5);if(!d.length)return n;const u=Math.max(1,Math.ceil(f/(i*.4))),h=[r[0],r[2]];for(let m=0;m<u;m++)h[0]+=l/u,h[1]+=c/u,z3(h,i,d);const p=this.toWorld(h[0],r[1],h[1]);return[p[0],n[1],p[2]]}freedom(e,n=.6,t=ys){if(this.blocked(e,e[1],t))return 0;let s=0;for(let r=0;r<8;r++){const o=r/8*Math.PI*2,i=this.move(e,[e[0]+Math.cos(o)*n,e[1],e[2]+Math.sin(o)*n],0,t);Math.hypot(i[0]-e[0],i[2]-e[2])>n*.75&&s++}return s}openHeading(e,n,t=3,s=ys){let r=n,o=-1/0;for(let i=-11;i<=12;i++){const l=i/24*Math.PI*2,c=n+l,f=this.walkAhead(e,c,t,s)-Math.abs(l)*.15-(Math.abs(l)>1.75?1.5:0);f>o&&(o=f,r=c)}return r}walkAhead(e,n,t=3,s=ys){const r=-Math.sin(n),o=-Math.cos(n),i=this.move(e,[e[0]+r*t,e[1],e[2]+o*t],0,s);return(i[0]-e[0])*r+(i[2]-e[2])*o}}function z3(a,e,n){for(let t=0;t<4;t++){let s=!1;for(const r of n){const o=a[0]-Math.min(Math.max(a[0],r[0]),r[2]),i=a[1]-Math.min(Math.max(a[1],r[1]),r[3]),l=o*o+i*i;if(!(l>=e*e)){if(l>1e-12){const c=Math.sqrt(l),f=(e-c)/c;a[0]+=o*f,a[1]+=i*f}else{const c=[a[0]-r[0],r[2]-a[0],a[1]-r[1],r[3]-a[1]],f=Math.min(...c);f===c[0]?a[0]=r[0]-e:f===c[1]?a[0]=r[2]+e:f===c[2]?a[1]=r[1]-e:a[1]=r[3]+e}s=!0}}if(!s)return}}function M3(a){const e=new Map;for(const t of a){const s=t.slice(0,4).map(o=>o.toFixed(3)).join(",");let r=e.get(s);r||e.set(s,r=[]),r.push(t)}const n=[];for(const t of e.values()){t.sort((r,o)=>r[4]-o[4]);let s=t[0].slice();for(const r of t.slice(1))r[4]<=s[5]+.01?s[5]=Math.max(s[5],r[5]):(n.push(s),s=r.slice());n.push(s)}return n}const Sr=new WeakMap;class Tt{constructor(e,n,t){this.cell=e,n.sort();const s=n.length;this.items=new Uint32Array(s);const r=new Float64Array(s),o=new Uint32Array(s+1);let i=0,l=-1;for(let c=0;c<s;c++){const f=Math.floor(n[c]/t);this.items[c]=n[c]-f*t,f!==l&&(r[i]=f,o[i++]=c,l=f)}o[i]=s,this.keys=r.slice(0,i),this.starts=o.slice(0,i+1)}keys;starts;items;end=0;static of(e,n,t){let s=0;t(()=>{s++});const r=2**Math.ceil(Math.log2(n+1)),o=new Float64Array(s);let i=0;return t((l,c,f)=>{o[i++]=Tt.key(l,c)*r+f}),new Tt(e,o,r)}static points(e,n,t,s){const r=!s&&typeof n=="object"?Sr.get(n)?.get(e):void 0;if(r)return r;const o=Tt.of(e,n.length,i=>{for(let l=0;l<n.length;l++)(!s||s(l))&&i(Math.floor(n[l]/e),Math.floor(t[l]/e),l)});if(!s&&typeof n=="object"){let i=Sr.get(n);i||Sr.set(n,i=new Map),i.set(e,o)}return o}static boxes(e,n,t){const s=new Float64Array(4);return Tt.of(e,n,r=>{for(let o=0;o<n;o++){t(o,s);for(let i=Math.floor(s[0]/e);i<=Math.floor(s[2]/e);i++)for(let l=Math.floor(s[1]/e);l<=Math.floor(s[3]/e);l++)r(i,l,o)}})}static key(e,n){return(e+4096)*8192+(n+4096)}at(e,n){const t=Tt.key(e,n),s=this.keys;let r=0,o=s.length-1;for(;r<=o;){const i=r+o>>1,l=s[i];if(l<t)r=i+1;else if(l>t)o=i-1;else return this.end=this.starts[i+1],this.starts[i]}return this.end=0,0}}const Je=16,Fa=.1;function S3(a){const e=Math.cos(a.yaw),n=Math.sin(a.yaw),[t,s,r]=a.origin;return[e,0,-n,0,0,1,0,0,n,0,e,0,t,s,r,1]}class A3{colliders=[];structures=[];bounds=new Float64Array(0);grid=null;stamp=new Uint32Array(0);gen=0;found=[];get size(){return this.colliders.length}add(e){if(!e.length)return;const n=this.colliders.length,t=n+e.length,s=new Float64Array(t*6);s.set(this.bounds),e.forEach((r,o)=>{this.structures.push(r),this.colliders.push(new k3(r.collision,S3(r),r.levels)),L3(r,s,(n+o)*6)}),this.bounds=s,this.stamp=new Uint32Array(t),this.gen=0,this.grid=Tt.boxes(Je,t,(r,o)=>{o[0]=s[r*6],o[1]=s[r*6+1],o[2]=s[r*6+2],o[3]=s[r*6+3]})}fresh(){return++this.gen===4294967295&&(this.stamp.fill(0),this.gen=1),this.gen}near(e,n,t){const s=this.found;s.length=0;const r=this.grid;if(!r)return s;const o=this.fresh(),i=this.bounds,l=this.stamp,c=Math.floor((e-t)/Je),f=Math.floor((e+t)/Je),d=Math.floor((n-t)/Je),u=Math.floor((n+t)/Je);for(let h=c;h<=f;h++)for(let p=d;p<=u;p++)for(let m=r.at(h,p),g=r.end;m<g;m++){const v=r.items[m];if(l[v]===o)continue;l[v]=o;const y=v*6;i[y]>e+t||i[y+2]<e-t||i[y+1]>n+t||i[y+3]<n-t||s.push(this.colliders[v])}return s}raycast(e,n,t=200){const s=this.grid,r=Math.hypot(n[0],n[1],n[2]);if(!s||r<1e-9)return null;const o=[n[0]/r,n[1]/r,n[2]/r],i=this.fresh(),l=this.stamp,c=this.bounds;let f=null,d=t;const u=(A,_)=>{for(let k=s.at(A,_),S=s.end;k<S;k++){const L=s.items[k];if(l[L]===i)continue;l[L]=i;const T=L*6;if(T3(e,o,c[T],c[T+4],c[T+1],c[T+2],c[T+5],c[T+3],d)<0)continue;const P=this.hitOne(L,e,o,d);P&&(f=P,d=P.t)}};let h=Math.floor(e[0]/Je),p=Math.floor(e[2]/Je);const m=o[0]>0?1:-1,g=o[2]>0?1:-1,v=Math.abs(o[0])>1e-9,y=Math.abs(o[2])>1e-9;let w=v?((m>0?(h+1)*Je:h*Je)-e[0])/o[0]:1/0,b=y?((g>0?(p+1)*Je:p*Je)-e[2])/o[2]:1/0;const x=v?Je/Math.abs(o[0]):1/0,M=y?Je/Math.abs(o[2]):1/0;let z=0;for(let A=0;A<1e5&&z<=d&&(u(h,p),w<b?(z=w,w+=x,h+=m):(z=b,b+=M,p+=g),!(!v&&!y));A++);return f}hitOne(e,n,t,s){const r=this.colliders[e],o=this.structures[e],i=r.toPlan(n[0],n[1],n[2]),l=r.toPlan(n[0]+t[0],n[1]+t[1],n[2]+t[2]),c=[l[0]-i[0],l[1]-i[1],l[2]-i[2]],f=o.collision;let d=s,u="solid",h=-1,p=0,m=null;const g=(x,M,z,A,_,k,S)=>{const L=C3(i,c,x,_,M,z,k,A,d);L!==null&&L[0]<d&&(d=L[0],h=L[1],p=L[2],u=S,m=null)};for(const x of f.solids)g(x[0],x[1],x[2],x[3],x[4],x[5],"solid");for(const x of f.floors)g(x[0],x[1],x[2],x[3],x[4]-Fa,x[4],"floor");for(const x of f.doors)g(x[0],x[1],x[2],x[3],x[4]-Fa,x[4],"door");for(const x of f.stairs){const[M,z,A,_,k,S,L,T]=x,P=L?z:M,R=L?_:A,O=Math.max(R-P,1e-6),U=(T>0?S:-S)/O,V=T>0?k-U*P:k-U*R,F=L?i[2]:i[0],j=L?c[2]:c[0],J=c[1]-U*j;if(Math.abs(J)<1e-9)continue;const K=(V+U*F-i[1])/J;if(K<0||K>=d)continue;const ue=i[0]+c[0]*K,me=i[2]+c[2]*K;if(ue<M||ue>A||me<z||me>_)continue;d=K,u="stair",h=-1;const Fe=Math.hypot(U,1);m=L?[0,1/Fe,-U/Fe]:[-U/Fe,1/Fe,0],c[1]*m[1]+c[0]*m[0]+c[2]*m[2]>0&&(m=[-m[0],-m[1],-m[2]])}if(d>=s)return null;let v;m?v=m:(v=[0,0,0],v[h]=p);const y=Math.cos(o.yaw),w=Math.sin(o.yaw),b=[y*v[0]+w*v[2],v[1],-w*v[0]+y*v[2]];return{p:[n[0]+t[0]*d,n[1]+t[1]*d,n[2]+t[2]*d],n:b,t:d,structure:o.name,kind:u}}}function L3(a,e,n){const t=a.collision;let s=1/0,r=1/0,o=-1/0,i=-1/0,l=1/0,c=-1/0;const f=(v,y,w)=>{s=Math.min(s,v[0]),r=Math.min(r,v[1]),o=Math.max(o,v[2]),i=Math.max(i,v[3]),l=Math.min(l,y),c=Math.max(c,w)};for(const v of t.solids)f(v,v[4],v[5]);for(const v of t.floors)f(v,v[4]-Fa,v[4]);for(const v of t.doors)f(v,v[4]-Fa,v[4]);for(const v of t.stairs)f(v,Math.min(v[4],v[4]+v[5]),Math.max(v[4],v[4]+v[5]));if(s===1/0){e.set([a.origin[0],a.origin[2],a.origin[0],a.origin[2],a.origin[1],a.origin[1]],n);return}const d=Math.cos(a.yaw),u=Math.sin(a.yaw);let h=1/0,p=1/0,m=-1/0,g=-1/0;for(const[v,y]of[[s,r],[o,r],[s,i],[o,i]]){const w=a.origin[0]+d*v+u*y,b=a.origin[2]-u*v+d*y;h=Math.min(h,w),m=Math.max(m,w),p=Math.min(p,b),g=Math.max(g,b)}e.set([h,p,m,g,a.origin[1]+l,a.origin[1]+c],n)}function T3(a,e,n,t,s,r,o,i,l){let c=0,f=l;const d=[n,t,s],u=[r,o,i];for(let h=0;h<3;h++){if(Math.abs(e[h])<1e-12){if(a[h]<d[h]||a[h]>u[h])return-1;continue}let p=(d[h]-a[h])/e[h],m=(u[h]-a[h])/e[h];if(p>m){const g=p;p=m,m=g}if(c=Math.max(c,p),f=Math.min(f,m),c>f)return-1}return c}function C3(a,e,n,t,s,r,o,i,l){let c=-1/0,f=l,d=-1,u=0;const h=[n,t,s],p=[r,o,i];for(let m=0;m<3;m++){if(Math.abs(e[m])<1e-12){if(a[m]<h[m]||a[m]>p[m])return null;continue}const g=(h[m]-a[m])/e[m],v=(p[m]-a[m])/e[m],y=Math.min(g,v),w=Math.max(g,v);if(y>c&&(c=y,d=m,u=e[m]>0?-1:1),f=Math.min(f,w),c>f)return null}return c>=0&&d>=0?[c,d,u]:null}const W={PLASTER:0,PLASTER_WARM:1,ASHLAR:2,CREAM:3,PAVING:4,GOLD:5,DOME:6,LAVENDER:7,TEAL:8,RED:9,WOOD:10,CLOTH:11,SOIL:12,LAWN:13,POOL:14,WINDOW:15,ROCK:16,INTERIOR:17,TILE:18,TILE_BAND:19,TILE_BORDER:20,LATTICE:21,CAVE:22,CAVE_TRIM:23,CAVE_FLOOR:24,CRYSTAL:25,GLOWATER:26,CAVE_ROCK:27,PAINT:28},Il=a=>a>=W.TILE&&a<=W.LATTICE,Ro=["plaster_terracotta","cream_ashlar","paving_slabs","gold_leaf","dome_tiles","ornament_panel","frieze_band","weathered_wood","pool_mosaic","garden_grass","sandstone_strata","canyon_floor"],Ae={METRES:0,PANEL:1,FRIEZE:2,STRIPES:3,PANE:4,TILE:5,BAND:6,BORDER:7,LATTICE:8,BLOCKS:9},fa=24,N3=2048/870,P3=.27,I3=1.15,ae=a=>({tex:null,size:3,own:1,detail:1,rough:.8,metal:0,f0:.04,wander:1,map:Ae.METRES,glow:"#000000",glowOwn:0,relief:0,blocks:0,wear:0,plaster:0,...a}),El="#FF9F45",se=[];se[W.PLASTER]=ae({base:"#FFFFFF",tex:"plaster_terracotta",size:4,detail:.85,rough:.85,relief:.5,wear:1,plaster:1});se[W.PLASTER_WARM]=ae({base:"#D9733F",tex:"plaster_terracotta",size:4,own:0,detail:.8,rough:.85,relief:.5,wear:1,plaster:1});se[W.ASHLAR]=ae({base:"#FFFFFF",tex:"cream_ashlar",size:2.4,detail:.9,rough:.8,wander:.7,relief:1,wear:.8});se[W.CREAM]=ae({base:"#E8C98A",tex:"plaster_terracotta",size:3,own:0,detail:.35,rough:.7,wander:.6,map:Ae.BLOCKS,blocks:1.2,relief:.4,wear:.7});se[W.PAVING]=ae({base:"#F4E6D0",tex:"paving_slabs",size:3,detail:.9,rough:.85,wander:.8,relief:.8,wear:.2});se[W.GOLD]=ae({base:"#FFFFFF",tex:"gold_leaf",size:2,detail:.7,rough:.32,metal:.75,wander:.4,wear:.15});se[W.DOME]=ae({base:"#FFFFFF",tex:"dome_tiles",size:1.5,detail:.9,rough:.2,f0:.05,wander:.5,relief:.5,wear:.25});se[W.LAVENDER]=ae({base:"#FFFFFF",tex:"ornament_panel",size:2.4,rough:.5,map:Ae.PANEL,wander:.4,glow:"#E6D2FF",glowOwn:1,relief:.35,wear:.4});se[W.TEAL]=ae({base:"#FFFFFF",tex:"frieze_band",size:1.2,rough:.55,map:Ae.FRIEZE,wander:.4,relief:.35,wear:.4});se[W.RED]=ae({base:"#B5432C",tex:"plaster_terracotta",size:3,own:0,detail:.55,rough:.6,relief:.4,wear:.8,plaster:.5});se[W.WOOD]=ae({base:"#FFFFFF",tex:"weathered_wood",size:2,detail:.85,rough:.75,relief:.6,wear:.6});se[W.CLOTH]=ae({base:"#EADCC0",size:.6,rough:.9,map:Ae.STRIPES,wander:.5,glow:El,glowOwn:1});se[W.SOIL]=ae({base:"#5E3A24",tex:"canyon_floor",size:3,own:0,detail:.6,rough:.95,wander:.6,relief:.5});se[W.LAWN]=ae({base:"#7DAA4A",tex:"garden_grass",size:3,own:0,detail:.45,rough:.95,wander:.6});se[W.POOL]=ae({base:"#FFFFFF",tex:"pool_mosaic",size:2,detail:.9,rough:.45,f0:.04,wander:.3,relief:.4});se[W.WINDOW]=ae({base:"#141A24",rough:.08,f0:.05,wander:.2,map:Ae.PANE,glow:El});se[W.ROCK]=ae({base:"#FFFFFF",tex:"sandstone_strata",size:12,detail:.9,rough:.9,relief:1.2,wear:.6});se[W.INTERIOR]=ae({base:"#1C120D",rough:.9,wander:.3,glow:"#FF9850"});se[W.TILE]=ae({base:"#FFFFFF",size:.46,rough:.2,f0:.05,wander:.3,map:Ae.TILE,wear:.35});se[W.TILE_BAND]=ae({base:"#FFFFFF",size:.5,rough:.2,f0:.05,wander:.3,map:Ae.BAND,wear:.35});se[W.TILE_BORDER]=ae({base:"#FFFFFF",size:.3,rough:.2,f0:.05,wander:.3,map:Ae.BORDER,wear:.35});se[W.LATTICE]=ae({base:"#4A2716",tex:"weathered_wood",size:5,own:0,detail:.7,rough:.7,wander:.3,map:Ae.LATTICE,wear:.3});const E3=[["#EAD5AA","#17827C","#B0452A","#2A1822","#DDA53C"],["#EEE0C2","#2FA8A2","#1F3F8A","#1E1630","#E2AC44"],["#BF5E38","#EBD8B0","#18736F","#2A1822","#DDA53C"],["#F0E2C4","#8F7CC4","#238A84","#2A1A38","#E3B04A"],["#F2EAD8","#2AAAB0","#1B4796","#132650","#DDA53C"],["#ECDAB4","#27498F","#B4492C","#22182A","#DDA53C"]];se[W.CAVE]=ae({base:"#2A6A60",tex:"cream_ashlar",size:4.8,own:0,detail:.8,rough:.8,wander:.6,relief:1,wear:.8});se[W.CAVE_TRIM]=ae({base:"#3C8476",tex:"cream_ashlar",size:2.4,own:0,detail:.65,rough:.7,wander:.4,relief:1,wear:.7});se[W.CAVE_FLOOR]=ae({base:"#2B5F57",tex:"paving_slabs",size:3,own:0,detail:.75,rough:.6,wander:.5,relief:.8,wear:.2});se[W.CRYSTAL]=ae({base:"#7DF5C8",rough:.2,wander:0});se[W.GLOWATER]=ae({base:"#3FE09A",rough:.1,wander:0});se[W.CAVE_ROCK]=ae({base:"#22564C",tex:"sandstone_strata",size:12,own:0,detail:.85,rough:.9,wander:.8,relief:1,wear:.5});se[W.PAINT]=ae({base:"#FFFFFF",tex:"plaster_terracotta",size:1.5,own:0,detail:.3,rough:.62,wander:.25,glow:"#FFB070",glowOwn:1});function ao(a){const e=parseInt(a.slice(1),16),n=t=>{const s=t/255;return s<=.04045?s/12.92:Math.pow((s+.055)/1.055,2.4)};return[n(e>>16&255),n(e>>8&255),n(e&255)]}function O3(){return E3.flatMap(a=>a.map(e=>[...ao(e),0]))}function R3(){return se.map(a=>({base:[...ao(a.base),a.rough],tex:[a.tex?Ro.indexOf(a.tex):-1,a.size,a.own,a.detail],look:[a.metal,a.f0,a.wander,a.map],glow:[...ao(a.glow),a.glowOwn],paint:[a.relief,a.blocks,a.wear,a.plaster]}))}const Ps=64,mn=1/512,Da=4096,U3=8,F3=20,D3=.5,Ol=new Float32Array(1),W3=new Uint32Array(Ol.buffer);function Ar(a){Ol[0]=a;const e=W3[0],n=e>>>16&32768,t=e&8388607,s=(e>>>23&255)-112;return s<=0?s<-10?n:n|((t|8388608)>>1-s)+4096>>13:s>=31?n|31744:n|(s<<10)+(t+4096>>13)}function H3(a,e,n){const t=Math.max(a,e,n);if(!(t>1e-6))return 0;const s=Math.ceil(Math.min(1,Math.sqrt(t/Da))*255)/255,r=s*s*Da,o=i=>Math.min(255,Math.round(i/r*255));return(o(a)|o(e)<<8|o(n)<<16|Math.round(s*255)<<24)>>>0}function q3(a,e,n){const t=Math.abs(a)+Math.abs(e)+Math.abs(n)||1;let s=a/t,r=e/t;if(n<0){const o=(1-Math.abs(r))*(s>=0?1:-1);r=(1-Math.abs(s))*(r>=0?1:-1),s=o}return(Math.round(s*32767)&65535|(Math.round(r*32767)&65535)<<16)>>>0}function B3(a){const e=a.mat.length,n=a.idx,t=new Int32Array(e);for(let d=0;d<e;d++)t[d]=d;const s=d=>{for(;t[d]!==d;)t[d]=t[t[d]],d=t[d];return d};for(let d=0;d<n.length;d+=3){const u=s(n[d]),h=s(n[d+1]),p=s(n[d+2]);t[h]=u,t[s(p)]=u}const r=new Float32Array(e*2).fill(1/0),o=new Float32Array(e*2).fill(-1/0),i=a.uv,l=a.nrm,c=new Uint8Array(e);for(let d=0;d<e;d++){const u=s(d);r[u*2]=Math.min(r[u*2],i[d*2]),r[u*2+1]=Math.min(r[u*2+1],i[d*2+1]),o[u*2]=Math.max(o[u*2],i[d*2]),o[u*2+1]=Math.max(o[u*2+1],i[d*2+1]),l[d*3]*l[u*3]+l[d*3+1]*l[u*3+1]+l[d*3+2]*l[u*3+2]<.98&&(c[u]=1)}const f=new Float32Array(e*2);for(let d=0;d<e;d++){const u=s(d),h=se[a.mat[d]]??se[W.PLASTER],p=r[u*2],m=r[u*2+1],g=o[u*2]-p,v=o[u*2+1]-m,y=i[d*2],w=i[d*2+1];if(h.map===Ae.PANE)f[d*2]=c[u]?-1:g>1e-6?(y-p)/g:0,f[d*2+1]=c[u]?-1:v>1e-6?(w-m)/v:0;else if(h.map===Ae.PANEL||h.map===Ae.FRIEZE){const b=Math.max(1,Math.round(v/h.size)),x=h.map===Ae.PANEL?h.size:v/b*N3,M=Math.max(1,Math.round(g/x));f[d*2]=g>1e-6?(y-p)/g*M:0,f[d*2+1]=v>1e-6?(w-m)/v*b:0}else if(h.map===Ae.TILE){const b=Math.max(1,Math.round(g/h.size)),x=Math.max(1,Math.round(v/h.size));f[d*2]=g>1e-6?(y-p)/g*b:0,f[d*2+1]=v>1e-6?(w-m)/v*x:0}else if(h.map===Ae.BAND||h.map===Ae.BORDER){const b=v>g*1.25,x=b?v:g,M=b?g:v,z=Math.max(1,Math.round(M/h.size)),A=Math.max(1,Math.round(x/(M/z))),_=b?w-m:y-p,k=b?y-p:w-m;f[d*2]=x>1e-6?_/x*A:0,f[d*2+1]=M>1e-6?k/M*z:0}else if(h.map===Ae.LATTICE){const b=g/2,x=b/Math.max(1,Math.round(b/Math.max(P3,g/11))),M=Math.max(1,Math.round((v>3.6?v*.42:Math.min(I3,v*.45))/x));f[d*2]=(y-p-b)/x,f[d*2+1]=(w-m)/x-M}else if(h.map===Ae.BLOCKS){const b=v>g*1.25,x=b?v:g,M=b?g:v,z=Math.max(1,Math.round(x/(b?h.blocks/2:h.blocks))),A=Math.imul(u,2654435761)>>>29,_=b?w-m:y-p,k=b?y-p:w-m;f[d*2]=A+(x>1e-6?_/x*z:0),f[d*2+1]=M>1e-6?k/M:0}else f[d*2]=y-Math.floor(p/fa)*fa,f[d*2+1]=w-Math.floor(m/fa)*fa}return f}function $3(a,e,n=Ps){const t=a.mat.length,s=a.idx.length/3,r=a.idx,o=a.pos,i=B3(a),l=new Float64Array(s);for(let k=0;k<s;k++){const S=r[k*3],L=r[k*3+1],T=r[k*3+2],P=Math.floor((o[S*3]+o[L*3]+o[T*3])/3/n),R=Math.floor((o[S*3+2]+o[L*3+2]+o[T*3+2])/3/n);l[k]=((P+4096)*8192+(R+4096))*16777216+k}l.sort();const c=new Uint8Array(s);for(let k=0;k<s;k++){const S=r[k*3]*3,L=r[k*3+1]*3,T=r[k*3+2]*3,P=o[L]-o[S],R=o[L+1]-o[S+1],O=o[L+2]-o[S+2],U=o[T]-o[S],V=o[T+1]-o[S+1],F=o[T+2]-o[S+2];c[k]=Math.hypot(R*F-O*V,O*U-P*F,P*V-R*U)*.5>=D3?1:0}let f=Math.ceil(t*1.1)+1024,d=new Uint16Array(f*4),u=new Uint32Array(f*5);const h=new Uint16Array(r.length+2),p=[],m=[],g=[],v=[],y=[],w=new Int32Array(t).fill(-1),b=[],x=[];let M=0,z=0;const A=()=>{if(!b.length)return;let k=1/0,S=1/0,L=1/0,T=-1/0,P=-1/0,R=-1/0;for(const X of b)k=Math.min(k,o[X*3]),S=Math.min(S,o[X*3+1]),L=Math.min(L,o[X*3+2]),T=Math.max(T,o[X*3]),P=Math.max(P,o[X*3+1]),R=Math.max(R,o[X*3+2]);let O=mn;for(;Math.max(T-k,P-S,R-L)/O>65e3;)O*=2;const U=Math.floor(k/O),V=Math.floor(S/O),F=Math.floor(L/O);if(M+b.length>f){f=Math.max(f*2,M+b.length);const X=new Uint16Array(f*4);X.set(d),d=X;const $e=new Uint32Array(f*5);$e.set(u),u=$e}const j=M,J=e.night,K=e.fire,ue=e.fireOf,me=e.fireBody,Fe=a.nrm,mt=a.tint;for(const X of b){const $e=(Ht,Yl)=>Math.max(0,Math.min(65535,Math.round(Ht/O)-Yl));d[M*4]=$e(o[X*3],U),d[M*4+1]=$e(o[X*3+1],V),d[M*4+2]=$e(o[X*3+2],F),d[M*4+3]=a.mat[X]&255|a.glow[X]<<8;const Qe=M*5;u[Qe]=q3(Fe[X*3],Fe[X*3+1],Fe[X*3+2]),u[Qe+1]=(Ar(i[X*2])|Ar(i[X*2+1])<<16)>>>0,u[Qe+2]=(mt[X*3]|mt[X*3+1]<<8|mt[X*3+2]<<16|a.ao[X]<<24)>>>0,u[Qe+3]=H3(J[X*3],J[X*3+1],J[X*3+2]),u[Qe+4]=((ue[X]<0?65535:ue[X]&65535)|(Ar(Math.min(K[X],65e3))|(me[X]?32768:0))<<16)>>>0,M++}const Cn=z;for(const X of[1,0]){for(const $e of x)if(c[$e]===X)for(let Qe=0;Qe<3;Qe++)h[z++]=w[r[$e*3+Qe]];X&&v.push(z-Cn)}p.push(U*O,V*O,F*O,O),m.push(k,S,L,T,P,R),g.push(Cn,z-Cn,j),y.push(_);for(const X of b)w[X]=-1;b.length=0,x.length=0};let _=-1;for(let k=0;k<s;k++){const S=Math.floor(l[k]/16777216),L=l[k]-S*16777216;(S!==_||b.length>65532)&&(A(),_=S),x.push(L);for(let T=0;T<3;T++){const P=r[L*3+T];w[P]<0&&(w[P]=b.length,b.push(P))}}return A(),{pos:d.slice(0,M*4),attr:u.slice(0,M*5),idx:z%2?h.slice(0,z+1):h.slice(0,z),chunks:new Float32Array(p),boxes:new Float32Array(m),draws:new Uint32Array(g),solid:new Uint32Array(v),cells:new Int32Array(y),vertices:M,triangles:s}}function V3(a){if(a.length===1)return a[0];const e=[];for(const x of a)for(let M=0;M<x.cells.length;M++)e.push({p:x,i:M,cell:x.cells[M],step:x.chunks[M*4+3]});e.sort((x,M)=>x.cell-M.cell||x.step-M.step);const n=({p:x,i:M,step:z})=>[0,1,2].map(A=>Math.round(x.chunks[M*4+A]/z)),t=({p:x,i:M,step:z})=>[0,1,2].map(A=>Math.floor(x.boxes[M*6+3+A]/z)+1),s=[];let r=[],o=0,i=[0,0,0],l=[0,0,0];for(const x of e){const M=J0(x.p,x.i),z=n(x),A=t(x);r.length>0&&r[0].cell===x.cell&&r[0].step===x.step&&o+M<=65532&&[0,1,2].every(k=>Math.max(l[k],A[k])-Math.min(i[k],z[k])<=65535)||(r.length&&s.push(r),r=[],o=0,i=z,l=A),r.push(x),o+=M,i=i.map((k,S)=>Math.min(k,z[S])),l=l.map((k,S)=>Math.max(k,A[S]))}r.length&&s.push(r);let c=0,f=0;for(const x of a){c+=x.vertices;for(let M=1;M<x.draws.length;M+=3)f+=x.draws[M]}const d=new Uint16Array(c*4),u=new Uint32Array(c*5),h=new Uint16Array(f+f%2),p=new Float32Array(s.length*4),m=new Float32Array(s.length*6),g=new Uint32Array(s.length*3),v=new Int32Array(s.length),y=new Uint32Array(s.length);let w=0,b=0;return s.forEach((x,M)=>{const z=x[0].step,A=w,_=b,k=[0,1,2].map(T=>Math.min(...x.map(P=>n(P)[T]))),S=[1/0,1/0,1/0,-1/0,-1/0,-1/0],L=[];for(const T of x){const{p:P,i:R}=T,O=J0(P,R),U=P.draws[R*3+2],V=n(T),F=V[0]-k[0],j=V[1]-k[1],J=V[2]-k[2];L.push(w-A);for(let K=0;K<O;K++){const ue=(U+K)*4,me=(w+K)*4;d[me]=P.pos[ue]+F,d[me+1]=P.pos[ue+1]+j,d[me+2]=P.pos[ue+2]+J,d[me+3]=P.pos[ue+3]}u.set(P.attr.subarray(U*5,(U+O)*5),w*5),w+=O;for(let K=0;K<3;K++)S[K]=Math.min(S[K],P.boxes[R*6+K]),S[K+3]=Math.max(S[K+3],P.boxes[R*6+3+K])}for(const T of[!0,!1])x.forEach((P,R)=>{const{p:O,i:U}=P,V=O.draws[U*3],F=O.draws[U*3+1],j=O.solid[U];for(let J=T?0:j;J<(T?j:F);J++)h[b++]=O.idx[V+J]+L[R]}),T&&(y[M]=b-_);p.set([k[0]*z,k[1]*z,k[2]*z,z],M*4),m.set(S,M*6),g.set([_,b-_,A],M*3),v[M]=x[0].cell}),{pos:d,attr:u,idx:h,chunks:p,boxes:m,draws:g,solid:y,cells:v,vertices:w,triangles:a.reduce((x,M)=>x+M.triangles,0)}}function J0(a,e){return(e+1<a.cells.length?a.draws[(e+1)*3+2]:a.vertices)-a.draws[e*3+2]}const ei={arrayStride:U3,attributes:[{shaderLocation:0,offset:0,format:"uint16x4"}]},G3={arrayStride:F3,attributes:[{shaderLocation:1,offset:0,format:"snorm16x2"},{shaderLocation:2,offset:4,format:"float16x2"},{shaderLocation:3,offset:8,format:"unorm8x4"},{shaderLocation:4,offset:12,format:"unorm8x4"},{shaderLocation:5,offset:16,format:"uint32"}]},Lr=Q.archTexPx,j3=10,K3={cpu:0,frustum:1,gpu:2}[new URLSearchParams(typeof location>"u"?"":location.search).get("cull")??(Q.gpuCull?"gpu":"cpu")]??2,Z3=Array.from({length:6},()=>[0,0,0,0]);class Y3{constructor(e,n,t,s,r){this.kit=e,this.env=n,this.scene=t,this.order=s,this.u=e.uniforms(At.structs.ArchU,"arch"),this.eyeU=e.uniforms(At.structs.ArchEye,"arch.eye"),this.cull=new x3(e,n.shadows.views,i=>{const l=n.shadows.passes[i]?.enabled;return typeof l=="function"?l():!!l}),this.cull.supported||(this.settings.cull=0),this.refresh();const o=this.tex=Ba(e,[205,160,128,255],Ro.length,"arch.textures.none");this.texRef=new Qn(()=>this.tex),Promise.resolve(r).then(()=>X3(e)).then(i=>{this.tex=i;for(const l of this.lit)l.set("matTex",i);o.destroy()},i=>console.warn("arch: the textures did not load",i))}collision=new A3;parts=[];settings={lamps:.4,hold:4,glow:1.4,on:-1,violet:.75,wander:1,bounce:1,debug:0,paint:1,relief:1,masonry:1,grime:1,streaks:1,dust:1,marks:1,paintFull:Q.phone?0:1,cull:K3};cull;room=null;drawn=new Map;get ready(){return Promise.all(this.pending).then(()=>{})}u;eyeU;eyeView=new Float64Array(16);tex;texRef;nextJob=1;pending=[];drawnParts=[];frameSeen=-1;bundles=new Map;lit=[];knob=new hi(()=>{this.knobs(),this.eye()},"arch.knobs");get gpu(){return this.cull.supported&&this.settings.cull>0}passes(){return this.gpu?[this.knob,...this.cull.passes()]:[this.knob]}get look(){return{AU:this.u,matTex:this.texRef}}refresh(){this.u.set({mats:R3(),pal:O3()}),this.knobs()}knobs(){const e=this.settings;this.u.set({night:[e.lamps,e.hold,e.glow,e.on],look:[e.violet,e.wander,e.debug,e.bounce],room:this.room??Z3,paint:[e.paint,e.relief,e.masonry,e.paintFull],wear:[e.grime,e.streaks,e.dust,e.marks]}),this.u.upload(),this.cull.settings.occlusion=e.cull>=2,this.cull.settings.freeze=e.debug===5}eye(){const e=this.kit.mainView.camera,n=e.position,t=e.view,s=this.eyeView,r=[Math.round(n[0]/mn)*mn,Math.round(n[1]/mn)*mn,Math.round(n[2]/mn)*mn],o=[n[0]-r[0],n[1]-r[1],n[2]-r[2]];s.set(t);for(let i=0;i<3;i++)s[12+i]=-(t[i]*o[0]+t[4+i]*o[1]+t[8+i]*o[2]);this.eyeU.set({at:[r[0],r[1],r[2],0],viewProj:rc(e.proj,s)}),this.eyeU.upload()}walk(e){e.moreNear=(n,t,s)=>this.collision.near(n,t,s)}add(e,n="city",t={}){this.collision.add(e.colliders);const s={name:e.name,slot:n,lights:e.lights,water:e.water,beds:e.beds,stats:null};this.parts.push(s);const r=performance.now(),o=e.regions??[e.mesh],i=o.reduce((c,f)=>c+f.idx.length/3,0),l=Promise.all(o.map(c=>this.bake({id:this.nextJob++,mesh:c,lights:e.lights,colliders:e.colliders,options:t}))).then(c=>{const f=performance.now(),d=e.lights.filter(g=>g.when==="fire"),u=V3(c.map(g=>g.packed)),h=this.upload(e.name,u,d);this.draw(h,n);const p=h.pos.size+h.attr.size+h.idx.size+h.chunks.size+h.fireBuf.size,m=g=>Math.max(...c.map(v=>v.ms[g]));return s.stats={name:e.name,triangles:i,drawn:u.triangles,vertices:u.vertices,pieces:h.count,lights:e.lights.length,fires:d.length,colliders:e.colliders.length,bytes:p,ms:{refine:m("refine"),light:m("light"),pack:m("pack"),worker:f-r,upload:performance.now()-f}},s.stats});return this.pending.push(l.catch(()=>{})),l}bake(e){const n=new Worker(new URL("/portalverse/assets/bake.worker-BIFtMt-v.js",import.meta.url),{type:"module",name:`arch.bake${e.id}`}),t=e.mesh;return new Promise((s,r)=>{n.onmessage=i=>{"error"in i.data?r(new Error(`arch: the bake failed: ${i.data.error}`)):s(i.data)},n.onerror=i=>r(new Error(`arch: the bake's worker: ${i.message}`));const o=new Set([t.pos.buffer,t.nrm.buffer,t.uv.buffer,t.mat.buffer,t.tint.buffer,t.ao.buffer,t.glow.buffer,t.idx.buffer]);n.postMessage(e,[...o])}).finally(()=>n.terminate())}upload(e,n,t){const s=this.kit,r=new Float32Array(Math.max(1,t.length)*4);t.forEach((i,l)=>r.set([i.color[0],i.color[1],i.color[2],0],l*4));const o={name:e,pos:s.storage({label:`arch.${e}.pos`,data:n.pos,usage:["vertex","copy-dst"]}),attr:s.storage({label:`arch.${e}.attr`,data:n.attr,usage:["vertex","copy-dst"]}),idx:s.storage({label:`arch.${e}.idx`,data:n.idx,usage:["index","copy-dst"]}),chunks:s.storage({label:`arch.${e}.chunks`,data:n.chunks}),fireBuf:s.storage({label:`arch.${e}.fires`,data:r}),fireData:r,fireLights:t,boxes:n.boxes,draws:n.draws,solid:n.solid,count:n.draws.length/3,set:null,hidden:!1};return this.drawnParts.push(o),o}draw(e,n){const t={buffer:e.idx,format:"uint16"},s={vertexBuffers:[{layout:ei,buffer:e.pos},{layout:G3,buffer:e.attr}],indices:t},r={vertex:"vsShadow",fragment:null,vertexBuffers:[{layout:ei,buffer:e.pos}],indices:t,bind:{chunks:e.chunks}};if(this.order.into(n,()=>this.scene.draw(At,{label:`arch.${e.name}`,vertex:"vs",fragment:"fs",cull:"back",...s,bind:{chunks:e.chunks,AU:this.u,AE:this.eyeU,matTex:this.texRef,fires:e.fireBuf},enabled:()=>!e.hidden&&!this.gpu,encode:(i,l)=>this.pieces(i,e,l.pass.opts.view??this.kit.mainView,"scene")})),this.env.shadows.passes.forEach(i=>i.draw(At,{label:`${i.label}.arch.${e.name}`,cull:"none",...r,enabled:()=>!e.hidden&&!this.gpu,encode:(l,c)=>this.pieces(l,e,c.pass.opts.view??this.kit.mainView,i.label)})),!this.cull.supported)return;const o=e.set=this.cull.add(e.name,e.boxes,e.draws,e.solid);this.lit.push(this.bundle(`arch.${n}`,()=>this.order.into(n,()=>this.scene.bundle(`arch.${n}`))).draw(At,{label:`arch.${e.name}`,vertex:"vs",fragment:"fs",cull:"back",...s,bind:{chunks:e.chunks,AU:this.u,AE:this.eyeU,matTex:this.tex,fires:e.fireBuf},enabled:()=>!e.hidden,indirect:o.indirect(()=>this.settings.debug===5?p3:Y0)})),this.bundle("arch.occluders",()=>this.cull.prez.bundle("arch.occluders")).draw(At,{label:`arch.occluders.${e.name}`,cull:"back",...r,fragment:"fsDepth",enabled:()=>!e.hidden,indirect:o.indirect(Ra)}),this.env.shadows.passes.forEach((i,l)=>this.bundle(`${i.label}.arch`,()=>i.bundle(`${i.label}.arch`)).draw(At,{label:`${i.label}.arch.${e.name}`,cull:"none",...r,fragment:"fsDepth",enabled:()=>!e.hidden,indirect:o.indirect(so+l)}))}bundle(e,n){let t=this.bundles.get(e);return t||(this.bundles.set(e,t=n()),t.enabled=()=>this.gpu),t}pieces(e,n,t,s){this.frameSeen!==this.kit.frameIndex&&(this.frameSeen=this.kit.frameIndex,this.drawn.clear());const r=t.camera.planes,o=n.boxes,i=n.draws;let l=0,c=0;for(let d=0;d<n.count;d++){const u=d*6;let h=!0;for(let p=0;p<24&&h;p+=4){const m=r[p]>0?o[u+3]:o[u],g=r[p+1]>0?o[u+4]:o[u+1],v=r[p+2]>0?o[u+5]:o[u+2];r[p]*m+r[p+1]*g+r[p+2]*v+r[p+3]<0&&(h=!1)}h&&(e.drawIndexed(i[d*3+1],1,i[d*3],i[d*3+2],d),l++,c+=i[d*3+1]/3)}const f=this.drawn.get(s);this.drawn.set(s,{pieces:(f?.pieces??0)+l,triangles:(f?.triangles??0)+c})}ignite(e,n,t=1){let s=0;for(const r of this.drawnParts){let o=!1;r.fireLights.forEach((i,l)=>{Math.hypot(i.p[0]-e[0],i.p[1]-e[1],i.p[2]-e[2])>n||(r.fireData[l*4+3]=t,o=!0,s++)}),o&&r.fireBuf.write(r.fireData)}return s}douse(e,n){return this.ignite(e,n,0)}show(e){for(const n of this.drawnParts)n.hidden=!e}underground=null;lampsNear(e,n,t,s,r=[]){const o=this.settings,i=Math.min(1,Math.max(0,(.06-s)/.14)),l=o.on>=0?o.on:i*i*(3-2*i),c=Math.min(t,o.hold)/(o.hold*Math.max(t,1e-6)),f=[],d=this.underground?.(e)??!0,u=1/Math.max(t,1e-6),h=p=>m=>{if(m.when==="under"&&!d)return;const g=Math.hypot(m.p[0]-e[0],m.p[1]-e[1],m.p[2]-e[2]);if(g>(m.radius??30))return;const v=m.when==="fire"?this.fireLit(m):m.when==="under"?u/c:l;v>0&&f.push({l:m,d:g,k:v,w:p})};for(const p of this.parts)p.lights.forEach(h(j3));return r.forEach(h(9)),f.sort((p,m)=>p.d-m.d),f.slice(0,n).flatMap(({l:p,k:m,w:g})=>[[p.p[0],p.p[1],p.p[2],p.candela*o.lamps*c*m],[p.color[0],p.color[1],p.color[2],g]])}fireLit(e){for(const n of this.drawnParts){const t=n.fireLights.indexOf(e);if(t>=0)return n.fireData[t*4+3]}return 0}raycast(e,n,t=200){return this.collision.raycast(e,n,t)}stats(){return{parts:this.parts.map(e=>e.stats),drawn:Object.fromEntries(this.gpu?this.gpuDrawn():this.drawn)}}gpuDrawn(){const e=this.cull.drawn,n=new Map,t=s=>e.get(s)??{pieces:0,triangles:0};return n.set("scene",t(Y0)),this.env.shadows.passes.forEach((s,r)=>n.set(s.label,t(so+r))),n.set("occluders",t(Ra)),n.set("hidden",this.cull.hidden),n}cullStats(){return{cull:this.gpu?this.settings.cull>=2?"gpu+occlusion":"gpu":"cpu",occluding:this.gpu&&this.cull.occluding,paying:this.cull.paying,pieces:this.cull.total||this.drawnParts.reduce((e,n)=>e+n.count,0),drawn:Object.fromEntries(this.gpu?this.gpuDrawn():this.drawn)}}}async function X3(a){const e=Lr<=512?"tex/512":"tex",n=await Promise.all(Ro.map(async t=>createImageBitmap(await bi(qa(`${e}/${t}.webp`),"low"),{resizeWidth:Lr,resizeHeight:Lr,resizeQuality:"high",colorSpaceConversion:"none",premultiplyAlpha:"none"})));return co(a,n,{srgb:!0,mips:!0,label:"arch.textures"})}const qn=1e-9,xn=.02,nt=a=>{const e=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/e,a[1]/e,a[2]/e]},ka=(a,e)=>[a[0]-e[0],a[1]-e[1],a[2]-e[2]],yn=(a,e)=>[a[1]*e[2]-a[2]*e[1],a[2]*e[0]-a[0]*e[2],a[0]*e[1]-a[1]*e[0]],jt=(a,e)=>a[0]*e[0]+a[1]*e[1]+a[2]*e[2];function Rl(a){let e=0;for(let n=0,t=a.length-1;n<a.length;t=n++)e+=a[t][0]*a[n][1]-a[n][0]*a[t][1];return e/2}function Ul(a){const e=a.length;if(e<3)return[];const n=Array.from({length:e},(o,i)=>i);Rl(a)<0&&n.reverse();const t=[],s=(o,i,l,c,f)=>{const d=(i[0]-o[0])*(l[1]-o[1])-(i[1]-o[1])*(l[0]-o[0]);if(f?d<-qn:d<=qn)return!1;for(const u of c){const h=a[u];if(h===o||h===i||h===l)continue;const p=(i[0]-o[0])*(h[1]-o[1])-(i[1]-o[1])*(h[0]-o[0]),m=(l[0]-i[0])*(h[1]-i[1])-(l[1]-i[1])*(h[0]-i[0]),g=(o[0]-l[0])*(h[1]-l[1])-(o[1]-l[1])*(h[0]-l[0]);if(p>=-qn&&m>=-qn&&g>=-qn)return!1}return!0};let r=0;for(;n.length>3&&r++<1e4;){let o=!1;for(const i of[!1,!0]){for(let l=0;l<n.length;l++){const c=n[(l+n.length-1)%n.length],f=n[l],d=n[(l+1)%n.length];if(s(a[c],a[f],a[d],n,i)){t.push(c,f,d),n.splice(l,1),o=!0;break}}if(o)break}if(!o)break}return n.length===3&&t.push(n[0],n[1],n[2]),t}function Wa(a){const e=Ul(a);for(let n=0;n<e.length;n+=3){const t=e[n+1];e[n+1]=e[n+2],e[n+2]=t}return e}function Q3(a,e){const n=a.length,t=[];let s=!0;for(let l=0;l<n&&s;l++){const c=a[l],f=a[(l+1)%n],d=a[(l+2)%n],u=f[0]-c[0],h=f[1]-c[1],p=f[2]-c[2],m=d[0]-f[0],g=d[1]-f[1],v=d[2]-f[2];e[0]*(h*v-p*g)+e[1]*(p*m-u*v)+e[2]*(u*g-h*m)<-1e-7&&(s=!1)}if(s){for(let l=1;l<n-1;l++)t.push(0,l,l+1);return t}const r=nt(Math.abs(e[1])<.9?yn([0,1,0],e):yn([1,0,0],e)),o=yn(e,r),i=a[0];return Ul(a.map(l=>{const c=ka(l,i);return[jt(c,r),jt(c,o)]}))}function ws(a,e,n=!1){const t=a.length,s=o=>{const i=a[o],l=a[(o+1)%t],c=Math.hypot(l[0]-i[0],l[1]-i[1])||1;return[(l[0]-i[0])/c,(l[1]-i[1])/c]},r=o=>[o[1],-o[0]];return a.map((o,i)=>{const l=!n&&i===0,c=!n&&i===t-1,f=s(l?0:(i-1+t)%t),d=s(c?t-2:i),u=r(f),h=r(d),p=[u[0]+h[0],u[1]+h[1]],m=Math.hypot(p[0],p[1]);if(m<1e-9)return[o[0]+h[0]*e,o[1]+h[1]*e];const g=Math.min(1/Math.max((p[0]*h[0]+p[1]*h[1])/m,.25),4);return[o[0]+p[0]/m*e*g,o[1]+p[1]/m*e*g]})}function J3(a,e){const n=a.length,t=a.map(f=>[f[0],f[1]]),s=a[0],r=a[1],o=a[n-2],i=a[n-1],l=Math.hypot(r[0]-s[0],r[1]-s[1])||1,c=Math.hypot(i[0]-o[0],i[1]-o[1])||1;return t[0]=[s[0]-(r[0]-s[0])/l*e,s[1]-(r[1]-s[1])/l*e],t[n-1]=[i[0]+(i[0]-o[0])/c*e,i[1]+(i[1]-o[1])/c*e],t}class e4{P=[];N=[];U=[];M=[];T=[];A=[];G=[];I=[];owners=[""];ownerIds=new Map([["",0]]);ownerRuns=[0,0];ownerNow=0;placements=[];yaw=0;c=1;s=0;t=[0,0,0];stack=[];style={tint:[1,1,1],ao:1,glow:0,pal:0};get vertexCount(){return this.P.length/3}get triangleCount(){return this.I.length/3}at(e,n,t,s=0){const[r,o,i]=this.xf([e,n,t]);return this.t=[r,o,i],this.yaw+=s,this.c=Math.cos(this.yaw),this.s=Math.sin(this.yaw),this}push(){return this.stack.push({yaw:this.yaw,t:[...this.t]}),this}pop(){const e=this.stack.pop();return e&&(this.yaw=e.yaw,this.t=e.t,this.c=Math.cos(e.yaw),this.s=Math.sin(e.yaw)),this}group(e){const n={...this.style};return this.push(),e(),this.pop(),this.style=n,this}with(e,n){const t=this.style;return this.style={tint:e.tint??t.tint,ao:e.ao??t.ao,glow:e.glow??t.glow,pal:e.pal??t.pal},n(),this.style=t,this}owner(e,n){const t=this.ownerNow,s=t?`${this.owners[t]}/${e}`:e;let r=this.ownerIds.get(s);r===void 0&&(r=this.owners.length,this.owners.push(s),this.ownerIds.set(s,r)),this.setOwner(r);try{return n()}finally{this.setOwner(t)}}setOwner(e){if(e===this.ownerNow)return;const n=this.I.length/3,t=this.ownerRuns.length;this.ownerRuns[t-2]===n?this.ownerRuns[t-1]=e:this.ownerRuns.push(n,e),this.ownerNow=e}place(e,n,t={}){const s=this.owners[this.ownerNow];return this.placements.push({proto:e,p:this.xf(n),yaw:this.yaw+(t.yaw??0),scale:t.scale,tint:t.tint,...s?{owner:s}:{}}),this}xf(e){const{c:n,s:t,t:s}=this;return[s[0]+n*e[0]+t*e[2],s[1]+e[1],s[2]-t*e[0]+n*e[2]]}xd(e){const{c:n,s:t}=this;return[n*e[0]+t*e[2],e[1],-t*e[0]+n*e[2]]}vert(e,n,t,s){this.P.push(e[0],e[1],e[2]),this.N.push(n[0],n[1],n[2]),this.U.push(t[0],t[1]),this.M.push(s);const r=this.style;return this.T.push(Math.round(Math.min(255,r.tint[0]*128)),Math.round(Math.min(255,r.tint[1]*128)),Math.round(Math.min(255,r.tint[2]*128))),this.A.push(Math.round(Math.max(0,Math.min(1,r.ao))*255)),this.G.push(Il(s)?r.pal:Math.round(Math.max(0,Math.min(1,r.glow))*255)),this.P.length/3-1}polyW(e,n,t){if(e.length<3)return this;let s=[0,0,0];for(let c=0;c<e.length;c++){const f=e[c],d=e[(c+1)%e.length];s=[s[0]+(f[1]-d[1])*(f[2]+d[2]),s[1]+(f[2]-d[2])*(f[0]+d[0]),s[2]+(f[0]-d[0])*(f[1]+d[1])]}s=nt(s);const r=t??[0,0,0];let o,i;Math.abs(s[1])>.7?(o=[1,0,0],i=[0,0,1]):(o=nt([s[2],0,-s[0]]),i=nt(yn(s,o)),i[1]<0&&(i=[-i[0],-i[1],-i[2]]));const l=this.P.length/3;for(const c of e){const f=ka(c,r);this.vert(c,s,[jt(f,o),jt(f,i)],n)}for(const c of e.length===3?[0,1,2]:Q3(e,s))this.I.push(l+c);return this}poly(e,n){return this.polyW(e.map(t=>this.xf(t)),n)}patch(e,n,t,s,r){if(e.length<3)return this;const o=e.map(d=>this.xf(d)),i=nt(this.xd(s));let l,c;if(r){const d=this.xd(r),u=jt(d,i);l=nt([d[0]-i[0]*u,d[1]-i[1]*u,d[2]-i[2]*u]),c=yn(i,l)}else Math.abs(i[1])>.7?(l=[1,0,0],c=[0,0,1]):(l=nt([i[2],0,-i[0]]),c=nt(yn(i,l)),c[1]<0&&(c=[-c[0],-c[1],-c[2]]));const f=this.P.length/3;for(const d of o)this.vert(d,i,[jt(d,l),jt(d,c)],t);for(let d=0;d<n.length;d+=3){const u=n[d],h=n[d+1],p=n[d+2],m=jt(yn(ka(o[h],o[u]),ka(o[p],o[u])),i)>=0;this.I.push(f+u,f+(m?h:p),f+(m?p:h))}return this}quad(e,n,t,s,r){return this.poly([e,n,t,s],r)}box(e,n,t,s,r,o,i,l={}){const c=new Set(l.skip??[]);return c.has("top")||this.quad([e,r,o],[s,r,o],[s,r,t],[e,r,t],l.top??i),c.has("bottom")||this.quad([e,n,t],[s,n,t],[s,n,o],[e,n,o],i),c.has("s")||this.quad([e,n,o],[s,n,o],[s,r,o],[e,r,o],i),c.has("n")||this.quad([s,n,t],[e,n,t],[e,r,t],[s,r,t],i),c.has("e")||this.quad([s,n,o],[s,n,t],[s,r,t],[s,r,o],i),c.has("w")||this.quad([e,n,t],[e,n,o],[e,r,o],[e,r,t],i),this}block(e,n,t,s,r,o,i,l={}){return this.box(e-s,n,t-o,e+s,n+r,t+o,i,l)}prism(e,n,t,s,r={}){const o=Rl(e)<0?[...e].reverse():e;for(let c=0;c<o.length;c++){const f=o[c],d=o[(c+1)%o.length];this.quad([d[0],n,d[1]],[f[0],n,f[1]],[f[0],t,f[1]],[d[0],t,d[1]],s)}const i=Wa(o),l=r.top===void 0?s:r.top;return l!==null&&this.capW(o.map(([c,f])=>this.xf([c,t,f])),i,l,!1),r.bottom!=null&&this.capW(o.map(([c,f])=>this.xf([c,n,f])),i,r.bottom,!0),this}capW(e,n,t,s){const r=s?[0,-1,0]:[0,1,0],o=this.P.length/3;for(const i of e)this.vert(i,r,[i[0],i[2]],t);for(let i=0;i<n.length;i+=3)s?this.I.push(o+n[i],o+n[i+2],o+n[i+1]):this.I.push(o+n[i],o+n[i+1],o+n[i+2])}slab(e,n,t,s=!1){return this.capW(e.map(([r,o])=>this.xf([r,n,o])),Wa(e),t,s),this}cylinder(e,n,t,s,r,o,i,l={}){const c=l.r1??t,f=o>=12,d=2*Math.PI*Math.max(t,c);for(let h=0;h<o;h++){const p=h/o*Math.PI*2,m=(h+1)/o*Math.PI*2,g=[e+Math.cos(p)*t,s,n+Math.sin(p)*t],v=[e+Math.cos(m)*t,s,n+Math.sin(m)*t],y=[e+Math.cos(p)*c,r,n+Math.sin(p)*c],w=[e+Math.cos(m)*c,r,n+Math.sin(m)*c];if(!f){this.quad(v,g,y,w,i);continue}const b=(t-c)/Math.max(r-s,qn),x=nt(this.xd([Math.cos(p),b,Math.sin(p)])),M=nt(this.xd([Math.cos(m),b,Math.sin(m)])),z=h/o*d,A=(h+1)/o*d,_=this.P.length/3;this.vert(this.xf(v),M,[A,s],i),this.vert(this.xf(g),x,[z,s],i),this.vert(this.xf(y),x,[z,r],i),this.vert(this.xf(w),M,[A,r],i),this.I.push(_,_+1,_+2,_,_+2,_+3)}const u=(h,p)=>Array.from({length:o},(m,g)=>[e+Math.cos(g/o*Math.PI*2)*p,n+Math.sin(g/o*Math.PI*2)*p]);return l.top!==null&&c>.001&&this.slab(u(r,c),r,l.top??i),l.bottom&&this.slab(u(s,t),s,i,!0),this}dome(e,n,t,s,r,o={}){const i=o.rise??s,l=o.bulge??1,c=o.tip??0,f=o.rings??12,d=o.sides??24,u=[];for(let h=0;h<=f;h++){const p=h/f,m=p*Math.PI*.5;let g=Math.cos(m)*s*(1+(l-1)*Math.sin(m*2)*.9);const v=Math.sin(m)*i;g*=1-c*Math.pow(p,3)*.6,u.push([g,v+c*Math.pow(p,6)*i*.35])}return this.lathe(e,n,t,u,d,r)}lathe(e,n,t,s,r,o){const i=this.P.length/3;let l=0;const c=[0];for(let f=1;f<s.length;f++)l+=Math.hypot(s[f][0]-s[f-1][0],s[f][1]-s[f-1][1]),c.push(l);for(let f=0;f<s.length;f++){const[d,u]=s[f],h=s[Math.max(0,f-1)],p=s[Math.min(s.length-1,f+1)],m=p[0]-h[0],g=p[1]-h[1];for(let v=0;v<=r;v++){const y=v/r*Math.PI*2,w=Math.cos(y),b=Math.sin(y),x=nt(this.xd([g*w,-m,g*b]));this.vert(this.xf([e+w*d,n+u,t+b*d]),x,[v/r*2*Math.PI*Math.max(s[0][0],.5),c[f]],o)}}for(let f=0;f<s.length-1;f++)for(let d=0;d<r;d++){const u=i+f*(r+1)+d,h=u+r+1;this.I.push(u,h,u+1,u+1,h,h+1)}return this}stairs(e,n,t,s,r,o,i,l,c,f={}){const d=s-e,u=o-t,h=Math.hypot(d,u)||1,p=d/h,m=u/h,g=-m*i/2,v=p*i/2,y=f.foot??n;for(let w=0;w<l;w++){const b=w/l,x=(w+1)/l,M=n+(r-n)*b,z=n+(r-n)*x,A=e+d*b,_=t+u*b,k=e+d*x,S=t+u*x;this.quad([A-g,M,_-v],[A+g,M,_+v],[A+g,z,_+v],[A-g,z,_-v],f.riser??c),this.quad([A+g,z,_+v],[k+g,z,S+v],[k-g,z,S-v],[A-g,z,_-v],c);const L=f.side??c;this.quad([A-g,z,_-v],[k-g,z,S-v],[k-g,y,S-v],[A-g,y,_-v],L),this.quad([k+g,z,S+v],[A+g,z,_+v],[A+g,y,_+v],[k+g,y,S+v],L)}return this}ramp(e,n,t,s,r,o){const i=n[0]-e[0],l=n[2]-e[2],c=Math.hypot(i,l)||1,f=-l/c*t/2,d=i/c*t/2,u=[e[0]-f,e[1],e[2]-d],h=[e[0]+f,e[1],e[2]+d],p=[n[0]-f,n[1],n[2]-d],m=[n[0]+f,n[1],n[2]+d],g=y=>[y[0],y[1]-s,y[2]];this.quad(h,m,p,u,r);const v=o??r;return this.quad(g(u),g(p),g(m),g(h),v),this.quad(u,p,g(p),g(u),v),this.quad(m,h,g(h),g(m),v),this.quad(h,u,g(u),g(h),v),this.quad(p,m,g(m),g(p),v),this}wall(e,n,t,s,r,o={}){const i=!!o.closed,l=e.length,c=i?l:l-1;if(c<1)return this;const f=ws(e,s/2,i),d=ws(e,-s/2,i),u=(b,x)=>[b[0],x,b[1]],h=(b,x,M,z,A)=>{for(let _=0;_<c;_++){const k=(_+1)%l;this.quad(u(b[k],M),u(b[_],M),u(b[_],z),u(b[k],z),A),this.quad(u(x[_],M),u(x[k],M),u(x[k],z),u(x[_],z),A)}i||(this.quad(u(b[0],M),u(x[0],M),u(x[0],z),u(b[0],z),A),this.quad(u(x[l-1],M),u(b[l-1],M),u(b[l-1],z),u(x[l-1],z),A))},p=(b,x,M,z)=>{for(let A=0;A<c;A++){const _=(A+1)%l;this.quad(u(x[A],M),u(x[_],M),u(b[_],M),u(b[A],M),z)}};if(h(f,d,n,t,r),!o.cap)return p(f,d,t,r),this;const m=o.capH??.4,g=o.capOut??.12,v=i?e:J3(e,g),y=ws(v,s/2+g,i),w=ws(v,-s/2-g,i);if(h(y,w,t,t+m,o.cap),p(y,w,t+m,o.cap),g>1e-4){const b=(x,M,z,A)=>this.quad(u(x,t),u(M,t),u(z,t),u(A,t),o.cap);for(let x=0;x<c;x++){const M=(x+1)%l;b(y[x],y[M],f[M],f[x]),b(d[x],d[M],w[M],w[x])}i||(b(w[0],y[0],f[0],d[0]),b(y[l-1],w[l-1],d[l-1],f[l-1]))}return this}proud(e,n,t=xn){const s=Math.hypot(e[0],e[1],e[2])||1;this.push().at(e[0]/s*t,e[1]/s*t,e[2]/s*t);try{return n()}finally{this.pop()}}panel(e,n,t={}){if(e.length<3)return this;const s=t.by??xn;let r=[0,0,0];for(let i=0;i<e.length;i++){const l=e[i],c=e[(i+1)%e.length];r=[r[0]+(l[1]-c[1])*(l[2]+c[2]),r[1]+(l[2]-c[2])*(l[0]+c[0]),r[2]+(l[0]-c[0])*(l[1]+c[1])]}r=nt(r);const o=e.map(i=>[i[0]+r[0]*s,i[1]+r[1]*s,i[2]+r[2]*s]);if(this.poly(o,n),t.edge!==null)for(let i=0;i<e.length;i++){const l=(i+1)%e.length;this.quad(e[i],e[l],o[l],o[i],t.edge??n)}return this}band(e,n,t,s,r={}){const o=!!r.closed,i=e.length,l=o?i:i-1;if(l<1||t-n<1e-4)return this;const c=Math.max(r.out??xn,xn),f=ws(e,-c,o),d=(u,h)=>[u[0],h,u[1]];for(let u=0;u<l;u++){const h=(u+1)%i;this.quad(d(f[u],n),d(f[h],n),d(f[h],t),d(f[u],t),s),r.top!==null&&this.quad(d(f[u],t),d(f[h],t),d(e[h],t),d(e[u],t),r.top??s),r.under!==!1&&this.quad(d(e[u],n),d(e[h],n),d(f[h],n),d(f[u],n),s)}return o||(this.quad(d(e[0],n),d(f[0],n),d(f[0],t),d(e[0],t),s),this.quad(d(f[i-1],n),d(e[i-1],n),d(e[i-1],t),d(f[i-1],t),s)),this}cappedBox(e,n,t,s,r,o,i,l,c={}){const f=r-l.h,d=l.out??0;if(this.box(e,n,t,s,f,o,i,{skip:["top",...c.bottom?[]:["bottom"],...c.skip??[]]}),this.box(e-d,f,t-d,s+d,r,o+d,l.mat,{skip:["bottom"],top:l.top}),d>1e-4){const u=e-d,h=s+d,p=t-d,m=o+d;this.quad([u,f,p],[h,f,p],[s,f,t],[e,f,t],l.mat),this.quad([e,f,o],[s,f,o],[h,f,m],[u,f,m],l.mat),this.quad([u,f,m],[u,f,p],[e,f,t],[e,f,o],l.mat),this.quad([s,f,o],[s,f,t],[h,f,p],[h,f,m],l.mat)}return this}merge(e){if(e.owner&&e.owners){const n=this.I.length/3,t=this.ownerNow;for(let s=0;s<e.owner.length;s++){if(s>0&&e.owner[s]===e.owner[s-1])continue;const r=e.owners[e.owner[s]],o=r?t?`${this.owners[t]}/${r}`:r:this.owners[t];let i=this.ownerIds.get(o);i===void 0&&(i=this.owners.length,this.owners.push(o),this.ownerIds.set(o,i));const l=this.ownerRuns.length,c=n+s;this.ownerRuns[l-2]===c?this.ownerRuns[l-1]=i:this.ownerRuns[l-1]!==i&&this.ownerRuns.push(c,i),this.ownerNow=i}return this.appendMesh(e),this.setOwner(t),this}return this.appendMesh(e)}appendMesh(e){const n=this.P.length/3;for(let t=0;t<e.pos.length;t++)this.P.push(e.pos[t]);for(let t=0;t<e.nrm.length;t++)this.N.push(e.nrm[t]);for(let t=0;t<e.uv.length;t++)this.U.push(e.uv[t]);for(let t=0;t<e.mat.length;t++)this.M.push(e.mat[t]);for(let t=0;t<e.tint.length;t++)this.T.push(e.tint[t]);for(let t=0;t<e.ao.length;t++)this.A.push(e.ao[t]);for(let t=0;t<e.glow.length;t++)this.G.push(e.glow[t]);for(let t=0;t<e.idx.length;t++)this.I.push(e.idx[t]+n);return this}finish(){const e=new Float32Array(this.P),n=[1/0,1/0,1/0],t=[-1/0,-1/0,-1/0];for(let i=0;i<e.length;i+=3)for(let l=0;l<3;l++)n[l]=Math.min(n[l],e[i+l]),t[l]=Math.max(t[l],e[i+l]);const s=this.I.length/3,r=new Uint16Array(s),o=this.ownerRuns;for(let i=0;i<o.length;i+=2)r.fill(o[i+1],o[i],i+2<o.length?o[i+2]:s);return{pos:e,nrm:new Float32Array(this.N),uv:new Float32Array(this.U),mat:new Uint8Array(this.M),tint:new Uint8Array(this.T),ao:new Uint8Array(this.A),glow:new Uint8Array(this.G),idx:new Uint32Array(this.I),bounds:[n,t],owner:r,owners:[...this.owners]}}}const za={reach:30,tau:.6,lo:.3,hi:1.2,minEdge:.6,rounds:8,small:1.5,thin:.5,near:.3,narrow:.5},Bn=8;class t4{n;p;r2;rgb;cd;fire;grid;constructor(e,n=za){const t=this.n=e.length;this.p=new Float32Array(t*3),this.r2=new Float32Array(t),this.rgb=new Float32Array(t*3),this.cd=new Float32Array(t),this.fire=new Int32Array(t);let s=0;e.forEach((r,o)=>{this.p.set(r.p,o*3);const i=r.radius??n.reach;this.r2[o]=i*i,this.rgb.set(r.color,o*3),this.cd[o]=r.candela,this.fire[o]=r.when==="fire"?s++:-1}),this.grid=Tt.boxes(Bn,t,(r,o)=>{const i=Math.sqrt(this.r2[r]);o[0]=this.p[r*3]-i,o[1]=this.p[r*3+2]-i,o[2]=this.p[r*3]+i,o[3]=this.p[r*3+2]+i})}}class n4{box;frame;corner;grid;n;constructor(e){const n=[],t=[],s=[],r=[];for(const o of e){const i=Math.cos(o.yaw),l=Math.sin(o.yaw),[c,f,d]=o.origin;for(const u of o.collision.solids){n.push(u[0],u[4],u[1],u[2],u[5],u[3]),t.push(c,f,d,i,l);let h=1/0,p=1/0,m=-1/0,g=-1/0;for(const[v,y]of[[u[0],u[1]],[u[2],u[1]],[u[2],u[3]],[u[0],u[3]]]){const w=c+i*v+l*y,b=d-l*v+i*y;h=Math.min(h,w),m=Math.max(m,w),p=Math.min(p,b),g=Math.max(g,b),r.push(w,b)}s.push(h,p,m,g)}}this.box=new Float32Array(n),this.frame=new Float32Array(t),this.corner=new Float32Array(r),this.n=s.length/4,this.grid=Tt.boxes(Bn,this.n,(o,i)=>{i[0]=s[o*4],i[1]=s[o*4+1],i[2]=s[o*4+2],i[3]=s[o*4+3]})}near(e,n,t=0){const s=[],r=new Set,o=this.grid;for(let i=Math.floor((e[0]-n)/Bn);i<=Math.floor((e[0]+n)/Bn);i++)for(let l=Math.floor((e[2]-n)/Bn);l<=Math.floor((e[2]+n)/Bn);l++)for(let c=o.at(i,l),f=o.end;c<f;c++){const d=o.items[c];r.has(d)||(r.add(d),!this.cut(d,e[0],e[1],e[2],e[0],e[1],e[2],!0)&&(t>0&&this.span(d,e[0],e[2])<t||s.push(d)))}return new Int32Array(s)}span(e,n,t){const s=this.corner,r=e*8,o=Math.atan2((s[r+1]+s[r+5])/2-t,(s[r]+s[r+4])/2-n);let i=0,l=0,c=!0;for(let f=0;f<4;f++){const d=s[r+f*2],u=s[r+f*2+1],h=s[r+(f+1)%4*2],p=s[r+(f+1)%4*2+1];(h-d)*(t-u)-(p-u)*(n-d)<0&&(c=!1);let m=Math.atan2(u-t,d-n)-o;m-=Math.round(m/(2*Math.PI))*2*Math.PI,i=Math.min(i,m),l=Math.max(l,m)}return c?2*Math.PI:l-i}cut(e,n,t,s,r,o,i,l=!1){const c=this.frame,f=this.box,d=e*5,u=e*6,h=c[d+3],p=c[d+4],m=n-c[d],g=t-c[d+1],v=s-c[d+2],y=h*m-p*v,w=g,b=p*m+h*v;if(l)return y>f[u]&&y<f[u+3]&&w>f[u+1]&&w<f[u+4]&&b>f[u+2]&&b<f[u+5];const x=r-c[d],M=o-c[d+1],z=i-c[d+2],A=h*x-p*z-y,_=M-w,k=p*x+h*z-b;let S=0,L=1;const T=[y,w,b],P=[A,_,k];for(let R=0;R<3;R++){const O=f[u+R],U=f[u+3+R];if(Math.abs(P[R])<1e-9){if(T[R]<=O||T[R]>=U)return!1;continue}let V=(O-T[R])/P[R],F=(U-T[R])/P[R];if(V>F){const j=V;V=F,F=j}if(S=Math.max(S,V),L=Math.min(L,F),S>=L)return!1}return S>1e-4&&S<.999}}const s4=["near","mid","far"],Ye=(a,e,n,t)=>a==="near"?e:a==="mid"?n:t,a4=[1,.58,.26],r4=[[1.15,.62,.22],[.28,.78,.72],[1.2,1.05,.78],[1.05,.3,.2],[.9,.42,.7],[1.15,.86,.3],[.45,.55,1]],o4=[[1.3,.75,.4],[1.25,.95,.55],[1.2,.55,.45],[.9,.95,1.2]];class i4{s;constructor(e=1){this.s=Math.imul((e|0)^2654435769,2246822507)>>>0||1}next(){let e=this.s=this.s+1831565813>>>0;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}range(e,n){return e+(n-e)*this.next()}int(e,n){return e+Math.floor(this.next()*(n-e+1))}chance(e){return this.next()<e}pick(e){return e[Math.floor(this.next()*e.length)%e.length]}vary(e,n=.05){const t=1+this.range(-n,n),s=this.range(-n,n)*.6;return[e[0]*t*(1+s),e[1]*t,e[2]*t*(1-s)]}}function fs(a){return{d:a.detail??"near",rng:new i4(a.seed??1)}}const l4=a=>{const e=Math.hypot(a[0],a[1],a[2]);return e>1e-12?[a[0]/e,a[1]/e,a[2]/e]:[0,0,0]},ti=(a,e)=>[a[0]-e[0],a[1]-e[1],a[2]-e[2]],c4=(a,e)=>[a[1]*e[2]-a[2]*e[1],a[2]*e[0]-a[0]*e[2],a[0]*e[1]-a[1]*e[0]],da=(a,e)=>Math.hypot(a[0]-e[0],a[1]-e[1],a[2]-e[2]);function Fl(a,e,n,t={}){const s=e.length,r=e[0]?.length??0;if(s<2||r<2)return;const o=s*r,i=new Float32Array(o*3),l=new Float32Array(o*3),c=new Float32Array(o*2),f=[0];for(let m=1;m<r;m++)f.push(f[m-1]+da(e[0][m],e[0][m-1]));const d=[0];for(let m=1;m<s;m++)d.push(d[m-1]+da(e[m][0],e[m-1][0]));const u=t.fallback??[0,1,0];let h=u;for(let m=0;m<s;m++)for(let g=0;g<r;g++){let v=g-1,y=g+1;t.closeU?(v<0&&(v=r-2),y>r-1&&(y=1)):(v=Math.max(0,v),y=Math.min(r-1,y));const w=ti(e[m][y],e[m][v]),b=ti(e[Math.min(s-1,m+1)][g],e[Math.max(0,m-1)][g]);let x=l4(c4(b,w));x[0]===0&&x[1]===0&&x[2]===0&&(x=m>0?[l[((m-1)*r+g)*3],l[((m-1)*r+g)*3+1],l[((m-1)*r+g)*3+2]]:h,m===s-1&&Math.hypot(e[m][v][0]-e[m][y][0],e[m][v][2]-e[m][y][2])<1e-6&&(x=u)),h=x;const M=m*r+g,z=a.xf(e[m][g]),A=a.xd(x);i.set(z,M*3),l.set(A,M*3),c[M*2]=f[g],c[M*2+1]=d[m]}const p=[];for(let m=0;m<s-1;m++)for(let g=0;g<r-1;g++){const v=m*r+g,y=v+r;da(e[m+1][g],e[m+1][g+1])<1e-7?p.push(v,y,v+1):da(e[m][g],e[m][g+1])<1e-7?p.push(v,y,y+1):p.push(v,y,v+1,v+1,y,y+1)}a.merge(f4(a,i,l,c,n,p))}function Xn(a,e,n,t,s,r,o,i={}){const l=i.phase??0,c=s.map(([f,d])=>Array.from({length:r+1},(u,h)=>{const p=h%r/r*Math.PI*2+l,m=i.lobe?i.lobe(p):1;return[e+Math.cos(p)*f*m,n+d,t+Math.sin(p)*f*m]}));Fl(a,c,o,{closeU:!0,fallback:i.fallback})}function f4(a,e,n,t,s,r){const o=e.length/3,i=a.style,l=new Uint8Array(o*3),c=new Uint8Array(o),f=new Uint8Array(o),d=new Uint8Array(o).fill(s),u=i.tint.map(h=>Math.round(Math.min(255,h*128)));for(let h=0;h<o;h++)l.set(u,h*3);return c.fill(Math.round(Math.max(0,Math.min(1,i.ao))*255)),f.fill(Il(s)?i.pal:Math.round(Math.max(0,Math.min(1,i.glow))*255)),{pos:e,nrm:n,uv:t,mat:d,tint:l,ao:c,glow:f,idx:new Uint32Array(r),bounds:[[0,0,0],[0,0,0]]}}function je(a,e,n,t,s,r,o,i,l=!1,c=0){const f=(d,u)=>[e+Math.cos(d)*u,r,n+Math.sin(d)*u];for(let d=0;d<o;d++){const u=d/o*Math.PI*2+c,h=(d+1)/o*Math.PI*2+c;if(t<1e-5){l?a.poly([f(u,s),f(h,s),f(u,0)],i):a.poly([f(h,s),f(u,s),f(u,0)],i);continue}l?a.quad(f(u,t),f(u,s),f(h,s),f(h,t),i):a.quad(f(h,t),f(h,s),f(u,s),f(u,t),i)}}function Ct(a,e,n,t,s,r,o,i,l,c=0){const f=(d,u,h)=>{const p=d/i*Math.PI*2+c;return[e+Math.cos(p)*u,h,n+Math.sin(p)*u]};for(let d=0;d<i;d++)a.quad(f(d+1,t,r),f(d,t,r),f(d,s,o),f(d+1,s,o),l)}function Hs(a,e,n,t,s,r,o,i=t){const l=[];for(const d of e){const u=l[l.length-1];(!u||Math.hypot(u[0]-d[0],u[1]-d[1])>1e-6)&&l.push(d)}for(;l.length>2&&Math.hypot(l[0][0]-l[l.length-1][0],l[0][1]-l[l.length-1][1])<1e-6;)l.pop();if(l.length<3)return;const c=l.map(([d,u])=>[n[0]+t[0]*d+s[0]*u,n[1]+t[1]*d+s[1]*u,n[2]+t[2]*d+s[2]*u]),f=Wa(l);f.length/3<l.length-2&&!ni&&(ni=!0,console.warn(`parts: an outline of ${l.length} points was left part open (it touches or crosses itself)`)),a.patch(c,f,o,r,i)}let ni=!1;function d4(a,e,n,t,s,r,o,i,l,c,f=o){t-e<1e-5||s-n<1e-5||Hs(a,[[e,n],[t,n],[t,s],[e,s]],r,o,i,l,c,f)}function Xt(a,e,n,t,s,r,o,i=[],l=0,c={}){a.box(e,n,l,t,s,r,o,{top:c.top,skip:["n",...i]})}function u4(a,e,n,t={}){return{p:a.xf(e),color:t.color??a4,candela:n,when:t.when??"night",radius:t.radius??9}}const Uo=[.3,.27,.26],si=1.11;function h4(a,e={}){return a.owner("lantern",()=>{const{d:n,rng:t}=fs(e),s=e.kind??"cage",r=e.lit??1,o=e.s??(s==="paper"?.42:.36),i=e.tint??(s==="paper"?t.pick(r4.slice(0,4)):t.pick(o4)),l=e.candela??(s==="post"?70:s==="paper"?35:55);let c=[0,0,0];if(s==="paper")p4(a,o,i,r,n);else if(s==="cage")ua(a,o,i,r,n,!1);else if(s==="hanging"){const d=e.drop??.5;ai(a,0,0,0,d,n),c=[0,-d-si*o-o/2,0],a.group(()=>{a.at(c[0],c[1],c[2]),ua(a,o,i,r,n,!1)})}else if(s==="wall")m4(a,.52,n),c=[0,-.07-si*o-o/2,.52-.08],ai(a,0,-.02,.52-.08,.05,n),a.group(()=>{a.at(c[0],c[1],c[2]),ua(a,o,i,r,n,!1)});else{const d=e.post??2.2;g4(a,d,n),c=[0,d+o*.08+o/2,0],a.group(()=>{a.at(0,c[1],0),ua(a,o,i,r,n,!0)})}return{lights:l>0&&r>0?[u4(a,[c[0],c[1]-o*.2,c[2]],l*r,{radius:s==="post"?10:9})]:[],top:s==="post"?c[1]+o*1.4:0}})}function ua(a,e,n,t,s,r){const o=Ye(s,6,6,4),i=e*.36,l=o===4?Math.PI/4:0,c=-e/2,f=e/2,d=e*.08;if(a.with({tint:n,glow:t},()=>Ct(a,0,0,i,i,c,f,o,W.WINDOW,l)),s==="far"){Ct(a,0,0,i*1.15,.001,f,f+e*.5,4,W.GOLD,l),je(a,0,0,0,i*1.15,f,4,W.GOLD,!0,l),je(a,0,0,0,i,c,4,W.GOLD,!0,l);return}const u=Ye(s,12,8,4);if(Ct(a,0,0,i*1.12,i*1.12,f,f+d,o,W.GOLD,l),je(a,0,0,i,i*1.12,f,o,W.GOLD,!0,l),Ct(a,0,0,i*1.12,i*1.12,c-d,c,o,W.GOLD,l),je(a,0,0,i,i*1.12,c,o,W.GOLD,!1,l),s==="near")for(let y=0;y<o;y++){const w=y/o*Math.PI*2+l;Ct(a,Math.cos(w)*i,Math.sin(w)*i,.016,.016,c,f,4,W.GOLD,w+Math.PI/4)}const h=f+d,p=i*1.08;je(a,0,0,p,i*1.12,h,o,W.GOLD,!1,l);const m=s==="near"?y=>1-.07*Math.pow(Math.abs(Math.sin(y*6)),.6):void 0;Xn(a,0,h,0,[[p,0],[p*.97,e*.12],[p*.82,e*.27],[p*.55,e*.42],[p*.25,e*.56],[p*.08,e*.66],[.012,e*.72]],u,W.GOLD,{lobe:m});const g=h+e*.72;if(Xn(a,0,g,0,[[.012,0],[e*.05,e*.02],[e*.065,e*.07],[e*.05,e*.12],[.012,e*.14],[.001,e*.15]],Ye(s,8,6,4),W.GOLD),s==="near"){const y=g+e*.15+e*.08,w=e*.08,b=.012,x=8;for(let M=0;M<x;M++){const z=M/x*Math.PI*2,A=(M+1)/x*Math.PI*2,_=(S,L)=>[Math.cos(S)*L,y+Math.sin(S)*L,0],k=(S,L)=>[S[0],S[1],L];a.quad(k(_(z,w),b),k(_(z,w+b*1.6),b),k(_(A,w+b*1.6),b),k(_(A,w),b),W.GOLD),a.quad(k(_(A,w),-b),k(_(A,w+b*1.6),-b),k(_(z,w+b*1.6),-b),k(_(z,w),-b),W.GOLD)}}if(r){je(a,0,0,0,i*1.12,c-d,o,W.GOLD,!0,l);return}const v=c-d;je(a,0,0,p,i*1.12,v,o,W.GOLD,!0,l),Xn(a,0,v,0,[[.001,-e*.42],[.014,-e*.4],[e*.035,-e*.34],[.012,-e*.28],[p*.28,-e*.2],[p*.7,-e*.1],[p*.95,-e*.03],[p,0]],u,W.GOLD,{fallback:[0,-1,0]})}function p4(a,e,n,t,s){const r=e*.42,o=-e/2,i=e/2,l=Ye(s,14,8,4);if(a.with({tint:n,glow:t},()=>{s==="near"?Xn(a,0,0,0,[[r*.78,o],[r*.93,o+e*.14],[r,0],[r*.93,i-e*.14],[r*.78,i]],l,W.CLOTH):Ct(a,0,0,r*.85,r*.85,o,i,l,W.CLOTH,l===4?Math.PI/4:0)}),s==="far"){Ct(a,0,0,r*.95,.001,i,i+e*.15,4,W.WOOD,Math.PI/4),je(a,0,0,0,r*.85,o,4,W.WOOD,!0,Math.PI/4);return}const c=r*.86,f=e*.07;for(const[d,u,h]of[[i-f*.4,i+f,!0],[o-f,o+f*.4,!1]])a.cylinder(0,0,c,d,u,l,W.WOOD,{top:null}),je(a,0,0,0,c,h?u:d,l,W.WOOD,!h);a.cylinder(0,0,e*.04,i+f,i+f+e*.08,6,W.WOOD),s==="near"&&a.with({tint:[1.15,.3,.2]},()=>{a.cylinder(0,0,.012,o-f-e*.08,o-f,5,W.CLOTH,{top:null}),a.cylinder(0,0,.035,o-f-e*.32,o-f-e*.08,6,W.CLOTH,{top:null,r1:.014,bottom:!0})})}function ai(a,e,n,t,s,r){a.with({tint:Uo},()=>{if(r!=="near"){a.box(e-.008,n-s,t-.008,e+.008,n,t+.008,W.WOOD,{skip:["top","bottom"]});return}const o=.06,i=Math.max(1,Math.round(s/o));for(let l=0;l<i;l++){const c=n-l*s/i,f=n-(l+1)*s/i,d=l&1;for(const u of[-1,1]){const h=d?0:u*.012,p=d?u*.012:0;a.box(e+h-.004,f,t+p-.004,e+h+.004,c,t+p+.004,W.WOOD,{skip:["top","bottom"]})}}})}function m4(a,e,n){a.with({tint:Uo},()=>{if(Xt(a,-.05,-.32,.05,.06,.025,W.WOOD),a.box(-.016,-.02,.025,.016,.02,e,W.WOOD,{skip:["n"]}),n==="far")return;const t=n==="near"?8:3,s=.27,r=-.3,o=.27;if(ri(a,Array.from({length:t+1},(i,l)=>{const c=Math.PI-l/t*(Math.PI*.5);return[0,r+Math.sin(c)*o,s+Math.cos(c)*o+.025]}),.014),n==="near"){const i=e-.02;ri(a,Array.from({length:7},(l,c)=>{const f=-Math.PI/2+c/6*Math.PI*1.3,d=.045*(1-c/9);return[0,-.045+Math.sin(f)*d+.03,i-.06+Math.cos(f)*d]}),.01)}})}function ri(a,e,n){const t=e.length,s=e.map((i,l)=>{const c=h=>{const p=e[Math.max(0,h)],m=e[Math.min(t-1,h+1)],g=Math.hypot(m[1]-p[1],m[2]-p[2])||1;return[-(m[2]-p[2])/g,(m[1]-p[1])/g]},f=c(l===0?0:l-1),d=c(l===t-1?t-2:l),u=1+f[0]*d[0]+f[1]*d[1];return[(f[0]+d[0])/Math.max(u,.2)*n,(f[1]+d[1])/Math.max(u,.2)*n]}),r=(i,l,c)=>[e[i][0]+l*n,e[i][1]+c*s[i][0],e[i][2]+c*s[i][1]],o=[[1,1],[-1,1],[-1,-1],[1,-1]];for(let i=0;i<4;i++){const[l,c]=o[i],[f,d]=o[(i+1)%4];for(let u=0;u+1<t;u++)a.poly([r(u,l,c),r(u+1,l,c),r(u+1,f,d),r(u,f,d)],W.WOOD)}a.poly(o.map(([i,l])=>r(t-1,i,l)).reverse(),W.WOOD),a.poly(o.map(([i,l])=>r(0,i,l)),W.WOOD)}function g4(a,e,n){a.box(-.17,0,-.17,.17,.32,.17,W.ASHLAR,{skip:["bottom","top"]}),n==="near"?(Ct(a,0,0,.17*Math.SQRT2,.08,.32,.32+.1,4,W.ASHLAR,Math.PI/4),je(a,0,0,.04,.08,.32+.1,4,W.ASHLAR,!1,Math.PI/4)):je(a,0,0,0,.17*Math.SQRT2,.32,4,W.ASHLAR,!1,Math.PI/4);const r=n==="near"?.32+.1:.32,o=Ye(n,8,6,4);a.with({tint:Uo},()=>{a.cylinder(0,0,.055,r,e-.06,o,W.WOOD,{top:null,r1:.04}),n!=="far"&&(a.cylinder(0,0,.075,r+.25,r+.31,o,W.WOOD),je(a,0,0,.05,.075,r+.25,o,W.WOOD,!0))}),a.cylinder(0,0,.1,e-.06,e,Ye(n,8,6,4),W.GOLD,{top:null}),je(a,0,0,.04,.1,e-.06,Ye(n,8,6,4),W.GOLD,!0)}function v4(a,e){if(e<=a.length)return a;const n=[],t=a.length-1;for(let s=0;s<e;s++){const r=s/(e-1)*t,o=Math.min(t-1,Math.floor(r)),i=r-o,l=a[Math.max(0,o-1)],c=a[o],f=a[o+1],d=a[Math.min(t,o+2)],u=(h,p,m,g)=>.5*(2*p+(-h+m)*i+(2*h-5*p+4*m-g)*i*i+(-h+3*p-3*m+g)*i*i*i);n.push([Math.max(0,u(l[0],c[0],f[0],d[0])),u(l[1],c[1],f[1],d[1])])}return n}function x4(a,e={}){return a.owner("finial",()=>{const{d:n}=fs(e),t=e.kind??"ball",s=e.h??1,r=e.mat??W.GOLD,o=Ye(n,10,8,4),i=Ye(n,3,2,1);let l;return t==="spire"?l=[[.09,0],[.11,.03],[.07,.08],[.05,.12],[.11,.2],[.13,.27],[.1,.34],[.04,.4],[.03,.46],[.05,.48],[.03,.5],[.018,.75],[.03,.77],[.016,.79],[.004,1]]:t==="lotus"?l=[[.1,0],[.12,.04],[.06,.1],[.05,.16],[.12,.28],[.15,.4],[.12,.55],[.06,.7],[.02,.8],[.004,1]]:l=[[.1,0],[.12,.04],[.06,.09],[.045,.14],[.13,.25],[.15,.36],[.12,.46],[.04,.52],[.035,.57],[.08,.66],[.09,.72],[.06,.8],[.02,.86],[.004,1]],l=l.map(([f,d])=>[f*s,d*s]),n==="far"?l=[l[0],...l.filter((f,d)=>d%3===2),l[l.length-1]]:i>2&&(l=v4(l,Math.round(l.length*1.5))),Xn(a,0,0,0,l,o,r,{lobe:t==="lotus"&&n==="near"?f=>1+.08*Math.cos(f*8):void 0}),je(a,0,0,0,l[0][0],0,o,r,!0),{lights:[],top:s}})}function y4(a,e,n,t,s,r=()=>!1){let o=0;for(let l=0,c=e.length-1;l<e.length;c=l++)o+=e[c][0]*e[l][1]-e[l][0]*e[c][1];const i=o<0?[...e].reverse():e;Hs(a,i,[0,0,t],[1,0,0],[0,1,0],[0,0,1],s),Hs(a,i,[0,0,n],[1,0,0],[0,1,0],[0,0,-1],s,[-1,0,0]);for(let l=0;l<i.length;l++){const c=i[l],f=i[(l+1)%i.length];if(r(c,f))continue;const d=f[0]-c[0],u=f[1]-c[1];Math.hypot(d,u)<1e-6||a.patch([[c[0],c[1],t],[c[0],c[1],n],[f[0],f[1],n],[f[0],f[1],t]],[0,1,2,0,2,3],s,[u,-d,0])}}function w4(a,e={}){return a.owner("merlon",()=>{const{d:n}=fs(e),t=e.kind??"stepped",s=e.w??.55,r=e.h??.75,o=e.t??.4,i=e.mat??W.PLASTER,l=s/2,c=-o/2,f=o/2,d=(h,p)=>Math.abs(h[1])<1e-6&&Math.abs(p[1])<1e-6;if(t==="square"){const h=n==="far"?0:Math.min(.08,r*.12),p=.03;return a.box(-l,0,c,l,r-h,f,i,{skip:["bottom",...h>0?["top"]:[]]}),h>0&&a.box(-l-p,r-h,c-p,l+p,r,f+p,e.cap??W.CREAM),{lights:[],top:r}}let u;if(t==="stepped"){const h=n==="far"?2:3,p=h===3?[.46,.76,1]:[.6,1],m=h===3?[1,.64,.3]:[1,.5];u=[[-l,0],[l,0]];for(let v=0;v<h;v++)u.push([l*m[v],r*p[v]]),v+1<h&&u.push([l*m[v+1],r*p[v]]);const g=u.slice(2);u=[...u,...g.reverse().map(([v,y])=>[-v,y])]}else if(t==="pointed"){const h=Ye(n,6,3,1),p=r*.5;u=[[-l,0],[l,0],[l,p]];for(let g=1;g<=h;g++){const v=g/h;u.push([l*(1-v)*(1+.35*Math.sin(v*Math.PI)),p+(r-p)*v])}const m=u.slice(2,-1);u=[...u,...m.reverse().map(([g,v])=>[-g,v])]}else{const h=Ye(n,10,6,2),p=r-l;u=[[-l,0],[l,0]];for(let m=0;m<=h;m++){const g=m/h*Math.PI;u.push([Math.cos(g)*l,p+Math.sin(g)*l])}}return y4(a,u,c,f,i,d),{lights:[],top:r}})}function b4(a,e,n,t,s=W.WOOD){const r=[n[0]-e[0],n[1]-e[1],n[2]-e[2]],o=Math.hypot(r[0],r[1],r[2])||1,i=[r[0]/o,r[1]/o,r[2]/o],l=Math.abs(i[1])<.9?[0,1,0]:[1,0,0],c=(g,v)=>[g[1]*v[2]-g[2]*v[1],g[2]*v[0]-g[0]*v[2],g[0]*v[1]-g[1]*v[0]],f=c(i,l),d=Math.hypot(...f),u=[f[0]/d*t,f[1]/d*t,f[2]/d*t],h=c(u,i),p=(g,v,y)=>[g[0]+u[0]*v+h[0]*y,g[1]+u[1]*v+h[1]*y,g[2]+u[2]*v+h[2]*y],m=[[1,1],[-1,1],[-1,-1],[1,-1]];for(let g=0;g<4;g++){const[v,y]=m[g],[w,b]=m[(g+1)%4];a.poly([p(e,v,y),p(n,v,y),p(n,w,b),p(e,w,b)],s)}}function _4(a,e={}){return a.owner("bracket",()=>{const{d:n}=fs(e),t=e.kind??"scroll",s=e.w??.26,r=e.out??.42,o=e.h??.5,i=e.mat??(t==="beam"||t==="knee"?W.WOOD:W.CREAM),l=s/2,c=e.top===!0?[]:["top"];if(t==="stepped"||n==="far"){const d=n==="far"?1:3;for(let u=0;u<d;u++)Xt(a,-l,-o+u*o/d,l,-o+(u+1)*o/d,r*(u+1)/d,i,u===d-1?c:["top"]);return{lights:[],top:0}}if(t==="scroll"){const d=Ye(n,12,5,2),u=Array.from({length:d+1},(p,m)=>{const g=m/d,v=g*g*(3-2*g);return[r*(.12+.88*v)*(1-0*g),-o+o*g]});u[0]=[0,-o];const h=p=>u.map(([m,g])=>[p,g,m]);Fl(a,[h(-l),h(l)],i);for(const p of[-l,l])Hs(a,[...u,[0,0]],[p,0,0],[0,0,1],[0,1,0],[p<0?-1:1,0,0],i);return e.top===!0&&d4(a,-l,0,l,r,[0,0,0],[1,0,0],[0,0,1],[0,1,0],i),{lights:[],top:0}}if(t==="beam"){const d=Ye(n,6,3,1),u=Math.min(o,s*1.2),h=[[0,-u]];for(let p=0;p<=d;p++){const m=p/d;h.push([r*.55+r*.45*Math.sin(m*Math.PI/2),-u+u*.55*(1-Math.cos(m*Math.PI/2))])}h.push([r,0],[0,0]);for(const p of[-l,l])Hs(a,h,[p,0,0],[0,0,1],[0,1,0],[p<0?-1:1,0,0],i);for(let p=0;p<h.length;p++){const m=h[p],g=h[(p+1)%h.length];if(m[0]===0&&g[0]===0||m[1]===0&&g[1]===0&&e.top!==!0)continue;const v=g[0]-m[0],y=g[1]-m[1];a.patch([[-l,m[1],m[0]],[l,m[1],m[0]],[l,g[1],g[0]],[-l,g[1],g[0]]],[0,1,2,0,2,3],i,[0,-v,y])}return{lights:[],top:0}}const f=Math.min(.09,s*.5);return Xt(a,-f/2,-f,f/2,0,r,i,c),Xt(a,-f/2,-o,f/2,-f,f,i,["top"]),b4(a,[0,-o+.06,f*.7],[0,-f*.8,r*.82],f*.42,i),{lights:[],top:0}})}function k4(a,e={}){return a.owner("grille",()=>{const{d:n}=fs(e),t=e.w??1,s=e.h??1.5,r=e.kind??"diamond",o=e.mat??W.WOOD,i=e.pitch??(r==="bars"?.13:.2),l=e.bar??(r==="bars"?.025:.032),c=n==="near";return a.with({tint:e.tint??[1,1,1]},()=>{const f=(h,p)=>{const m=Math.cos(h),g=Math.sin(h),v=-g,y=m,w=Math.abs(v)*t/2+Math.abs(y)*s/2;for(let b=-Math.floor(w/i)*i;b<=w+1e-6;b+=i){const x=z4(b*v,s/2+b*y,m,g,t/2,s);if(!x)continue;const[M,z,A,_]=x,k=v*l/2,S=y*l/2,L=[[M-k,z-S,p],[A-k,_-S,p],[A+k,_+S,p],[M+k,z+S,p]];if(a.patch(L,[0,1,2,0,2,3],o,[0,0,1]),!c)continue;const T=p-.016;a.patch([[M-k,z-S,T],[A-k,_-S,T],[A-k,_-S,p],[M-k,z-S,p]],[0,1,2,0,2,3],o,[-v,-y,0]),a.patch([[M+k,z+S,T],[A+k,_+S,T],[A+k,_+S,p],[M+k,z+S,p]],[0,1,2,0,2,3],o,[v,y,0])}};r==="diamond"?(f(Math.PI/4,.02),n!=="far"&&f(-Math.PI/4,.02+xn)):r==="square"?(f(0,.02),n!=="far"&&f(Math.PI/2,.02+xn)):f(Math.PI/2,.025);const d=.045,u=.02+xn*2;Xt(a,-t/2,0,-t/2+d,s,u,o),Xt(a,t/2-d,0,t/2,s,u,o),Xt(a,-t/2+d,0,t/2-d,d,u,o,["e","w"]),Xt(a,-t/2+d,s-d,t/2-d,s,u,o,["e","w"])}),{lights:[],top:s}})}function z4(a,e,n,t,s,r){let o=-1e9,i=1e9;for(const[l,c,f,d]of[[a,n,-s,s],[e,t,0,r]]){if(Math.abs(c)<1e-9){if(l<f||l>d)return null;continue}let u=(f-l)/c,h=(d-l)/c;if(u>h){const p=u;u=h,h=p}o=Math.max(o,u),i=Math.min(i,h)}return i-o<.02?null:[a+n*o,e+t*o,a+n*i,e+t*i]}function M4(a,e={}){return a.owner("baluster",()=>{const{d:n}=fs(e),t=e.h??.68,s=e.r??.065,r=e.mat??W.CREAM,o=e.kind??"turned";if(n==="far"||o==="square"){const c=s*.85;if(n==="far")return Ct(a,0,0,c*Math.SQRT2,c*Math.SQRT2*.8,0,t,4,r,Math.PI/4),{lights:[],top:t};const f=t*.18,d=t*.82,u=c*.68;return a.box(-c,0,-c,c,f,c,r,{skip:["bottom"]}),a.box(-u,f,-u,u,d,u,r,{skip:["bottom","top"]}),a.box(-c,d,-c,c,t,c,r,{skip:["top"]}),{lights:[],top:t}}const l=[[.8,0],[.82,.05],[.62,.09],[.58,.13],[.86,.26],[1,.38],[.88,.5],[.55,.62],[.4,.7],[.42,.76],[.62,.8],[.62,.84],[.45,.88],[.5,.94],[.7,.97],[.7,1]].map(([c,f])=>[c*s,f*t]);return Xn(a,0,0,0,n==="near"?l:l.filter((c,f)=>f%2===0||f===l.length-1),Ye(n,10,6,4),r),{lights:[],top:t}})}const Fn=(a,e)=>Object.fromEntries(a.map(n=>[n,e(n)])),Dn=(a,e)=>Object.fromEntries(Object.entries(e).map(([n,t])=>[`${a}-${n}`,t])),S4={...Dn("merlon",Fn(["square","stepped","pointed","rounded"],a=>(e,n)=>w4(e,{kind:a,detail:n}))),...Dn("lantern",Fn(["cage","paper","hanging","wall","post"],a=>(e,n)=>h4(e,{kind:a,detail:n}))),...Dn("finial",Fn(["ball","spire","lotus"],a=>(e,n)=>x4(e,{kind:a,detail:n}))),...Dn("bracket",Fn(["stepped","scroll","beam","knee"],a=>(e,n)=>_4(e,{kind:a,detail:n}))),...Dn("baluster",Fn(["turned","square","lattice"],a=>(e,n)=>M4(e,{kind:a,detail:n}))),...Dn("grille",Fn(["diamond","square","bars"],a=>(e,n)=>k4(e,{kind:a,detail:n})))},oi={arrayStride:12,attributes:[{shaderLocation:0,offset:0,format:"float32x3"}]},A4={arrayStride:16,attributes:[{shaderLocation:1,offset:0,format:"snorm16x2"},{shaderLocation:2,offset:4,format:"float16x2"},{shaderLocation:3,offset:8,format:"unorm8x4"},{shaderLocation:4,offset:12,format:"uint32"}]},ha=[.045,.012,.0022],ii=[.004,.006,.01,.014],L4=32,li=8;class T4{constructor(e,n="city"){this.arch=e,this.slot=n,this.kit=e.kit}kit;protos=[];P=[];A=[];I=[];nv=0;n=0;sphere=new Float32Array(0);protoOf=new Uint16Array(0);cellBox=new Float32Array(0);cellStart=new Int32Array(0);cellOrder=new Int32Array(0);own=[];runs=new Map;frameSeen=-1;list=new Uint32Array(0);sorted=new Uint32Array(0);counts=new Int32Array(0);starts=new Int32Array(0);lodOf=new Int8Array(0);draws=new Map;drawn=new Map;bufs=null;hidden=!1;proto(e,n){if(this.bufs)throw new Error("instances: prototypes are all made before place()");const t=[];let s=[],r=[1/0,1/0,1/0],o=[-1/0,-1/0,-1/0];for(const c of s4){const f=new e4,d=f.owner(e,()=>n(f,c));c==="near"&&d&&(s=d.lights);const u=f.finish();if(c==="near")for(let h=0;h<3;h++)r[h]=u.bounds[0][h],o[h]=u.bounds[1][h];t.push(this.packed(u))}const i=[(r[0]+o[0])/2,(r[1]+o[1])/2,(r[2]+o[2])/2],l=Math.hypot(o[0]-r[0],o[1]-r[1],o[2]-r[2])/2;return this.protos.push({name:e,lods:t,centre:i,radius:l,lights:s}),this.protos.length-1}packed(e){const n=Ps*4+Ps/2,t=e.pos.length/3,s=new Float32Array(e.pos);for(let p=0;p<t;p++)s[p*3]+=n,s[p*3+2]+=n;const r={night:new Float32Array(t*3),fire:new Float32Array(t),fireOf:new Int32Array(t).fill(-1),fireBody:new Uint8Array(t)},o=$3({...e,pos:s},r);if(o.draws.length!==3)throw new Error(`instances: a prototype is one piece (${o.draws.length/3} here: too big or too many vertices)`);const[i,l,c,f]=o.chunks,d=this.nv,u=this.I.length,h=o.draws[1];for(let p=0;p<o.vertices;p++)this.P.push(i+o.pos[p*4]*f-n,l+o.pos[p*4+1]*f,c+o.pos[p*4+2]*f-n),this.A.push(o.attr[p*5],o.attr[p*5+1],o.attr[p*5+2],o.pos[p*4+3]);for(let p=0;p<h;p++)this.I.push(o.idx[p]);return this.I.length&1&&this.I.push(0),this.nv+=o.vertices,{first:u,count:h,base:d,triangles:h/3}}place(e,n={}){if(this.bufs)throw new Error("instances: placed once");const t=this.n=e.length,s=this.protos;this.sphere=new Float32Array(t*4),this.protoOf=new Uint16Array(t);const r=new ArrayBuffer(Math.max(1,t)*L4),o=new Float32Array(r),i=new Uint32Array(r),l=[];e.forEach((p,m)=>{const g=s[p.proto],v=Math.cos(p.yaw??0),y=Math.sin(p.yaw??0),w=p.scale??1,b=z=>[p.p[0]+(v*z[0]+y*z[2])*w,p.p[1]+z[1]*w,p.p[2]+(-y*z[0]+v*z[2])*w],x=b(g.centre);this.sphere.set([x[0],x[1],x[2],g.radius*w],m*4),this.protoOf[m]=p.proto;for(const z of g.lights)l.push({...z,p:b(z.p)});o[m*8]=p.p[0],o[m*8+1]=p.p[1],o[m*8+2]=p.p[2],o[m*8+3]=p.yaw??0,o[m*8+4]=w;const M=p.tint??[1,1,1];i[m*8+5]=(Tr(M[0])|Tr(M[1])<<8|Tr(M[2])<<16|255<<24)>>>0}),this.own=l;const c=C4(this.sphere,[...n.lights??[],...l],n.colliders??[]);for(let p=0;p<t;p++)i[p*8+6]=c[p*2],i[p*8+7]=c[p*2+1];this.bin();const f=this.kit,d=new Float32Array(this.P),u=new Uint32Array(this.A),h=new Uint16Array(this.I);this.bufs={pos:f.storage({label:"parts.inst.pos",data:d,usage:["vertex","copy-dst"]}),attr:f.storage({label:"parts.inst.attr",data:u,usage:["vertex","copy-dst"]}),idx:f.storage({label:"parts.inst.idx",data:h,usage:["index","copy-dst"]}),insts:f.storage({label:"parts.inst.records",data:new Uint8Array(r)}),vis:f.storage({label:"parts.inst.vis",size:Math.max(16,t*4*li)})},this.list=new Uint32Array(Math.max(1,t)),this.sorted=new Uint32Array(Math.max(1,t)),this.lodOf=new Int8Array(Math.max(1,t)),this.counts=new Int32Array(s.length*3),this.starts=new Int32Array(s.length*3),this.draw()}lights(){return this.own}bin(){const e=this.sphere,n=this.n,t=new Map;for(let o=0;o<n;o++){const i=(Math.floor(e[o*4]/Ps)+32768)*65536+Math.floor(e[o*4+2]/Ps)+32768,l=t.get(i);l?l.push(o):t.set(i,[o])}this.cellBox=new Float32Array(t.size*7),this.cellStart=new Int32Array(t.size+1),this.cellOrder=new Int32Array(n);let s=0,r=0;for(const o of t.values()){const i=[1/0,1/0,1/0,-1/0,-1/0,-1/0];let l=0;this.cellStart[r]=s;for(const c of o){const f=e[c*4+3];for(let d=0;d<3;d++)i[d]=Math.min(i[d],e[c*4+d]-f),i[d+3]=Math.max(i[d+3],e[c*4+d]+f);l=Math.max(l,f),this.cellOrder[s++]=c}this.cellBox.set([...i,l],r*7),r++}this.cellStart[r]=s}draw(){const e=this.bufs,n=this.arch.look,t={buffer:e.idx,format:"uint16"};this.arch.order.into(this.slot,()=>this.arch.scene.draw(At,{label:"parts.instances",vertex:"vsInst",fragment:"fs",cull:"back",vertexBuffers:[{layout:oi,buffer:e.pos},{layout:A4,buffer:e.attr}],indices:t,bind:{partInsts:e.insts,partVis:e.vis,AU:n.AU,matTex:n.matTex},enabled:()=>!this.hidden&&this.n>0,encode:(s,r)=>this.encode(s,r.pass.opts.view??this.kit.mainView,"scene",-1)})),this.arch.env.shadows.passes.forEach((s,r)=>s.draw(At,{label:`${s.label}.parts.instances`,vertex:"vsInstShadow",fragment:null,cull:"none",vertexBuffers:[{layout:oi,buffer:e.pos}],indices:t,bind:{partInsts:e.insts,partVis:e.vis},enabled:()=>!this.hidden&&this.n>0,encode:(o,i)=>this.encode(o,i.pass.opts.view??this.kit.mainView,s.label,r)}))}encode(e,n,t,s){const r=performance.now();this.frameSeen!==this.kit.frameIndex&&(this.frameSeen=this.kit.frameIndex,this.drawn.clear());let o=this.runs.get(t);if(o===void 0&&(o=this.runs.size,this.runs.set(t,o)),o>=li)return;const i=n.camera.planes,l=this.kit.mainView.camera.position,c=this.kit.mainView.camera,f=Math.tan(c.fovY/2)/Math.tan(Math.PI/6),d=this.sphere,u=this.cellBox,h=this.protos.length,p=this.counts,m=this.lodOf,g=s>=0,v=g?ii[Math.min(s,ii.length-1)]:ha[2];p.fill(0);let y=0;const w=this.list;for(let S=0;S+1<this.cellStart.length;S++){const L=S*7;let T=!0,P=!0;for(let F=0;F<24&&T;F+=4){const j=i[F]>0?u[L+3]:u[L],J=i[F+1]>0?u[L+4]:u[L+1],K=i[F+2]>0?u[L+5]:u[L+2];i[F]*j+i[F+1]*J+i[F+2]*K+i[F+3]<0&&(T=!1);const ue=i[F]>0?u[L]:u[L+3],me=i[F+1]>0?u[L+1]:u[L+4],Fe=i[F+2]>0?u[L+2]:u[L+5];i[F]*ue+i[F+1]*me+i[F+2]*Fe+i[F+3]<0&&(P=!1)}if(!T)continue;const R=Math.max(u[L]-l[0],0,l[0]-u[L+3]),O=Math.max(u[L+1]-l[1],0,l[1]-u[L+4]),U=Math.max(u[L+2]-l[2],0,l[2]-u[L+5]),V=Math.max(1,Math.hypot(R,O,U));if(!(u[L+6]/V/f<v))for(let F=this.cellStart[S];F<this.cellStart[S+1];F++){const j=this.cellOrder[F],J=d[j*4],K=d[j*4+1],ue=d[j*4+2],me=d[j*4+3];if(!P){let Qe=!0;for(let Ht=0;Ht<24&&Qe;Ht+=4)i[Ht]*J+i[Ht+1]*K+i[Ht+2]*ue+i[Ht+3]<-me&&(Qe=!1);if(!Qe)continue}const Fe=J-l[0],mt=K-l[1],Cn=ue-l[2],X=me/Math.max(1,Math.sqrt(Fe*Fe+mt*mt+Cn*Cn))/f;let $e=X>ha[0]?0:X>ha[1]?1:X>ha[2]?2:-1;g&&($e=X<v?-1:s===0?Math.max($e,1):2),!($e<0)&&(m[j]=$e,w[y++]=j,p[this.protoOf[j]*3+$e]++)}}const b=o*this.n,x=this.starts;let M=0;const z=[];let A=0;for(let S=0;S<h*3;S++){x[S]=M;const L=p[S];if(!L)continue;const T=this.protos[S/3|0].lods[S%3];z.push(T.count,L,T.first,T.base,b+M),A+=T.triangles*L,M+=L}const _=this.sorted;for(let S=0;S<y;S++){const L=w[S],T=this.protoOf[L]*3+m[L];_[x[T]++]=L}y&&this.bufs.vis.write(_.subarray(0,y),b*4);const k=new Uint32Array(z);for(let S=0;S<k.length;S+=5)e.drawIndexed(k[S],k[S+1],k[S+2],k[S+3],k[S+4]);this.draws.set(t,k),this.drawn.set(t,{instances:y,triangles:A,ms:Math.round((performance.now()-r)*1e3)/1e3})}stats(){const e=this.bufs,n=e?e.pos.size+e.attr.size+e.idx.size+e.insts.size+e.vis.size:0;return{instances:this.n,protos:this.protos.map(t=>({name:t.name,triangles:t.lods.map(s=>s.triangles),radius:Math.round(t.radius*100)/100})),bytes:n,drawn:Object.fromEntries(this.drawn)}}}const Tr=a=>Math.max(0,Math.min(255,Math.round(a*128)));function C4(a,e,n){const t=a.length/4,s=new Uint32Array(t*2);if(!e.length)return s;const r=new t4(e.filter(u=>u.when!=="fire")),o=n.length?new n4(n):null,i=r.grid,l=i.cell,c=r.p,f=za.near*za.near,d=new Map;for(let u=0;u<t;u++){const h=a[u*4],p=a[u*4+1],m=a[u*4+2],g=a[u*4+3];let v=0,y=0,w=0,b=0,x=0,M=0,z=0;for(let k=i.at(Math.floor(h/l),Math.floor(m/l)),S=i.end;k<S;k++){const L=i.items[k],T=c[L*3]-h,P=c[L*3+1]-p,R=c[L*3+2]-m,O=T*T+P*P+R*R;if(O>=r.r2[L]||O<g*g)continue;if(o){let me=d.get(L);me||d.set(L,me=o.near(c.subarray(L*3,L*3+3),Math.sqrt(r.r2[L]),za.narrow));let Fe=!1;for(let mt=0;mt<me.length&&!Fe;mt++)Fe=o.cut(me[mt],h,p,m,c[L*3],c[L*3+1],c[L*3+2]);if(Fe)continue}const U=1-O/r.r2[L],V=r.cd[L]*U*U/Math.max(O,f),F=Math.sqrt(O),j=r.rgb[L*3]*V,J=r.rgb[L*3+1]*V,K=r.rgb[L*3+2]*V,ue=.2126*j+.7152*J+.0722*K;v+=j,y+=J,w+=K,b+=T/F*ue,x+=P/F*ue,M+=R/F*ue,z+=ue}s[u*2]=N4(v,y,w);const A=z>0?1/z:0,_=k=>Math.round(Math.max(-1,Math.min(1,k))*127)&255;s[u*2+1]=(_(b*A)|_(x*A)<<8|_(M*A)<<16)>>>0}return s}function N4(a,e,n){const t=Math.max(a,e,n);if(!(t>1e-6))return 0;const s=Math.ceil(Math.min(1,Math.sqrt(t/Da))*255)/255,r=s*s*Da,o=i=>Math.min(255,Math.round(i/r*255));return(o(a)|o(e)<<8|o(n)<<16|Math.round(s*255)<<24)>>>0}function P4(a,e,n){const t=e.instances;if(!t?.length)return null;const s=S4,r=new T4(a,n),o=new Map;for(const l of t){if(o.has(l.proto))continue;const c=s[l.proto];c||console.warn(`instances: ${e.name} places '${l.proto}', which isn't a prototype (parts/protos.ts)`),o.set(l.proto,c?r.proto(l.proto,c):-1)}const i=t.filter(l=>o.get(l.proto)>=0);return r.place(i.map(l=>({proto:o.get(l.proto),p:l.p,yaw:l.yaw,scale:l.scale,tint:l.tint})),{lights:e.lights,colliders:e.colliders}),e.lights.push(...r.lights()),r}const Dl={name:"RockV",size:20,align:4,fields:[{name:"px",offset:0,size:4,type:"f32"},{name:"py",offset:4,size:4,type:"f32"},{name:"pz",offset:8,size:4,type:"f32"},{name:"n",offset:12,size:4,type:"u32"},{name:"b",offset:16,size:4,type:"u32"}]},Wl={name:"RockInst",size:64,align:16,fields:[{name:"m0",offset:0,size:16,type:"vec4f"},{name:"m1",offset:16,size:16,type:"vec4f"},{name:"m2",offset:32,size:16,type:"vec4f"},{name:"misc",offset:48,size:16,type:"vec4f"}]},I4={name:"CrystalU",size:64,align:16,fields:[{name:"core",offset:0,size:16,type:"vec4f"},{name:"deep",offset:16,size:16,type:"vec4f"},{name:"glow",offset:32,size:16,type:"vec4f"},{name:"ground",offset:48,size:16,type:"vec4f"}]},E4={name:"CrystalRec",size:32,align:16,fields:[{name:"base",offset:0,size:16,type:"vec4f"},{name:"axis",offset:16,size:16,type:"vec4f"}]},O4={name:"COut",size:96,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"world",offset:16,size:12,type:"vec3f"},{name:"n",offset:32,size:12,type:"vec3f"},{name:"t",offset:44,size:4,type:"f32"},{name:"base",offset:48,size:12,type:"vec3f"},{name:"axis",offset:64,size:16,type:"vec4f"},{name:"misc",offset:80,size:16,type:"vec4f"}]},R4=`struct Frame {
  viewProj: mat4x4f,
  _p1: mat4x4f,
  _p2: mat4x4f,
  _p3: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f, time: f32,
  camFwd: vec3f,
}`,U4=`struct World {
  sunDir: vec3f, _p1: f32,
  moonDir: vec3f, exposure: f32,
  _p4: vec4f,
  cascades: array<mat4x4f, 4>,
  splits: vec4f,
  shadowParams: vec4f,
  site: vec4f,
  haze: vec4f,
  terrainLevels: array<vec4f, 5>,
  ground: vec4f,
  sunTrue: vec4f,
  moon: vec4f,
  night: vec4f,
  _p15: vec4f, _p16: vec4f, _p17: vec4f,
  aurora0: vec4f,
  aurora1: vec4f,
  _p20: vec4f,
  aurora3: vec4f,
  _p22: array<vec4f, 16>,
  glow: vec4f,
  cave: array<vec4f, 8>,
}`,Hl=`fn instPoint(k: RockInst, p: vec3f) -> vec3f {
  return vec3f(dot(k.m0.xyz, p) + k.m0.w, dot(k.m1.xyz, p) + k.m1.w, dot(k.m2.xyz, p) + k.m2.w);
}`,ql=`fn _weft_orig_vsShadow(vi: u32, ii: u32) -> vec4f {
  return frame.viewProj * vec4f(instPoint(rockInsts[rockVis[ii]], vertPos(rockVerts[vi])), 1.0);
}`,F4=`struct COut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
  @location(1) n: vec3f,
  @location(2) t: f32,
  @location(3) @interpolate(flat) base: vec3f,
  @location(4) @interpolate(flat) axis: vec4f,
  @location(5) @interpolate(flat) misc: vec4f,
}`,D4=`fn _weft_orig_vs(vi: u32, ii: u32) -> COut {
  let v = rockVerts[vi];
  let k = rockInsts[rockVis[ii]];
  let s = instScale(k);
  let ci = v.b & 0xffffu;
  let rec = crystalRecs[ci];
  var o: COut;
  o.world = instPoint(k, vertPos(v));
  o.pos = frame.viewProj * vec4f(o.world, 1.0);
  o.n = normalize(instDir(k, vertNormal(v)));
  o.t = fract(vertBed(v));
  o.base = instPoint(k, rec.base.xyz);
  o.axis = vec4f(normalize(instDir(k, rec.axis.xyz)), rec.base.w * s);
  o.misc = vec4f(rkHash(ci, 0x2545f491u), k.misc.y, rec.axis.w * s, 0.0);
  return o;
}`,W4=`fn throughCrystal(o: vec3f, d: vec3f, base: vec3f, a: vec3f, r: f32, len: f32) -> f32 {
  let w = o - base;
  let wa = dot(w, a);
  let da = dot(d, a);
  let wp = w - a * wa;
  let dp = d - a * da;
  let A = max(dot(dp, dp), 1e-6);
  let B = dot(wp, dp);
  let C = dot(wp, wp) - r * r;
  var t = (-B + sqrt(max(B * B - A * C, 0.0))) / A;
  if (da > 1e-4) { t = min(t, (len - wa) / da); } else if (da < -1e-4) { t = min(t, -wa / da); }
  return clamp(t, 0.0, 2.5 * r + 0.2 * len);
}`,H4=`@fragment fn fs(i: COut) -> @location(0) vec4f {
  let p = i.world;
  let v = normalize(frame.camPos - p);
  let n = normalize(i.n);
  let l = world.sunDir;
  let nv = saturate(dot(n, v));
  let seed = i.misc.x;
  let key = sunLight(p);
  var vis = 1.0;
  if (dot(n, l) > -0.2) { vis = sunShadow(p, n); }
  let groundLit = CU.ground.rgb * (key * saturate(l.y) * vis / PI + skyAmbient(vec3f(0.0, 1.0, 0.0)));
  let rd = refract(-v, n, 1.0 / 1.55);
  let path = throughCrystal(p, rd, i.base, i.axis.xyz, i.axis.w, i.misc.z);
  var body = mix(CU.core.rgb, CU.deep.rgb, saturate(path / CU.deep.w * 0.8 + (seed - 0.5) * 0.3));
  body = mix(body, vec3f(0.78, 0.93, 1.0), 0.3 * smoothstep(0.6, 1.0, i.t));
  let behind = select(groundLit, skyRadiance(rd), rd.y > 0.0);
  let a = i.axis.xyz;
  let e1 = normalize(cross(a, select(vec3f(0.0, 1.0, 0.0), vec3f(1.0, 0.0, 0.0), abs(a.y) > 0.9)));
  let e2 = cross(a, e1);
  let wq = p + rd * path - i.base;
  let rq = wq - a * dot(wq, a);
  let ang = atan2(dot(rq, e2), dot(rq, e1)) / (PI / 3.0) + seed * 6.0;
  let sector = floor(ang);
  let mid = (sector + 0.5 - seed * 6.0) * (PI / 3.0);
  let nb = e1 * cos(mid) + e2 * sin(mid);
  let f = ang - sector;
  let innerEdge = 1.0 - smoothstep(0.0, 0.07, min(f, 1.0 - f));
  let farTone = 0.6 + 0.4 * saturate(dot(nb, l) * 0.5 + 0.5);
  let trans = behind * body * exp(-path * CU.core.w * (vec3f(1.0) - body)) * farTone + body * innerEdge * 0.25 * (key * saturate(l.y) / PI + skyAmbient(n));
  let through = key * vis * pow(saturate(dot(-v, l)), 6.0) * body * 0.6;
  let face = body * (key * saturate(dot(n, l)) * vis / PI + skyAmbient(n) * 1.2);
  let rv = reflect(-v, n);
  let refl = select(groundLit * 0.8, skyRadiance(rv), rv.y > -0.02);
  let fres = saturate(0.045 + 0.955 * pow(1.0 - nv, 5.0) + CU.glow.w * pow(1.0 - nv, 3.0));
  let glint = key * vis * (ggx(n, v, l, 0.06, vec3f(0.06)) + ggx(n, v, l, 0.22, vec3f(0.04)) * 0.5) * CU.glow.z;
  let root = mix(0.5, 1.0, smoothstep(0.0, 0.45, i.t));
  var c = mix(mix(face, trans + through, CU.ground.w), refl, fres) * root + glint;
  let luma = vec3f(0.2126, 0.7152, 0.0722);
  let green = world.aurora1.rgb / max(dot(world.aurora1.rgb, luma), 1e-4);
  let fringe = world.aurora3.rgb / max(dot(world.aurora3.rgb, luma), 1e-4);
  let bible = mix(srgbToLinear3(vec3f(79.0, 224.0, 192.0) / 255.0), srgbToLinear3(vec3f(142.0, 92.0, 224.0) / 255.0), seed);
  let tonight = select(0.0, 0.8, world.aurora0.x > 0.0);
  let hue = mix(bible / max(dot(bible, luma), 1e-4), mix(green, fringe, seed * 0.7), tonight);
  let pulse = 0.65 + 0.35 * sin(6.2831853 * (frame.time * CU.glow.y + seed));
  let inner = (0.35 + 0.65 * saturate(path / max(i.axis.w, 1e-3) * 0.5)) * (0.4 + 0.6 * i.t);
  c += hue * (CU.glow.x * i.misc.y * world.sunTrue.w * pulse * inner) / max(world.exposure, 1e-6);
  return vec4f(applyAerial(c, p), 1.0);
}`,Bl="@vertex fn vsShadow(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> @builtin(position) vec4f { return _weft_ibias(_weft_orig_vsShadow(vi, ii), ii); }",q4="@vertex fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> COut { var _wo = _weft_orig_vs(vi, ii); _wo.pos = _weft_ibias(_wo.pos, ii); return _wo; }",$l=ce({id:"worlds/eric-ember-havens/havens/rocks/crystal.wgsl",label:"crystal",code:R4+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(2) var samp_linear: sampler;
@group(0) @binding(5) var samp_shadow: sampler_comparison;
`+U4+`
@group(0) @binding(1) var<uniform> world: World;
@group(3) @binding(0) var transmittanceLut: texture_2d<f32>;
@group(3) @binding(2) var skyViewLut: texture_2d<f32>;
@group(3) @binding(3) var aerialLut: texture_3d<f32>;
@group(3) @binding(4) var shadowMap: texture_depth_2d_array;
@group(3) @binding(5) var<storage, read> skyIrradiance: array<vec4f, 4>;
@group(3) @binding(7) var terrainShadow: texture_2d_array<f32>;
@group(3) @binding(10) var auroraDome: texture_2d<f32>;
const PI = 3.14159265359;
const TERRAIN_LEVELS = 5;
const R_BOTTOM = 6360.0;
const R_TOP = 6460.0;
const AP_MAX_KM = 128.0;
fn altitudeKm(p: vec3f) -> f32 { return world.site.x + p.y * 0.001; }
`+Xe+`
`+tt+`
`+Jt+`
const MOON_TINT = vec3f(0.46, 0.66, 1.55);
fn keyTint() -> vec3f { return mix(vec3f(1.0), MOON_TINT, world.moon.z); }
`+en+`
`+bt+`
`+Ot+`
`+Rt+`
`+Ut+`
fn applyAerial(c: vec3f, p: vec3f) -> vec3f {
  let ap = aerial(p);
  return c * ap.a + ap.rgb;
}
`+tn+`
`+zn+`
`+Mn+`
`+is+`
`+nn+`
`+Sn+`
`+An+`
`+Ln+`
fn levelUv(i: i32, xz: vec2f) -> vec2f {
  let L = world.terrainLevels[i];
  return (xz - L.zw + L.x) / (2.0 * L.x);
}
`+wt+`
`+sn+`
`+an+`
`+rn+`
`+ja+`
fn hashF(x: u32) -> f32 { return f32(hashU(x)) / 4294967296.0; }
`+po+`
`+Tn+`
struct CloudSky {
  e1: vec4f,
  e2: vec4f,
  map: vec4f,
  dome: vec4f,
}
@group(3) @binding(8) var cloudShadowTex: texture_2d<f32>;
@group(3) @binding(9) var<uniform> cloudSky: CloudSky;
`+on+`
`+ln+`
`+Ft+`
struct WeatherU {
  _p0: vec4f,
  _p1: vec4f,
  flashC: vec4f,
  flashL: vec4f,
  fall: vec4f,
}
@group(3) @binding(11) var<uniform> weatherU: WeatherU;
`+Dt+`
`+cn+`
struct RockV { px: f32, py: f32, pz: f32, n: u32, b: u32 }
struct RockInst { m0: vec4f, m1: vec4f, m2: vec4f, misc: vec4f }
@group(2) @binding(0) var<storage, read> rockVerts: array<RockV>;
@group(2) @binding(1) var<storage, read> rockInsts: array<RockInst>;
@group(2) @binding(2) var<storage, read> rockVis: array<u32>;
`+Hl+`
fn instDir(k: RockInst, d: vec3f) -> vec3f { return vec3f(dot(k.m0.xyz, d), dot(k.m1.xyz, d), dot(k.m2.xyz, d)); }
fn instScale(k: RockInst) -> f32 { return length(vec3f(k.m0.x, k.m1.x, k.m2.x)); }
fn vertPos(v: RockV) -> vec3f { return vec3f(v.px, v.py, v.pz); }
fn vertNormal(v: RockV) -> vec3f { return unpack4x8snorm(v.n).xyz; }
fn vertBed(v: RockV) -> f32 { return f32(v.b & 0xffffu) + f32((v.b >> 16u) & 0xffu) / 256.0; }
fn rkHash(id: u32, salt: u32) -> f32 { return hashF((id * 0x9e3779b1u) ^ salt); }
`+ql+`
struct CrystalU {
  core: vec4f,
  deep: vec4f,
  glow: vec4f,
  ground: vec4f,
}
struct CrystalRec { base: vec4f, axis: vec4f }
@group(2) @binding(3) var<uniform> CU: CrystalU;
@group(2) @binding(4) var<storage, read> crystalRecs: array<CrystalRec>;
`+F4+`
`+D4+`
`+W4+`
`+H4+`
override WEFT_INST_BIAS: f32 = 0.0;
`+Et+`
`+Bl+`
`+q4,files:["worlds/eric-ember-havens/havens/rocks/crystal.wgsl","worlds/eric-ember-havens/havens/world/world.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-ember-havens/havens/world/cloudsky.wgsl","worlds/eric-ember-havens/havens/weather/weather.wgsl","worlds/eric-ember-havens/havens/rocks/rockdata.wgsl"],runs:[1,2,4,11,2,29,14,2,34,15,1,9,35,1,31,36,1,33,37,1,36,39,1,39,40,1,41,44,1,46,46,1,49,47,1,51,48,1,54,51,1,60,52,1,72,61,1,83,63,1,87,71,1,97,76,1,105,78,1,109,82,1,115,86,1,124,96,1,137,106,1,149,113,1,157,118,1,234,122,1,241,144,1,265,154,1,277,157,1,283,162,1,290,167,1,299,174,1,307,178,1,312,181,1,317,182,1,320,193,1,358,201,1,367,209,1,378,213,1,384,218,1,452,221,1,456,237,1,500,263,1,539,269,1,560,272,1,565,285,3,9,293,3,19,298,3,25,302,3,32,308,3,39,312,3,44,314,3,47,317,4,10,325,4,19,330,4,25,335,5,9,336,5,13,337,5,15,340,5,19,345,5,25,347,5,28,348,5,32,349,5,35,352,0,15,358,0,22,361,0,26,370,0,36,386,0,55,399,0,69,409,0,80,410,0,83,414,0,90,428,0,105,429,0,108,430,0,110,433,0,114,434,0,116,436,0,119,447,0,131],reflect:{structs:{Frame:ve,World:Pe,CloudSky:Ie,WeatherU:Ee,RockV:Dl,RockInst:Wl,CrystalU:I4,CrystalRec:E4,COut:O4},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},world:{name:"world",group:0,binding:1,kind:"uniform",type:"World",struct:"World"},cloudSky:{name:"cloudSky",group:3,binding:9,kind:"uniform",type:"CloudSky",struct:"CloudSky"},weatherU:{name:"weatherU",group:3,binding:11,kind:"uniform",type:"WeatherU",struct:"WeatherU"},CU:{name:"CU",group:2,binding:3,kind:"uniform",type:"CrystalU",struct:"CrystalU"},skyIrradiance:{name:"skyIrradiance",group:3,binding:5,kind:"storage",type:"array<vec4f,4>",elem:"vec4f",access:"read"},rockVerts:{name:"rockVerts",group:2,binding:0,kind:"storage",type:"array<RockV,0>",elemStruct:"RockV",access:"read"},rockInsts:{name:"rockInsts",group:2,binding:1,kind:"storage",type:"array<RockInst,0>",elemStruct:"RockInst",access:"read"},rockVis:{name:"rockVis",group:2,binding:2,kind:"storage",type:"array<u32,0>",elem:"u32",access:"read"},crystalRecs:{name:"crystalRecs",group:2,binding:4,kind:"storage",type:"array<CrystalRec,0>",elemStruct:"CrystalRec",access:"read"},transmittanceLut:{name:"transmittanceLut",group:3,binding:0,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},multiScatLut:{name:"multiScatLut",group:3,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},skyViewLut:{name:"skyViewLut",group:3,binding:2,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},aerialLut:{name:"aerialLut",group:3,binding:3,kind:"texture",type:"texture_3d<f32>",texture:{dim:"3d",sample:"float",multisampled:!1}},shadowMap:{name:"shadowMap",group:3,binding:4,kind:"texture",type:"texture_depth_2d_array",texture:{dim:"2d-array",sample:"depth",multisampled:!1}},heights:{name:"heights",group:3,binding:6,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},terrainShadow:{name:"terrainShadow",group:3,binding:7,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},auroraDome:{name:"auroraDome",group:3,binding:10,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},cloudShadowTex:{name:"cloudShadowTex",group:3,binding:8,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vsShadow",stage:"vertex",resources:["frame","rockInsts","rockVis","rockVerts"],overrides:["WEFT_INST_BIAS"]},{name:"vs",stage:"vertex",resources:["rockVerts","rockInsts","rockVis","crystalRecs","frame"],overrides:["WEFT_INST_BIAS"]},{name:"fs",stage:"fragment",resources:["frame","world","transmittanceLut","samp_linear","cloudSky","weatherU","cloudShadowTex","shadowMap","samp_shadow","terrainShadow","CU","skyIrradiance","auroraDome","skyViewLut","aerialLut"],overrides:[],targets:1,targetLocations:[0]}],overrides:{WEFT_INST_BIAS:{type:"f32"}}}}),B4={name:"RockU",size:64,align:16,fields:[{name:"tint",offset:0,size:16,type:"vec4f"},{name:"tile",offset:16,size:16,type:"vec4f"},{name:"shade",offset:32,size:16,type:"vec4f"},{name:"look",offset:48,size:16,type:"vec4f"}]},$4={name:"VOut",size:96,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"world",offset:16,size:12,type:"vec3f"},{name:"n",offset:32,size:12,type:"vec3f"},{name:"obj",offset:48,size:12,type:"vec3f"},{name:"on",offset:64,size:12,type:"vec3f"},{name:"bed",offset:76,size:4,type:"f32"},{name:"ao",offset:80,size:4,type:"f32"},{name:"flags",offset:84,size:4,type:"u32"},{name:"seed",offset:88,size:4,type:"f32"},{name:"groundY",offset:92,size:4,type:"f32"}]},V4={name:"Surface",size:32,align:16,fields:[{name:"albedo",offset:0,size:12,type:"vec3f"},{name:"relief",offset:12,size:4,type:"f32"},{name:"rough",offset:16,size:4,type:"f32"}]},G4=`struct World {
  sunDir: vec3f, _p1: f32,
  _p2: vec3f, _p3: f32,
  _p4: vec4f,
  cascades: array<mat4x4f, 4>,
  splits: vec4f,
  shadowParams: vec4f,
  site: vec4f,
  haze: vec4f,
  terrainLevels: array<vec4f, 5>,
  _p11: vec4f,
  sunTrue: vec4f,
  moon: vec4f,
  night: vec4f,
  _p15: vec4f, _p16: vec4f, _p17: vec4f,
  aurora0: vec4f,
  aurora1: vec4f,
  _p20: vec4f,
  _p21: vec4f,
  lamps: array<vec4f, 16>,
  _p23: vec4f,
  cave: array<vec4f, 8>,
}`,j4=`struct VOut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
  @location(1) n: vec3f,
  @location(2) obj: vec3f,
  @location(3) on: vec3f,
  @location(4) bed: f32,
  @location(5) ao: f32,
  @location(6) @interpolate(flat) flags: u32,
  @location(7) @interpolate(flat) seed: f32,
  @location(8) groundY: f32,
}`,K4=`fn _weft_orig_vs(vi: u32, ii: u32) -> VOut {
  let v = rockVerts[vi];
  let k = rockInsts[rockVis[ii]];
  let p = vertPos(v);
  let s = instScale(k);
  let n = vertNormal(v);
  var o: VOut;
  o.world = instPoint(k, p);
  o.pos = frame.viewProj * vec4f(o.world, 1.0);
  o.n = normalize(instDir(k, n));
  o.obj = p * s;
  o.on = n;
  o.bed = vertBed(v);
  o.ao = vertAo(v);
  o.flags = vertFlags(v);
  o.seed = k.misc.x;
  o.groundY = o.world.y - k.misc.z;
  return o;
}`,Z4=`fn bedColor(id: u32, hard: bool) -> vec3f {
  let h = rkHash(id, 0x51ed270bu);
  let g = rkHash(id, 0x2c1b3c6du);
  let reds = array<vec3f, 4>(srgbToLinear3(vec3f(200.0, 100.0, 62.0) / 255.0), srgbToLinear3(vec3f(168.0, 74.0, 44.0) / 255.0),
    srgbToLinear3(vec3f(184.0, 85.0, 58.0) / 255.0), srgbToLinear3(vec3f(217.0, 138.0, 98.0) / 255.0));
  let a = u32(h * 4.0) % 4u;
  let base = mix(reds[a], reds[(a + 1u) % 4u], g * 0.5);
  if (!hard) { return base; }
  if (g > 0.9) { return base * vec3f(0.72, 0.62, 0.62); }
  if (g < 0.08) { return mix(base, srgbToLinear3(vec3f(240.0, 211.0, 164.0) / 255.0), 0.6); }
  return mix(base, srgbToLinear3(vec3f(232.0, 176.0, 138.0) / 255.0), 0.22 + 0.18 * h);
}`,Y4=`fn surface(i: VOut, dist: f32) -> Surface {
  var s: Surface;
  let hard = (i.flags & 1u) != 0u;
  let id = u32(floor(i.bed)) + u32(i.seed * 13.0);
  let frac = fract(i.bed);
  var col = bedColor(id, hard) * RU.tint.rgb;
  col *= 0.86 + 0.14 * smoothstep(0.0, 0.18, frac);
  let q = i.obj;
  let w = pow(abs(normalize(i.on)), vec3f(4.0));
  let ws = w / max(w.x + w.y + w.z, 1e-4);
  let off = vec2f(i.seed * 17.0, i.seed * 5.0);
  let sx = textureSample(strataTex, samp_repeat, (vec2f(q.z, -q.y) + off) / RU.tile.x).rgb;
  let sz = textureSample(strataTex, samp_repeat, (vec2f(q.x, -q.y) + off) / RU.tile.x).rgb;
  let fx = textureSample(flutesTex, samp_repeat, (vec2f(q.z, -q.y) + off) / RU.tile.y).rgb;
  let fz = textureSample(flutesTex, samp_repeat, (vec2f(q.x, -q.y) + off) / RU.tile.y).rgb;
  let sy = textureSample(sandTex, samp_repeat, (q.xz + off) / RU.tile.z).rgb;
  let side = (sx * ws.x + sz * ws.z) / max(ws.x + ws.z, 1e-4) / STRATA_MEAN;
  let flute = (fx * ws.x + fz * ws.z) / max(ws.x + ws.z, 1e-4) / FLUTES_MEAN;
  let topT = sy / SAND_MEAN;
  let far = smoothstep(120.0, 900.0, dist);
  let k = RU.tint.w * (1.0 - far * 0.7);
  let steep = 1.0 - smoothstep(0.35, 0.75, abs(i.on.y));
  var paint = mix(vec3f(1.0), side, k * (1.0 - ws.y));
  paint *= mix(vec3f(1.0), flute, RU.look.x * steep * select(0.75, 0.35, hard) * (1.0 - far));
  paint = mix(paint, topT, ws.y * k);
  col *= paint;
  let up = smoothstep(0.55, 0.9, i.n.y);
  let dust = srgbToLinear3(vec3f(227.0, 165.0, 126.0) / 255.0) * mix(vec3f(1.0), topT, k);
  col = mix(col, dust, up * RU.look.y);
  let stain = 1.0 - smoothstep(0.0, RU.look.w, i.groundY);
  col = mix(col, srgbToLinear3(vec3f(232.0, 176.0, 138.0) / 255.0) * 0.9, stain * 0.45);
  col *= mix(vec3f(0.62, 0.5, 0.66), vec3f(1.0), smoothstep(0.15, 0.95, i.ao));
  s.albedo = clamp(col, vec3f(0.0), vec3f(0.92));
  s.relief = dot(paint, vec3f(0.2126, 0.7152, 0.0722)) - 1.0 - 0.35 * (1.0 - smoothstep(0.0, 0.08, frac));
  s.rough = mix(0.88, 0.7, up);
  return s;
}`,X4=`@fragment fn fs(i: VOut) -> @location(0) vec4f {
  let p = i.world;
  let toCam = frame.camPos - p;
  let dist = length(toCam);
  let v = toCam / dist;
  let n0 = normalize(i.n);
  let s = surface(i, dist);
  let h = s.relief * RU.tile.w * (1.0 - smoothstep(30.0, 200.0, dist));
  let dpx = dpdx(p);
  let dpy = dpdy(p);
  let r1 = cross(dpy, n0);
  let r2 = cross(n0, dpx);
  let det = dot(dpx, r1);
  var n = normalize(abs(det) * n0 - sign(det) * (dpdx(h) * r1 + dpdy(h) * r2));
  if (abs(det) < 1e-9) { n = n0; }
  let l = world.sunDir;
  let ndl = dot(n, l);
  let lit = mix(saturate(ndl), smoothstep(-0.1, 0.3, ndl), RU.look.z);
  var vis = 1.0;
  if (ndl > -0.15) { vis = sunShadow(p, n0); }
  let key = sunLight(p);
  let sun = key * lit * vis;
  let amb = skyAmbient(n) * RU.shade.rgb * mix(0.35, 1.0, i.ao);
  let bounce = key * saturate(l.y) * saturate(0.35 - n.y * 0.65) * RU.shade.w * vec3f(0.95, 0.55, 0.32) * i.ao;
  var c = s.albedo * ((sun + bounce) / PI + amb + outdoorLamps(p, n) / PI);
  c += sun * ggx(n, v, l, s.rough, vec3f(0.03)) * 0.5;
  return vec4f(applyAerial(c, p), 1.0);
}`,ro=ce({id:"worlds/eric-ember-havens/havens/rocks/rocks.wgsl",label:"rocks",code:ls+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(2) var samp_linear: sampler;
@group(0) @binding(3) var samp_repeat: sampler;
@group(0) @binding(5) var samp_shadow: sampler_comparison;
`+G4+`
@group(0) @binding(1) var<uniform> world: World;
@group(3) @binding(0) var transmittanceLut: texture_2d<f32>;
@group(3) @binding(3) var aerialLut: texture_3d<f32>;
@group(3) @binding(4) var shadowMap: texture_depth_2d_array;
@group(3) @binding(5) var<storage, read> skyIrradiance: array<vec4f, 4>;
@group(3) @binding(7) var terrainShadow: texture_2d_array<f32>;
@group(3) @binding(10) var auroraDome: texture_2d<f32>;
const PI = 3.14159265359;
const TERRAIN_LEVELS = 5;
const R_BOTTOM = 6360.0;
const R_TOP = 6460.0;
const AP_MAX_KM = 128.0;
fn altitudeKm(p: vec3f) -> f32 { return world.site.x + p.y * 0.001; }
`+Xe+`
`+tt+`
`+Jt+`
const MOON_TINT = vec3f(0.46, 0.66, 1.55);
fn keyTint() -> vec3f { return mix(vec3f(1.0), MOON_TINT, world.moon.z); }
`+en+`
`+bt+`
`+Ot+`
`+Rt+`
`+Ut+`
`+uo+`
fn applyAerial(c: vec3f, p: vec3f) -> vec3f {
  let ap = aerial(p);
  return c * ap.a + ap.rgb;
}
`+nn+`
`+Sn+`
`+An+`
`+Ln+`
fn levelUv(i: i32, xz: vec2f) -> vec2f {
  let L = world.terrainLevels[i];
  return (xz - L.zw + L.x) / (2.0 * L.x);
}
`+wt+`
`+sn+`
`+an+`
`+rn+`
`+ja+`
fn hashF(x: u32) -> f32 { return f32(hashU(x)) / 4294967296.0; }
`+po+`
`+Tn+`
struct CloudSky {
  e1: vec4f,
  e2: vec4f,
  map: vec4f,
  dome: vec4f,
}
@group(3) @binding(8) var cloudShadowTex: texture_2d<f32>;
@group(3) @binding(9) var<uniform> cloudSky: CloudSky;
`+on+`
`+ln+`
`+Ft+`
struct WeatherU {
  _p0: vec4f,
  _p1: vec4f,
  flashC: vec4f,
  flashL: vec4f,
  fall: vec4f,
}
@group(3) @binding(11) var<uniform> weatherU: WeatherU;
`+Dt+`
`+cn+`
struct RockV { px: f32, py: f32, pz: f32, n: u32, b: u32 }
struct RockInst { m0: vec4f, m1: vec4f, m2: vec4f, misc: vec4f }
@group(2) @binding(0) var<storage, read> rockVerts: array<RockV>;
@group(2) @binding(1) var<storage, read> rockInsts: array<RockInst>;
@group(2) @binding(2) var<storage, read> rockVis: array<u32>;
`+Hl+`
fn instDir(k: RockInst, d: vec3f) -> vec3f { return vec3f(dot(k.m0.xyz, d), dot(k.m1.xyz, d), dot(k.m2.xyz, d)); }
fn instScale(k: RockInst) -> f32 { return length(vec3f(k.m0.x, k.m1.x, k.m2.x)); }
fn vertPos(v: RockV) -> vec3f { return vec3f(v.px, v.py, v.pz); }
fn vertNormal(v: RockV) -> vec3f { return unpack4x8snorm(v.n).xyz; }
fn vertAo(v: RockV) -> f32 { return unpack4x8unorm(v.n).w; }
fn vertBed(v: RockV) -> f32 { return f32(v.b & 0xffffu) + f32((v.b >> 16u) & 0xffu) / 256.0; }
fn vertFlags(v: RockV) -> u32 { return v.b >> 24u; }
fn rkHash(id: u32, salt: u32) -> f32 { return hashF((id * 0x9e3779b1u) ^ salt); }
`+ql+`
struct RockU {
  tint: vec4f,
  tile: vec4f,
  shade: vec4f,
  look: vec4f,
}
@group(2) @binding(3) var<uniform> RU: RockU;
@group(2) @binding(4) var strataTex: texture_2d<f32>;
@group(2) @binding(5) var flutesTex: texture_2d<f32>;
@group(2) @binding(6) var sandTex: texture_2d<f32>;
const STRATA_MEAN = vec3f(0.6432, 0.1607, 0.0689);
const FLUTES_MEAN = vec3f(0.4445, 0.1021, 0.039);
const SAND_MEAN = vec3f(0.8353, 0.3611, 0.1492);
`+j4+`
`+K4+`
`+Z4+`
struct Surface { albedo: vec3f, relief: f32, rough: f32 }
`+Y4+`
`+X4+`
override WEFT_INST_BIAS: f32 = 0.0;
`+Et+`
`+Bl+`
`+Bs,files:["worlds/eric-ember-havens/havens/rocks/rocks.wgsl","worlds/eric-ember-havens/havens/world/world.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-ember-havens/havens/world/cloudsky.wgsl","worlds/eric-ember-havens/havens/weather/weather.wgsl","worlds/eric-ember-havens/havens/rocks/rockdata.wgsl"],runs:[1,2,4,11,2,29,15,2,34,16,1,9,36,1,31,37,1,33,38,1,36,40,1,39,41,1,42,44,1,46,46,1,49,47,1,51,48,1,54,51,1,60,52,1,72,61,1,83,63,1,87,71,1,97,76,1,105,78,1,109,82,1,115,86,1,124,96,1,137,106,1,149,113,1,157,118,1,165,132,1,180,139,1,234,143,1,290,148,1,299,155,1,307,159,1,312,162,1,317,163,1,320,174,1,358,182,1,367,190,1,378,194,1,384,199,1,452,202,1,456,218,1,500,244,1,539,250,1,560,253,1,565,266,3,9,274,3,19,279,3,25,283,3,32,289,3,39,293,3,44,295,3,47,298,4,10,306,4,19,311,4,25,316,5,9,317,5,13,318,5,15,321,5,19,326,5,25,331,5,32,332,5,35,335,0,15,345,0,27,348,0,31,360,0,44,379,0,67,391,0,80,392,0,84,395,0,88,398,0,92,399,0,94,411,0,107,418,0,115,423,0,121,425,0,124,429,0,129,436,0,137,446,0,148,451,0,154,452,0,156,457,0,162],reflect:{structs:{Frame:ve,World:Pe,CloudSky:Ie,WeatherU:Ee,RockV:Dl,RockInst:Wl,RockU:B4,VOut:$4,Surface:V4},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},world:{name:"world",group:0,binding:1,kind:"uniform",type:"World",struct:"World"},cloudSky:{name:"cloudSky",group:3,binding:9,kind:"uniform",type:"CloudSky",struct:"CloudSky"},weatherU:{name:"weatherU",group:3,binding:11,kind:"uniform",type:"WeatherU",struct:"WeatherU"},RU:{name:"RU",group:2,binding:3,kind:"uniform",type:"RockU",struct:"RockU"},skyIrradiance:{name:"skyIrradiance",group:3,binding:5,kind:"storage",type:"array<vec4f,4>",elem:"vec4f",access:"read"},rockVerts:{name:"rockVerts",group:2,binding:0,kind:"storage",type:"array<RockV,0>",elemStruct:"RockV",access:"read"},rockInsts:{name:"rockInsts",group:2,binding:1,kind:"storage",type:"array<RockInst,0>",elemStruct:"RockInst",access:"read"},rockVis:{name:"rockVis",group:2,binding:2,kind:"storage",type:"array<u32,0>",elem:"u32",access:"read"},transmittanceLut:{name:"transmittanceLut",group:3,binding:0,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},multiScatLut:{name:"multiScatLut",group:3,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},skyViewLut:{name:"skyViewLut",group:3,binding:2,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},aerialLut:{name:"aerialLut",group:3,binding:3,kind:"texture",type:"texture_3d<f32>",texture:{dim:"3d",sample:"float",multisampled:!1}},shadowMap:{name:"shadowMap",group:3,binding:4,kind:"texture",type:"texture_depth_2d_array",texture:{dim:"2d-array",sample:"depth",multisampled:!1}},heights:{name:"heights",group:3,binding:6,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},terrainShadow:{name:"terrainShadow",group:3,binding:7,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},auroraDome:{name:"auroraDome",group:3,binding:10,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},cloudShadowTex:{name:"cloudShadowTex",group:3,binding:8,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},strataTex:{name:"strataTex",group:2,binding:4,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},flutesTex:{name:"flutesTex",group:2,binding:5,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},sandTex:{name:"sandTex",group:2,binding:6,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vsShadow",stage:"vertex",resources:["frame","rockInsts","rockVis","rockVerts"],overrides:["WEFT_INST_BIAS"]},{name:"vs",stage:"vertex",resources:["rockVerts","rockInsts","rockVis","frame"],overrides:["WEFT_INST_BIAS"]},{name:"fs",stage:"fragment",resources:["frame","RU","strataTex","samp_repeat","flutesTex","sandTex","world","shadowMap","samp_shadow","terrainShadow","samp_linear","transmittanceLut","cloudSky","weatherU","cloudShadowTex","skyIrradiance","auroraDome","aerialLut"],overrides:[],targets:1,targetLocations:[0]}],overrides:{WEFT_INST_BIAS:{type:"f32"}}}}),Q4={tint:[1,1,1,.7],tile:[6.5,13,7,.06],shade:[.98,.92,1.12,.35],look:[.55,.38,.6,1.4]},J4={core:[.21,.77,.74,.5],deep:[.27,.46,1,3],glow:[.55,.11,1.4,.5],ground:[.66,.35,.21,.55]};function oo(a){let e=a>>>0;return()=>{e=e+1831565813>>>0;let n=e;return n=Math.imul(n^n>>>15,n|1),n^=n+Math.imul(n^n>>>7,n|61),((n^n>>>14)>>>0)/4294967296}}const Y=(a,e,n)=>e+(n-e)*a(),Cr=(a,e)=>e[Math.floor(a()*e.length)%e.length],be=a=>(a()+a()+a()-1.5)*2,Nr=a=>a*a*a*(a*(a*6-15)+10),hn=(a,e,n)=>a+(e-a)*n;function $t(a,e,n,t){const s=a&15,r=s<8?e:n,o=s<4?n:s===12||s===14?e:t;return((s&1)===0?r:-r)+((s&2)===0?o:-o)}class eg{p=new Uint8Array(512);constructor(e){const n=oo(e),t=Array.from({length:256},(s,r)=>r);for(let s=255;s>0;s--){const r=Math.floor(n()*(s+1)),o=t[s];t[s]=t[r],t[r]=o}for(let s=0;s<512;s++)this.p[s]=t[s&255]}at(e,n,t){const s=this.p,r=Math.floor(e),o=Math.floor(n),i=Math.floor(t);e-=r,n-=o,t-=i;const l=r&255,c=o&255,f=i&255,d=Nr(e),u=Nr(n),h=Nr(t),p=s[l]+c,m=s[p]+f,g=s[p+1]+f,v=s[l+1]+c,y=s[v]+f,w=s[v+1]+f;return hn(hn(hn($t(s[m],e,n,t),$t(s[y],e-1,n,t),d),hn($t(s[g],e,n-1,t),$t(s[w],e-1,n-1,t),d),u),hn(hn($t(s[m+1],e,n,t-1),$t(s[y+1],e-1,n,t-1),d),hn($t(s[g+1],e,n-1,t-1),$t(s[w+1],e-1,n-1,t-1),d),u),h)}fbm(e,n,t,s=4,r=2.03,o=.5){let i=0,l=1,c=0;for(let f=0;f<s;f++)i+=l*this.at(e,n,t),c+=l,e*=r,n*=r,t*=r,l*=o;return i/c}ring(e,n,t,s=3){return this.fbm(Math.cos(e)*n,t,Math.sin(e)*n,s)}}const De={x0:-3600,x1:3600,z0:-3600,z1:3600},tg=Se+30,ng=[de(1700,32),de(2300,82),de(1900,138),de(2400,196),de(1600,248),de(2150,302)],sg=[[-2600,-2e3],[2700,-1900]],ag=[112.5,202.5,337.5].map(a=>a+q.rot),rg=[.3,.72],og=5,Wn=Math.PI/180,ig=Te.filter(a=>a.role!=="palace").map(a=>Be(a,fe.lookout.r,0)),pa={x0:Le.x-10,x1:we.plain.path[0][0]+30,half:26},io=we.plain.halfWidth+22;function bs(a,e,n=0){if(et(a,e)<-36+n||Math.hypot(a-Le.x,e-Le.z)<45+n)return!0;for(const t of ig)if(Math.hypot(a-t[0],e-t[1])<fe.lookout.radius+6+n)return!0;return a>pa.x0&&a<pa.x1&&Math.abs(e-Le.z)<pa.half+n?!0:a>pa.x1-70&&rs(a,e)<io+n}class lg{constructor(e=24){this.cell=e}cells=new Map;pts=[];key(e,n){return(e+4096)*8192+(n+4096)}add(e,n,t){const s=this.pts.length/3;this.pts.push(e,n,t);const r=this.cell,o=Math.ceil(t/r),i=Math.floor(e/r),l=Math.floor(n/r);for(let c=i-o;c<=i+o;c++)for(let f=l-o;f<=l+o;f++){const d=this.key(c,f);let u=this.cells.get(d);u||this.cells.set(d,u=[]),u.push(s)}}clear(e,n,t,s=.15){const r=this.cells.get(this.key(Math.floor(e/this.cell),Math.floor(n/this.cell)));if(!r)return!0;for(const o of r){const i=this.pts[o*3],l=this.pts[o*3+1],c=this.pts[o*3+2];if(Math.hypot(e-i,n-l)<(t+c)*(1-s))return!1}return!0}}function*cg(a,e,n=1){const t=oo(n),s=new eg(n+77),r=[],o=[],i=new lg,l=a.protos,c=Array.from({length:8},(z,A)=>[Math.cos(A*Math.PI/4),Math.sin(A*Math.PI/4)]),f=(z,A,_=30)=>{const k=e.heightAt(z,A),S=e.slopeAt(z,A);let L=1/0,T=0,P=0;for(const R of[_*.2,_*.45,_])for(let O=0;O<8;O++){const U=e.heightAt(z+c[O][0]*R,A+c[O][1]*R)-k;U>.8*R+2&&R<L&&(L=R),-U>T&&(T=-U,P=O*Math.PI/4)}return{h:k,s:S,rise:L,drop:T,out:P}},d=(z,A,_)=>{let k=e.heightAt(z,A);for(const S of[1,1.5])for(let L=0;L<8;L++)k=Math.min(k,e.heightAt(z+c[L][0]*_*S,A+c[L][1]*_*S));return k},u=(z,A,_,k,S={})=>{const L=l[z].radius*k;if(!S.free&&(!S.inside&&bs(A,_,L*.6)||!i.clear(A,_,L,S.give??.15)))return!1;const T=S.y??d(A,_,L*.6),P=T-(S.sink??0)*l[z].height*k;return r.push({proto:z,x:A,y:P,z:_,yaw:S.yaw??t()*Math.PI*2,tilt:S.tilt??[0,0],scale:k,seed:t(),glow:S.glow??0,ground:l[z].kind==="ledge"?-1e4:T}),i.add(A,_,L),!0},h=(z,A)=>a.of[z][Math.min(a.of[z].length-1,Math.floor(A*a.of[z].length))],p=kh(20).filter(([z])=>z<De.x1),m=(z,A,_,k=120,S=60)=>_<tg&&et(z,A)>k&&rs(z,A)>S,g=z=>{const A=Math.cos(z*Wn),_=Math.sin(z*Wn),k=xa(z);for(let S=0;S<260;S+=3){const L=q.cx+A*(k+S),T=q.cz+_*(k+S);if(e.heightAt(L,T)<Se+4&&e.slopeAt(L,T)<.3)return[L,T]}return[q.cx+A*(k+120),q.cz+_*(k+120)]};for(const z of Yh(De.x0,De.z0,De.x1,De.z1)){yield;let A=1/0;for(let S=0;S<8;S++)A=Math.min(A,e.heightAt(z.x+c[S][0]*z.r*2,z.z+c[S][1]*z.r*2));const _=e.heightAt(z.x,z.z)-A;if(_<6||_>64||bs(z.x,z.z,z.r))continue;const k=a.of.mushroom.reduce((S,L)=>Math.abs(l[L].height-_)<Math.abs(l[S].height-_)?L:S);u(k,z.x,z.z,(_+.6)/l[k].height,{y:A,free:!0})}for(let z=0;z<200;z++){yield;const[A,_]=de(Y(t,1200,1500),Y(t,205,225)),k=f(A,_,60);if(m(A,_,k.h,300)&&k.s<.15&&k.drop<10&&u(a.of.arch[2],A,_,1))break}{let z=t()<.5?1:-1,A=0,_=120;for(let k=1;k<p.length;k++){const[S,L]=[p[k-1],p[k]],T=Math.hypot(L[0]-S[0],L[1]-S[1]),P=(L[0]-S[0])/T,R=(L[1]-S[1])/T;for(;_<A+T;_+=Y(t,160,320)){const O=_-A,U=h("spire",t()),V=Y(t,.8,1.15),F=io+l[U].radius*V+Y(t,4,40);u(U,S[0]+P*O-R*F*z,S[1]+R*O+P*F*z,V,{give:.05}),z=-z}A+=T}}for(const z of Te){if(yield,z.role==="palace")continue;const[A,_]=g(z.tip),k=Math.cos(z.tip*Wn),S=Math.sin(z.tip*Wn);for(const L of[1,-1])for(let T=0;T<12;T++){const P=Y(t,18,60),R=L*Y(t,40,85),O=h("spire",Y(t,.45,1));if(u(O,A+k*P-S*R,_+S*P+k*R,Y(t,.8,1.1),{give:.05}))break}}const v=[];for(let z=0;z<4e3&&v.length<16;z++){yield;const A=Y(t,De.x0+300,De.x1-300),_=Y(t,De.z0+300,De.z1-300);if(bs(A,_,50))continue;const k=f(A,_,50);!m(A,_,k.h,250,160)||k.s>.2||k.rise<45||v.some(S=>Math.hypot(S.x-A,S.z-_)<450)||v.push({x:A,z:_})}v.forEach((z,A)=>{const _=A%3===2,k=Y(t,60,140),S=e.heightAt(z.x,z.z),L=Math.round(Y(t,10,_?16:30));for(let T=0,P=0;T<L*6&&P<L;T++){const R=t()*Math.PI*2,O=Math.sqrt(t())*k,U=z.x+Math.cos(R)*O,V=z.z+Math.sin(R)*O,F=f(U,V,20);if(F.s>.3||Math.abs(F.h-S)>10||F.rise<20||rs(U,V)<io+10)continue;const j=Math.min(1,Math.max(0,1-O/k+be(t)*.25)),J=_?t()<.2?"table":"mushroom":t()<.06?"table":t()<.12?"mushroom":"hoodoo",K=h(J,J==="mushroom"?j*.7:j);u(K,U,V,Y(t,.8,1.2),{give:.1})&&P++}});for(let z=0,A=0;z<3e3&&A<70;z++){yield;const _=Y(t,De.x0,De.x1),k=Y(t,De.z0,De.z1),S=f(_,k,40);!m(_,k,S.h)||S.s>.25||S.rise<25||u(h("mushroom",Math.pow(t(),1.6)*.72),_,k,Y(t,.8,1.2))&&A++}for(const[z,A]of ng){yield;for(let _=0;_<40;_++){const k=z+be(t)*120,S=A+be(t)*120,L=f(k,S,60);if(L.s<.2&&L.drop<15&&u(h("mushroom",Y(t,.86,1)),k,S,Y(t,.9,1.15)))break}}for(const[z,A]of sg){yield;for(let _=0,k=0;_<120&&k<12;_++){const S=z+be(t)*260,L=A+be(t)*200;e.slopeAt(S,L)<.25&&u(h("mushroom",Y(t,.4,1)),S,L,Y(t,.9,1.3))&&k++}}for(const z of ag){const[A,_]=g(z),k=Math.cos(z*Wn),S=Math.sin(z*Wn);let L=0;for(;L<60&&e.heightAt(A-k*L,_-S*L)<Se+8;)L++;const T=A-k*(L-5),P=_-S*(L-5),R=Math.atan2(k,S);for(let O=0;O<(t()<.5?2:1);O++)u(h("crystal",Y(t,.67,1)),T+be(t)*4,P+be(t)*4,Y(t,.8,1.1),{tilt:[be(t)*.12,be(t)*.12],sink:.08,glow:1,give:.4,yaw:R+be(t)});for(let O=0,U=0;O<80&&U<14;O++){const V=t()*Math.PI*2,F=Y(t,3,18);u(h("crystal",Math.pow(t(),1.5)*.66),T+Math.cos(V)*F,P+Math.sin(V)*F,Y(t,.8,1.3),{tilt:[be(t)*.2,be(t)*.2],sink:.1,glow:Y(t,.6,1),give:.3})&&U++}o.push({p:[T,e.heightAt(T,P)+4,P],color:[.3,.95,.85],candela:1400,when:"night",radius:45})}const y=(z,A)=>{const[_,k]=de(xa(z,A),z),S=f(_,k,18);return S.h>-3&&S.s<.35&&S.drop>25?{x:_,z:k,st:S}:null};for(let z=0,A=0;z<6e3&&A<100;z++){yield;const _=y(t()*360,Y(t,-4,6));if(!_)continue;const{x:k,z:S,st:L}=_,T=Math.cos(L.out),P=Math.sin(L.out),R=Cr(t,a.of.ledge),O=l[R].radius,U=Y(t,.8,1.2);u(R,k+T*O*U*.25,S+P*O*U*.25,U,{yaw:-(L.out+Math.PI/2),y:L.h-.15,give:.3})&&A++}const w=(z,A)=>{const _=et(z+1,A)-et(z-1,A),k=et(z,A+1)-et(z,A-1),S=Math.hypot(_,k)||1;return[_/S,k/S]},b=oo(n+31);for(let z=0;z<16;z++){yield;const A=q.rot+22.5*z;for(const _ of rg){const k=A+22.5*_+Y(b,-2,2);if(Math.abs((k-q.rot+540)%360-180)<9)continue;let S=null;for(let U=0;U<16&&!S;U++){const V=k+Y(b,-2.5,2.5),[F,j]=de(xa(V,Y(b,6,16)),V);e.heightAt(F,j)>-1&&e.slopeAt(F,j)<.4&&!bs(F,j,4)&&(S=[F,j])}if(!S)continue;const[L,T]=S,[P,R]=w(L,T),O=Math.round(Y(b,5,13));for(let U=0;U<O*3;U++){const V=Y(b,-18,18),F=Y(b,0,12),j=L-P*F-R*V,J=T-R*F+P*V;e.slopeAt(j,J)>.4||e.heightAt(j,J)<-1||u(h("crystal",Math.pow(b(),1.4)*.66),j,J,Y(b,.75,1.3),{tilt:[be(b)*.15,be(b)*.15],sink:.12,glow:b()<.2?.35:0,give:.3})}}}for(const z of fn.wedges){if(yield,z.kind!=="top")continue;const A=[];for(let _=0;_<900&&A.length<og;_++){const k=z.a0+(z.a1-z.a0)*Y(t,.12,.88),S=Y(t,z.r1+24,B.r-12),L=B.cx+Math.cos(k)*S,T=B.cz+Math.sin(k)*S;if(A.some(U=>Math.hypot(U[0]-L,U[1]-T)<26))continue;const P=Zh(L,T);if(P.zone!==9||P.h>B.topY-4||Math.abs(e.heightAt(L,T)-to(L,T))>.3)continue;const R=h("crystal",Math.pow(t(),1.3)*.5),O=Y(t,.7,1);l[R].radius*O>1.6||u(R,L,T,O,{tilt:[be(t)*.15,be(t)*.15],sink:.12,glow:Y(t,.25,.45),give:.3,inside:!0})&&A.push([L,T])}}const x=(z,A)=>{const _=e.heightAt(z,A);for(const k of[6,14,24,32])for(let S=0;S<8;S++)if(e.heightAt(z+c[S][0]*k,A+c[S][1]*k)-_>.8*k+2)return k;return 1/0},M=7;for(let z=De.x0;z<De.x1;z+=M*8){yield;for(let A=De.z0;A<De.z1;A+=M*8){const _=z+M*4,k=A+M*4;if(et(_,k)<-76)continue;const S=f(_,k,60);if(S.rise===1/0&&S.drop<20){if(t()<.05){const L=_+Y(t,-20,20),T=k+Y(t,-20,20);e.slopeAt(L,T)<.3&&u(h("boulder",t()),L,T,.4+2.5*Math.pow(t(),2.5),{tilt:[be(t)*.25,be(t)*.25],sink:.2})}continue}for(let L=0;L<8;L++)for(let T=0;T<8;T++){const P=z+(L+t())*M,R=A+(T+t())*M,O=t();if(bs(P,R,2)||e.slopeAt(P,R)>.45)continue;const U=x(P,R);if(U===1/0)continue;const V=.6+.7*(.5+.5*s.fbm(P*.012,0,R*.012,2)*1.6);if(O>.92*Math.exp(-U/14)*V)continue;const j=.4+(1.2+6.5*Math.exp(-U/20))*Math.pow(t(),3),J=t()<.22,K=J?Cr(t,a.of.slab):Cr(t,a.of.boulder),ue=J?[be(t)*.35,be(t)*.35]:[be(t)*.3,be(t)*.3];u(K,P,R,j,{tilt:ue,sink:J?.15:Y(t,.12,.3),give:.35})}}}return{rocks:r,lights:o,...dg(a,r)}}async function fg(a,e,n=1,t=6){const s=cg(a,e,n);let r=performance.now();for(;;){const o=s.next();if(o.done)return o.value;performance.now()-r>t&&(await new Promise(i=>setTimeout(i)),r=performance.now())}}function dg(a,e){const n=[],t=[];for(const s of e){const r=a.protos[s.proto];if(r.height*s.scale<.6&&r.kind!=="ledge")continue;const o=Math.cos(s.yaw),i=Math.sin(s.yaw);if(Math.abs(s.tilt[0])+Math.abs(s.tilt[1])>.12){const c=r.height*s.scale*Math.cos(Math.min(1.2,Math.abs(s.tilt[0])+Math.abs(s.tilt[1])));n.push({x:s.x,z:s.z,y0:s.y,y1:s.y+Math.max(c,.5),r:r.radius*s.scale*.65});continue}for(const c of r.posts)n.push({x:s.x+(o*c.x+i*c.z)*s.scale,z:s.z+(-i*c.x+o*c.z)*s.scale,y0:s.y+c.y0*s.scale,y1:s.y+c.y1*s.scale,r:c.r*s.scale});for(const c of r.tops)t.push({x:s.x+(o*c.x+i*c.z)*s.scale,z:s.z+(-i*c.x+o*c.z)*s.scale,r:c.r*s.scale,y:s.y+c.y*s.scale})}return{posts:n,tops:t}}function ug(a){const[e,n]=a.tilt,t=a.scale,s=Math.cos(e),r=Math.sin(e),o=Math.cos(n),i=Math.sin(n),l=Math.cos(a.yaw),c=Math.sin(a.yaw),f=[[1,0,0],[0,s,-r],[0,r,s]],d=[[o,-i,0],[i,o,0],[0,0,1]],u=[[l,0,c],[0,1,0],[-c,0,l]],h=(m,g)=>m.map(v=>[0,1,2].map(y=>v[0]*g[0][y]+v[1]*g[1][y]+v[2]*g[2][y])),p=h(u,h(d,f));return[p[0][0]*t,p[0][1]*t,p[0][2]*t,a.x,p[1][0]*t,p[1][1]*t,p[1][2]*t,a.y,p[2][0]*t,p[2][1]*t,p[2][2]*t,a.z]}const hg=20;function pg(a,e){const n=a.protos,t=n.map(b=>b.kind==="crystal"),s=[],r=[];for(const b of n){s.push(r.length/8);for(const x of b.crystals??[])r.push(x.base[0],x.base[1],x.base[2],x.r,x.axis[0],x.axis[1],x.axis[2],x.len)}let o=0,i=0;for(const b of n)for(const x of b.lods)o+=x.pos.length/3,i+=x.idx.length;const l=new ArrayBuffer(o*hg),c=new Float32Array(l),f=new Uint32Array(l),d=new Uint32Array(i),u=b=>Math.round(Math.max(-1,Math.min(1,b))*127)&255;let h=0,p=0;const m=n.map((b,x)=>b.lods.map(M=>{const z=M.pos.length/3;for(let _=0;_<z;_++){const k=(h+_)*5;c[k]=M.pos[_*3],c[k+1]=M.pos[_*3+1],c[k+2]=M.pos[_*3+2],f[k+3]=(u(M.nrm[_*3])|u(M.nrm[_*3+1])<<8|u(M.nrm[_*3+2])<<16|Math.round(Math.max(0,Math.min(1,M.ao[_]))*255)<<24)>>>0;const S=M.bed[_],L=Math.floor(S)+(t[x]?s[x]:0);f[k+4]=(L&65535|Math.round((S-Math.floor(S))*255)<<16|M.flags[_]<<24)>>>0}d.set(M.idx,p);const A={first:p,count:M.idx.length,base:h};return h+=z,p+=M.idx.length,A})),g=e.length,v=new Float32Array(Math.max(1,g)*16),y=new Float32Array(g*4),w=new Uint16Array(g);return e.forEach((b,x)=>{v.set(ug(b),x*16),v[x*16+12]=b.seed,v[x*16+13]=b.glow,v[x*16+14]=b.ground;const M=n[b.proto];y[x*4]=b.x,y[x*4+1]=b.y+M.height*b.scale*.5,y[x*4+2]=b.z,y[x*4+3]=Math.hypot(M.radius,M.height*.5)*b.scale,w[x]=b.proto}),{verts:l,idx:d,ranges:m,isCrystal:t,recs:new Float32Array(r.length?r:[0,0,0,0,0,1,0,0]),insts:v,sphere:y,protoOf:w}}const Ma=[.07,.02,.0065,.0025],Mt=Ma.length,ci=[40,90,220,560],fi=[0,.004,.008,.012],di=96,mg=a=>a.uniforms(ro.structs.RockU,"rocks").set(Q4),gg=a=>a.uniforms($l.structs.CrystalU,"crystals").set(J4);function vg(){const a=new Worker(new URL("/portalverse/assets/rocks.worker-Dzgt3_mq.js",import.meta.url),{type:"module"});return new Promise((e,n)=>{a.onmessage=t=>{e(t.data),a.terminate()},a.onerror=t=>{n(new Error(t.message)),a.terminate()},a.postMessage(null)})}class xg{constructor(e,n,t,s){this.cat=n,this.field=t,this.tex=s;const r=pg(n,t.rocks),o=t.rocks.length;this.ranges=r.ranges,this.isCrystal=r.isCrystal,this.sphere=r.sphere,this.protoOf=r.protoOf,this.visData=new Uint32Array(Math.max(1,o*5)),this.bucket=new Int32Array(o*5),this.counts=new Int32Array(5*n.protos.length*Mt),this.starts=new Int32Array(5*n.protos.length*Mt);const i=this.sphere,l=new Map;for(let d=0;d<o;d++){const u=(Math.floor(i[d*4]/di)+32768)*65536+Math.floor(i[d*4+2]/di)+32768,h=l.get(u);h?h.push(d):l.set(u,[d])}this.cellOrder=new Int32Array(o),this.cellStart=new Int32Array(l.size+1),this.cellSphere=new Float32Array(l.size*4),this.cellR=new Float32Array(l.size),this.live=new Int32Array(o);let c=0,f=0;for(const d of l.values()){const u=[1/0,1/0,1/0],h=[-1/0,-1/0,-1/0];let p=0;this.cellStart[f]=c;for(const m of d){const g=i[m*4+3];for(let v=0;v<3;v++)u[v]=Math.min(u[v],i[m*4+v]-g),h[v]=Math.max(h[v],i[m*4+v]+g);p=Math.max(p,g),this.cellOrder[c++]=m}for(let m=0;m<3;m++)this.cellSphere[f*4+m]=(u[m]+h[m])/2;this.cellSphere[f*4+3]=Math.hypot(h[0]-u[0],h[1]-u[1],h[2]-u[2])/2,this.cellR[f++]=p}this.cellStart[f]=c,this.verts=e.storage({label:"rocks.verts",data:new Uint8Array(r.verts)}),this.idx=e.storage({label:"rocks.idx",data:r.idx,usage:["index","copy-dst"]}),this.insts=e.storage({label:"rocks.insts",data:r.insts}),this.vis=e.storage({label:"rocks.vis",size:this.visData.byteLength}),this.recs=e.storage({label:"rocks.crystals",data:r.recs}),this.rockU=mg(e),this.crystalU=gg(e)}rockU;crystalU;verts;idx;insts;vis;recs;ranges;isCrystal;sphere;protoOf;lists=[[],[],[],[],[]];visData;bucket;counts;starts;at=[0,0,0];cellOrder;cellStart;cellSphere;cellR;live;triangles=0;drawn=0;update(e){const n=this.sphere,t=this.protoOf.length,s=this.cat.protos.length,r=s*Mt,[o,i,l]=e.position,c=Math.tan(e.fovY/2)/Math.tan(Math.PI/6),f=this.counts,d=this.at;f.fill(0),this.triangles=0,this.drawn=0;const u=this.cellR.length,h=this.cellSphere,p=this.live;let m=0;for(let w=0;w<u;w++){const b=h[w*4]-o,x=h[w*4+1]-i,M=h[w*4+2]-l,z=this.cellR[w],A=Math.max(1,Math.sqrt(b*b+x*x+M*M)-h[w*4+3]),_=z/A;d[0]=h[w*4],d[1]=h[w*4+1],d[2]=h[w*4+2];let k=_/c>Ma[Mt-1]&&e.sees(d,h[w*4+3]);for(let S=0;S<4&&!k;S++)k=A-z<ci[S]&&_>fi[S];if(k)for(let S=this.cellStart[w];S<this.cellStart[w+1];S++)p[m++]=this.cellOrder[S]}for(let w=0;w<m;w++){const b=p[w],x=n[b*4],M=n[b*4+1],z=n[b*4+2],A=n[b*4+3],_=x-o,k=M-i,S=z-l,L=Math.max(1,Math.sqrt(_*_+k*k+S*S)),T=A/L*(1/c),P=this.protoOf[b];let R=-1;for(let U=0;U<Ma.length;U++)if(T>Ma[U]){R=U;break}R>=0&&(R=Math.min(R,this.ranges[P].length-1)),d[0]=x,d[1]=M,d[2]=z;const O=R>=0&&e.sees(d,A)?R:-1;this.bucket[b]=O,O>=0&&f[P*Mt+O]++;for(let U=0;U<4;U++){const V=L-A<ci[U]&&A/L>fi[U]?Math.min(Math.max(R,U>=2?1:0),this.ranges[P].length-1):-1;this.bucket[(U+1)*t+b]=V,V>=0&&f[(U+1)*r+P*Mt+V]++}}let g=0;const v=this.starts;this.lists.forEach((w,b)=>{w.length=0;for(let x=0;x<r;x++){const M=f[b*r+x];M&&(v[b*r+x]=g,w.push(Math.floor(x/Mt),x%Mt,g,M),g+=M)}});for(let w=0;w<5;w++)for(let b=0;b<m;b++){const x=p[b],M=this.bucket[w*t+x];M<0||(this.visData[v[w*r+this.protoOf[x]*Mt+M]++]=x)}g&&this.vis.write(this.visData.subarray(0,g));const y=this.lists[0];for(let w=0;w<y.length;w+=4)this.drawn+=y[w+3],this.triangles+=this.ranges[y[w]][y[w+1]].count/3*y[w+3]}encode(e,n,t){const s=this.lists[n];for(let r=0;r<s.length;r+=4){const o=s[r];if(t!==null&&this.isCrystal[o]!==t)continue;const i=this.ranges[o][s[r+1]];e.drawIndexed(i.count,s[r+3],i.first,i.base,s[r+2])}}draw(e){const n={rockVerts:this.verts,rockInsts:this.insts,rockVis:this.vis};e.draw(ro,{label:`${e.label}.rocks`,vertex:"vs",fragment:"fs",cull:"back",indices:{buffer:this.idx,format:"uint32"},bind:{...n,RU:this.rockU,strataTex:this.tex.strata,flutesTex:this.tex.flutes,sandTex:this.tex.sand},enabled:()=>this.lists[0].length>0,encode:t=>this.encode(t,0,!1)}),e.draw($l,{label:`${e.label}.crystals`,vertex:"vs",fragment:"fs",cull:"back",indices:{buffer:this.idx,format:"uint32"},bind:{...n,CU:this.crystalU,crystalRecs:this.recs},enabled:()=>this.lists[0].length>0,encode:t=>this.encode(t,0,!0)})}drawShadow(e,n){e.draw(ro,{label:`${e.label}.rocks`,vertex:"vsShadow",fragment:null,cull:"none",indices:{buffer:this.idx,format:"uint32"},bind:{rockVerts:this.verts,rockInsts:this.insts,rockVis:this.vis},enabled:()=>this.lists[n+1].length>0,encode:t=>this.encode(t,n+1,null)})}}const Vl={name:"FloraSp",size:96,align:16,fields:[{name:"wind",offset:0,size:16,type:"vec4f"},{name:"look",offset:16,size:16,type:"vec4f"},{name:"burn",offset:32,size:16,type:"vec4f"},{name:"lod",offset:48,size:16,type:"vec4f"},{name:"form",offset:64,size:16,type:"vec4f"},{name:"buckets",offset:80,size:16,type:"vec4u"}]},Gl={name:"FloraInst",size:32,align:16,fields:[{name:"pos",offset:0,size:12,type:"vec3f"},{name:"yaw",offset:12,size:4,type:"f32"},{name:"scale",offset:16,size:4,type:"f32"},{name:"stretch",offset:20,size:4,type:"f32"},{name:"id",offset:24,size:4,type:"u32"},{name:"bloom",offset:28,size:4,type:"u32"}]},jl={name:"FloraU",size:144,align:16,fields:[{name:"push",offset:0,size:64,type:"array",array:{count:4,stride:16,elem:"vec4f"}},{name:"pushK",offset:64,size:16,type:"vec4f"},{name:"look",offset:80,size:16,type:"vec4f"},{name:"wind",offset:96,size:16,type:"vec4f"},{name:"counts",offset:112,size:16,type:"vec4f"},{name:"clearing",offset:128,size:16,type:"vec4f"}]},Kl={name:"Vtx",size:96,align:16,fields:[{name:"p",offset:0,size:12,type:"vec3f"},{name:"n",offset:16,size:12,type:"vec3f"},{name:"col",offset:32,size:12,type:"vec3f"},{name:"ao",offset:44,size:4,type:"f32"},{name:"part",offset:48,size:4,type:"u32"},{name:"flex",offset:52,size:4,type:"f32"},{name:"hf",offset:56,size:4,type:"f32"},{name:"rnd",offset:60,size:4,type:"f32"},{name:"pivot",offset:64,size:12,type:"vec3f"},{name:"flutter",offset:76,size:4,type:"f32"},{name:"phase",offset:80,size:4,type:"f32"}]},yg={name:"Burn",size:12,align:4,fields:[{name:"char",offset:0,size:4,type:"f32"},{name:"ember",offset:4,size:4,type:"f32"},{name:"age",offset:8,size:4,type:"f32"}]},wg={name:"Placed",size:144,align:16,fields:[{name:"wp",offset:0,size:12,type:"vec3f"},{name:"n",offset:16,size:12,type:"vec3f"},{name:"v",offset:32,size:96,type:"struct",struct:"Vtx"},{name:"burnt",offset:128,size:4,type:"f32"},{name:"regrow",offset:132,size:4,type:"f32"}]},bg={name:"VOut",size:128,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"wp",offset:16,size:12,type:"vec3f"},{name:"n",offset:32,size:12,type:"vec3f"},{name:"albedo",offset:48,size:12,type:"vec3f"},{name:"ao",offset:60,size:4,type:"f32"},{name:"part",offset:64,size:4,type:"u32"},{name:"fade",offset:68,size:4,type:"u32"},{name:"look",offset:80,size:16,type:"vec4f"},{name:"ap",offset:96,size:16,type:"vec4f"},{name:"ember",offset:112,size:4,type:"f32"}]},_g={name:"FOut",size:32,align:16,fields:[{name:"color",offset:0,size:16,type:"vec4f"},{name:"mask",offset:16,size:4,type:"u32"}]},kg=`struct World {
  sunDir: vec3f, _p1: f32,
  _p2: vec3f, exposure: f32,
  wind: vec4f,
  cascades: array<mat4x4f, 4>,
  splits: vec4f,
  shadowParams: vec4f,
  site: vec4f,
  haze: vec4f,
  terrainLevels: array<vec4f, 5>,
  _p11: vec4f,
  sunTrue: vec4f,
  moon: vec4f,
  night: vec4f,
  _p15: vec4f, _p16: vec4f, _p17: vec4f,
  aurora0: vec4f,
  aurora1: vec4f,
  _p20: vec4f,
  _p21: vec4f,
  lamps: array<vec4f, 16>,
  _p23: vec4f,
  cave: array<vec4f, 8>,
}`,zg=`struct Vtx {
  p: vec3f, n: vec3f, col: vec3f, ao: f32,
  part: u32, flex: f32, hf: f32, rnd: f32,
  pivot: vec3f, flutter: f32, phase: f32,
}`,Mg=`fn srgbDecode(c: vec3f) -> vec3f {
  return select(c / 12.92, pow((c + 0.055) / 1.055, vec3f(2.4)), c > vec3f(0.04045));
}`,Sg=`fn unpackNormal(u: u32) -> vec3f {
  return vec3f(f32((u >> 20u) & 1023u), f32((u >> 10u) & 1023u), f32(u & 1023u)) / 1023.0 * 2.0 - 1.0;
}`,Ag=`fn decodeVtx(a: vec4u, b: vec4u) -> Vtx {
  var v: Vtx;
  v.p = vec3f(bitcast<f32>(a.x), bitcast<f32>(a.y), bitcast<f32>(a.z));
  v.n = normalize(unpackNormal(a.w));
  let c = unpack4x8unorm(b.x);
  v.col = srgbDecode(c.rgb);
  v.ao = c.a;
  v.part = b.y & 255u;
  v.flex = f32((b.y >> 8u) & 255u) / 255.0;
  v.hf = f32((b.y >> 16u) & 255u) / 255.0;
  v.rnd = f32((b.y >> 24u) & 255u) / 255.0;
  let pxy = unpack2x16float(b.z);
  let pz = unpack2x16float(b.w & 0xffffu);
  v.pivot = vec3f(pxy.x, pxy.y, pz.x);
  v.flutter = f32((b.w >> 16u) & 255u) / 255.0;
  v.phase = f32((b.w >> 24u) & 255u) / 255.0;
  return v;
}`,Lg=`fn gustAt(xz: vec2f) -> f32 {
  let dir = normalize(world.wind.xy + vec2f(1e-5, 0.0));
  let adv = xz - dir * world.site.z * max(world.wind.z, 0.5) * 0.9;
  return smoothstep(0.35, 0.8, noise2(adv / max(FU.wind.z, 1.0) + vec2f(13.7, 4.1))) * FU.wind.y;
}`,Tg=`fn burntAt(p: vec3f, sp: FloraSp) -> vec2f {
  let b = burnAt(p, vec3f(0.0, 1.0, 0.0));
  let regrow = smoothstep(0.2, 1.0, b.age / max(sp.burn.w, 1.0));
  return vec2f(saturate(b.char * sp.burn.x) * (1.0 - regrow), regrow * step(0.02, b.char));
}`,Cg=`fn place(vi: u32, inst: FloraInst, sp: FloraSp) -> Placed {
  var o: Placed;
  let v = decodeVtx(verts[vi * 2u], verts[vi * 2u + 1u]);
  o.v = v;
  let c = cos(inst.yaw);
  let s = sin(inst.yaw);
  let seed = fract(inst.pos.x * 0.1373 + inst.pos.z * 0.0717);
  let hangs = sp.form.y > 0.5;
  let woody = v.part == P_BARK || v.part == P_POT || v.part == P_SOIL;
  let bs = burntAt(inst.pos + vec3f(0.0, select(0.3, -0.3, hangs), 0.0), sp);
  o.burnt = bs.x;
  o.regrow = bs.y;
  var p = v.p;
  if (!woody) {
    let curl = sp.burn.y * bs.x * (0.4 + 0.6 * v.flex);
    p = mix(p, v.pivot, curl * 0.35) - vec3f(0.0, curl * 0.08 * length(p - v.pivot), 0.0);
  }
  p *= 1.0 - sp.burn.z * bs.x * select(1.0, 0.25, woody);
  let k = vec3f(inst.scale, inst.scale * inst.stretch, inst.scale);
  let lp0 = p * k;
  let pv = v.pivot * k;
  let height = max(sp.form.w * inst.scale * inst.stretch, 0.05);
  let wl = rotY(vec3f(world.wind.x, 0.0, world.wind.y), c, -s);
  let speed = world.wind.z * FU.wind.x;
  let gust = gustAt(inst.pos.xz);
  let t = world.site.z;
  let ph = v.phase * 6.2831 + seed * 4.0;
  let swing = sin(t * 1.7 + ph) * 0.6 + sin(t * 2.9 + ph * 1.7) * 0.4;
  let side = vec3f(-wl.z, 0.0, wl.x);
  var off = wl * (v.hf * v.hf) * sp.wind.x * speed * (0.45 + 0.9 * gust) * (0.85 + 0.15 * sin(t * 1.3 + seed * 6.28)) * 0.012 * height;
  off += (wl * (0.55 + 0.45 * gust) + vec3f(0.0, 0.3, 0.0) * swing + side * 0.3 * swing) * v.flex * length(lp0 - pv) * sp.wind.y * speed * 0.03 * (0.5 + 0.5 * swing + 0.6 * gust);
  off += v.n * v.flutter * sp.wind.z * speed * 0.004 * sin(t * 6.2831 * sp.wind.w + ph * 5.0 + lp0.x * 3.0 + lp0.z * 2.3);
  off.y -= dot(off.xz, off.xz) / max(2.0 * height, 0.1);
  if (hangs) { off.z = max(off.z, -0.02); }
  let lp = lp0 + off;
  var wp = inst.pos + rotY(lp, c, s);
  let give = sp.form.x * max(v.hf, v.flex);
  if (give > 0.0) {
    for (var i = 0u; i < 4u; i++) {
      let q = FU.push[i];
      if (q.w <= 0.0) { continue; }
      let d = wp.xz - q.xz;
      let dist = length(d);
      let reach = q.w * (1.0 + 0.5 * v.hf);
      if (dist >= reach) { continue; }
      let fall = 1.0 - dist / reach;
      let atHeight = 1.0 - smoothstep(q.y + 0.3, q.y + 1.6, wp.y);
      let away = normalize(d + vec2f(1e-4, 0.0));
      wp += vec3f(away.x, -0.35, away.y) * fall * fall * atHeight * give * FU.pushK[i] * q.w * 0.6;
    }
  }
  o.wp = wp;
  o.n = normalize(rotY(v.n / k, c, s));
  return o;
}`,Ng=`struct VOut {
  @builtin(position) pos: vec4f,
  @location(0) @interpolate(perspective, centroid) wp: vec3f,
  @location(1) @interpolate(perspective, centroid) n: vec3f,
  @location(2) @interpolate(perspective, centroid) albedo: vec3f,
  @location(3) @interpolate(perspective, centroid) ao: f32,
  @location(4) @interpolate(flat) part: u32,
  @location(5) @interpolate(flat) fade: u32,
  @location(6) @interpolate(flat) look: vec4f,
  @location(7) @interpolate(perspective, centroid) ap: vec4f,
  @location(8) @interpolate(perspective, centroid) ember: f32,
}`,Pg=`fn _weft_orig_vs(vi: u32, ii: u32) -> VOut {
  let vis = visible[ii];
  let inst = instances[vis.x];
  let sp = species[inst.id & 255u];
  let q = place(vi, inst, sp);
  var o: VOut;
  o.pos = frame.viewProj * vec4f(q.wp, 1.0);
  o.wp = q.wp;
  o.n = q.n;
  o.ao = q.v.ao;
  o.part = q.v.part;
  o.fade = vis.y;
  o.look = sp.look;
  o.ap = aerial(q.wp);
  let bloom = unpack4x8unorm(inst.bloom);
  var col = q.v.col;
  let part = q.v.part;
  if (part == P_PETAL || part == P_BRACT) { col *= srgbDecode(bloom.rgb); }
  else if (part != P_POT && part != P_SOIL && part != P_DISC && part != P_FRUIT) { col *= 0.5 + bloom.a; }
  let leafy = part == P_LEAF || part == P_BLADE || part == P_NEEDLE || part == P_FROND || part == P_MASS || part == P_STEM || part == P_PAD;
  if (leafy) { col = mix(col, col * vec3f(1.25, 1.35, 0.7) + vec3f(0.02, 0.03, 0.0), q.regrow * (1.0 - q.regrow) * 3.0); }
  let vb = burnAt(q.wp, q.n);
  let vchar = saturate(vb.char * sp.burn.x) * (1.0 - smoothstep(0.2, 1.0, vb.age / max(sp.burn.w, 1.0)));
  let ch = max(q.burnt, vchar);
  let scorch = mix(vec3f(0.16, 0.09, 0.035), vec3f(0.025, 0.02, 0.018), smoothstep(0.35, 0.9, ch));
  col = mix(col, select(scorch, scorch * 1.6, part == P_POT), smoothstep(0.0, 0.6, ch) * select(1.0, 0.5, part == P_POT));
  let speck = smoothstep(0.6, 0.85, noise2(q.wp.xz * 7.0 + q.wp.y * 5.0) * 0.65 + q.v.rnd * 0.35);
  o.ember = max(burnAt(inst.pos, vec3f(0.0, 1.0, 0.0)).ember * q.burnt, vb.ember) * sp.burn.x * step(0.05, ch) * speck;
  o.albedo = col;
  return o;
}`,Ig=`fn coverMask(pix: vec2f, fade: u32) -> u32 {
  let f = f32(fade & 255u) / 255.0;
  let incoming = (fade & 256u) != 0u;
  let p = vec2u(pix) % vec2u(4u);
  let b = BAYER[p.y * 4u + p.x];
  if (SAMPLES == 1u) { return select(0u, 1u, select((f > 0.5), (f >= 0.5), incoming)); }
  let rot = (p.x * 3u + p.y) % 4u;
  var mask = 0u;
  for (var s = 0u; s < 4u; s++) {
    let u = (f32((s + rot) % 4u) * 16.0 + b + 0.5) / 64.0;
    if (select((u < f), (u >= 1.0 - f), incoming)) { mask |= 1u << s; }
  }
  return mask;
}`,Eg=`fn thinPart(part: u32) -> bool {
  return part == P_BLADE || part == P_LEAF || part == P_PETAL || part == P_BRACT || part == P_FROND || part == P_NEEDLE || part == P_STEM || part == P_PAD;
}`,Og=`@fragment fn fs(i: VOut, @builtin(front_facing) front: bool) -> FOut {
  let mask = coverMask(i.pos.xy, i.fade);
  if (mask == 0u) { discard; }
  var n = normalize(i.n);
  if (!front) { n = -n; }
  let v = normalize(frame.camPos - i.wp);
  let l = world.sunDir;
  let look = i.look;
  let thin = thinPart(i.part);
  let ao = mix(1.0, i.ao, look.z);
  let sunC = sunLight(i.wp);
  var vis: f32;
  if (thin) { vis = sunShadowFast(i.wp, n); } else { vis = sunShadow(i.wp, n); }
  let ndl = saturate((dot(n, l) + look.y) / (1.0 + look.y));
  var c = i.albedo * (sunC * vis * ndl / PI + skyAmbient(n) * ao + outdoorLampsBoth(i.wp, n) / PI);
  if (thin) {
    let back = pow(saturate(dot(-v, l)), 3.0) * look.x * FU.look.y;
    let through = 0.45 + 0.55 * saturate(dot(-n, l));
    c += sunC * vis * i.albedo * (0.6 + 0.4 * i.albedo) * back * through * 0.6;
  }
  if (look.w > 0.0) { c += sunC * vis * ggx(n, v, l, mix(0.75, 0.2, look.w), vec3f(0.04)) * look.w * ao; }
  let graze = 1.0 - saturate(abs(dot(n, v)));
  c += skyAmbient(reflect(-v, n)) * (0.05 + 0.3 * graze * graze * graze) * mix(0.6, 1.0, ao);
  c *= FU.look.x;
  c = c * i.ap.a + i.ap.rgb;
  c += vec3f(1.0, 0.32, 0.06) * i.ember * (0.65 + 0.35 * sin(world.site.z * 9.0 + i.wp.x * 3.1 + i.wp.z * 2.3)) / world.exposure;
  return FOut(vec4f(c, 1.0), mask);
}`,Rg=`fn _weft_orig_vsShadow(vi: u32, ii: u32) -> SOut {
  let vis = visible[ii];
  let inst = instances[vis.x];
  let q = place(vi, inst, species[inst.id & 255u]);
  var o: SOut;
  o.pos = frame.viewProj * vec4f(q.wp, 1.0);
  o.fade = vis.y;
  return o;
}`,Ug=`@fragment fn fsShadow(i: SOut) {
  let f = f32(i.fade & 255u) / 255.0;
  let p = vec2u(i.pos.xy) % vec2u(4u);
  let u = (BAYER[p.y * 4u + p.x] + 0.5) / 16.0;
  if (select((u >= f), (u < 1.0 - f), (i.fade & 256u) != 0u)) { discard; }
}`,Pr=ce({id:"worlds/eric-ember-havens/havens/flora/flora.wgsl",label:"flora",code:ls+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(2) var samp_linear: sampler;
@group(0) @binding(5) var samp_shadow: sampler_comparison;
`+kg+`
@group(0) @binding(1) var<uniform> world: World;
@group(3) @binding(0) var transmittanceLut: texture_2d<f32>;
@group(3) @binding(3) var aerialLut: texture_3d<f32>;
@group(3) @binding(4) var shadowMap: texture_depth_2d_array;
@group(3) @binding(5) var<storage, read> skyIrradiance: array<vec4f, 4>;
@group(3) @binding(7) var terrainShadow: texture_2d_array<f32>;
@group(3) @binding(10) var auroraDome: texture_2d<f32>;
const PI = 3.14159265359;
const TERRAIN_LEVELS = 5;
const R_BOTTOM = 6360.0;
const R_TOP = 6460.0;
const AP_MAX_KM = 128.0;
fn altitudeKm(p: vec3f) -> f32 { return world.site.x + p.y * 0.001; }
`+Xe+`
`+tt+`
`+Jt+`
const MOON_TINT = vec3f(0.46, 0.66, 1.55);
fn keyTint() -> vec3f { return mix(vec3f(1.0), MOON_TINT, world.moon.z); }
`+en+`
`+bt+`
`+Ot+`
`+Rt+`
`+Ut+`
`+Li+`
`+nn+`
`+Sn+`
`+An+`
`+Va+`
`+Ga+`
`+Ln+`
fn levelUv(i: i32, xz: vec2f) -> vec2f {
  let L = world.terrainLevels[i];
  return (xz - L.zw + L.x) / (2.0 * L.x);
}
`+wt+`
`+sn+`
`+an+`
`+rn+`
`+kn+`
`+os+`
`+Tn+`
struct CloudSky {
  e1: vec4f,
  e2: vec4f,
  map: vec4f,
  dome: vec4f,
}
@group(3) @binding(8) var cloudShadowTex: texture_2d<f32>;
@group(3) @binding(9) var<uniform> cloudSky: CloudSky;
`+on+`
`+ln+`
`+Ft+`
struct WeatherU {
  _p0: vec4f,
  _p1: vec4f,
  flashC: vec4f,
  flashL: vec4f,
  fall: vec4f,
}
@group(3) @binding(11) var<uniform> weatherU: WeatherU;
`+Dt+`
`+cn+`
const P_BARK = 0u;
const P_STEM = 1u;
const P_BLADE = 2u;
const P_LEAF = 3u;
const P_PETAL = 4u;
const P_DISC = 5u;
const P_BRACT = 6u;
const P_NEEDLE = 7u;
const P_FROND = 8u;
const P_PAD = 9u;
const P_FRUIT = 10u;
const P_POT = 11u;
const P_SOIL = 12u;
const P_MASS = 13u;
struct FloraSp {
  wind: vec4f,
  look: vec4f,
  burn: vec4f,
  lod: vec4f,
  form: vec4f,
  buckets: vec4u,
}
struct FloraInst { pos: vec3f, yaw: f32, scale: f32, stretch: f32, id: u32, bloom: u32 }
struct FloraU {
  push: array<vec4f, 4>,
  pushK: vec4f,
  look: vec4f,
  wind: vec4f,
}
`+zg+`
`+Mg+`
`+Sg+`
`+Ag+`
@group(2) @binding(0) var<uniform> FU: FloraU;
@group(2) @binding(1) var<storage, read> species: array<FloraSp>;
@group(2) @binding(2) var<storage, read> instances: array<FloraInst>;
@group(2) @binding(3) var<storage, read> visible: array<vec2u>;
@group(2) @binding(4) var<storage, read> verts: array<vec4u>;
struct Burn { char: f32, ember: f32, age: f32 }
fn burnAt(p: vec3f, n: vec3f) -> Burn { return Burn(0.0, 0.0, 1e9); }
fn rotY(v: vec3f, c: f32, s: f32) -> vec3f { return vec3f(c * v.x + s * v.z, v.y, -s * v.x + c * v.z); }
`+Lg+`
`+Tg+`
struct Placed { wp: vec3f, n: vec3f, v: Vtx, burnt: f32, regrow: f32 }
`+Cg+`
`+Ng+`
`+Pg+`
override SAMPLES: u32 = 4u;
const BAYER = array<f32, 16>(0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
`+Ig+`
`+Eg+`
struct FOut { @location(0) color: vec4f, @builtin(sample_mask) mask: u32 }
`+Og+`
struct SOut { @builtin(position) pos: vec4f, @location(0) @interpolate(flat) fade: u32 }
`+Rg+`
`+Ug+`
override WEFT_INST_BIAS: f32 = 0.0;
`+Et+`
`+Bs+`
`+Ui,files:["worlds/eric-ember-havens/havens/flora/flora.wgsl","worlds/eric-ember-havens/havens/world/world.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-ember-havens/havens/world/cloudsky.wgsl","worlds/eric-ember-havens/havens/weather/weather.wgsl","worlds/eric-ember-havens/havens/flora/floradata.wgsl"],runs:[1,2,4,11,2,29,14,2,34,15,1,9,35,1,31,36,1,33,37,1,36,39,1,39,40,1,42,43,1,46,45,1,49,46,1,51,47,1,54,50,1,60,51,1,72,60,1,83,62,1,87,70,1,97,75,1,105,77,1,109,81,1,115,85,1,124,95,1,137,105,1,149,112,1,157,117,1,190,143,1,290,148,1,299,155,1,307,159,1,312,162,1,317,163,1,320,174,1,333,190,1,351,195,1,358,203,1,367,211,1,378,215,1,384,220,1,452,223,1,456,239,1,500,265,1,528,270,1,546,276,1,565,289,3,9,297,3,19,302,3,25,306,3,32,312,3,39,316,3,44,318,3,47,321,4,10,329,4,19,334,4,25,339,5,5,353,5,20,358,5,26,359,5,28,361,5,34,362,5,36,367,5,43,368,5,46,384,5,63,397,0,13,402,0,26,404,0,30,405,0,34,410,0,41,415,0,47,416,0,50,425,0,62,434,0,73,438,0,79,448,0,90,449,0,92,451,0,96,471,0,121,483,0,134,497,0,150,502,0,156,504,0,159,509,0,165,514,0,174,530,0,191,533,0,195,545,0,208,547,0,211,550,0,215,554,0,220,555,0,223,559,0,228,562,0,234,578,0,251],reflect:{structs:{Frame:ve,World:Pe,CloudSky:Ie,WeatherU:Ee,FloraSp:Vl,FloraInst:Gl,FloraU:jl,Vtx:Kl,Burn:yg,Placed:wg,VOut:bg,FOut:_g,SOut:{name:"SOut",size:32,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"fade",offset:16,size:4,type:"u32"}]}},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},world:{name:"world",group:0,binding:1,kind:"uniform",type:"World",struct:"World"},cloudSky:{name:"cloudSky",group:3,binding:9,kind:"uniform",type:"CloudSky",struct:"CloudSky"},weatherU:{name:"weatherU",group:3,binding:11,kind:"uniform",type:"WeatherU",struct:"WeatherU"},FU:{name:"FU",group:2,binding:0,kind:"uniform",type:"FloraU",struct:"FloraU"},skyIrradiance:{name:"skyIrradiance",group:3,binding:5,kind:"storage",type:"array<vec4f,4>",elem:"vec4f",access:"read"},species:{name:"species",group:2,binding:1,kind:"storage",type:"array<FloraSp,0>",elemStruct:"FloraSp",access:"read"},instances:{name:"instances",group:2,binding:2,kind:"storage",type:"array<FloraInst,0>",elemStruct:"FloraInst",access:"read"},visible:{name:"visible",group:2,binding:3,kind:"storage",type:"array<vec2u,0>",elem:"vec2u",access:"read"},verts:{name:"verts",group:2,binding:4,kind:"storage",type:"array<vec4u,0>",elem:"vec4u",access:"read"},transmittanceLut:{name:"transmittanceLut",group:3,binding:0,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},multiScatLut:{name:"multiScatLut",group:3,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},skyViewLut:{name:"skyViewLut",group:3,binding:2,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},aerialLut:{name:"aerialLut",group:3,binding:3,kind:"texture",type:"texture_3d<f32>",texture:{dim:"3d",sample:"float",multisampled:!1}},shadowMap:{name:"shadowMap",group:3,binding:4,kind:"texture",type:"texture_depth_2d_array",texture:{dim:"2d-array",sample:"depth",multisampled:!1}},heights:{name:"heights",group:3,binding:6,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},terrainShadow:{name:"terrainShadow",group:3,binding:7,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},auroraDome:{name:"auroraDome",group:3,binding:10,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},cloudShadowTex:{name:"cloudShadowTex",group:3,binding:8,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs",stage:"vertex",resources:["visible","instances","species","verts","world","FU","frame","aerialLut","samp_linear"],overrides:["WEFT_INST_BIAS"]},{name:"vsShadow",stage:"vertex",resources:["visible","instances","species","verts","world","FU","frame"],overrides:["WEFT_INST_BIAS"]},{name:"fs",stage:"fragment",resources:["frame","world","transmittanceLut","samp_linear","cloudSky","weatherU","cloudShadowTex","shadowMap","samp_shadow","terrainShadow","skyIrradiance","auroraDome","FU"],overrides:["SAMPLES"],targets:1,targetLocations:[0]},{name:"fsShadow",stage:"fragment",resources:[],overrides:[],targets:0}],overrides:{SAMPLES:{type:"u32"},WEFT_INST_BIAS:{type:"f32"}}}}),Fg=`struct FloraU {
  _p0: array<vec4f, 4>,
  _p1: vec4f,
  look: vec4f,
  _p3: vec4f,
  counts: vec4f,
  clearing: vec4f,
}`,Dg=`@compute @workgroup_size(64) fn reset(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= u32(FU.counts.y)) { return; }
  atomicStore(&args[id.x * 5u + 1u], 0u);
}`,Wg=`fn inView(c: vec3f, r: f32) -> bool {
  let m = frame.viewProj;
  let r0 = vec4f(m[0][0], m[1][0], m[2][0], m[3][0]);
  let r1 = vec4f(m[0][1], m[1][1], m[2][1], m[3][1]);
  let r2 = vec4f(m[0][2], m[1][2], m[2][2], m[3][2]);
  let r3 = vec4f(m[0][3], m[1][3], m[2][3], m[3][3]);
  var planes = array<vec4f, 5>(r3 + r0, r3 - r0, r3 + r1, r3 - r1, r3 - r2);
  for (var k = 0; k < 5; k++) {
    let pl = planes[k];
    if (dot(pl.xyz, c) + pl.w < -r * length(pl.xyz)) { return false; }
  }
  return true;
}`,Hg=`fn emit(b: u32, i: u32, share: f32, incoming: bool) {
  let slot = atomicAdd(&args[b * 5u + 1u], 1u);
  let base = atomicLoad(&args[b * 5u + 4u]);
  visible[base + slot] = vec2u(i, u32(saturate(share) * 255.0 + 0.5) | select(0u, 256u, incoming));
}`,qg=`@compute @workgroup_size(64) fn cull(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x;
  if (i >= u32(FU.counts.x)) { return; }
  let inst = instances[i];
  let sp = species[inst.id & 255u];
  let variant = (inst.id >> 8u) & 255u;
  let h = sp.form.w * inst.scale * inst.stretch;
  if (FU.clearing.z > 0.0 && h > FU.clearing.w && distance(inst.pos.xz, FU.clearing.xy) < FU.clearing.z) { return; }
  let c = inst.pos + vec3f(0.0, select(0.5, -0.5, sp.form.y > 0.5) * h, 0.0);
  let r = max(sp.form.z * inst.scale, h * 0.55) + 0.5;
  let d = distance(c, frame.camPos) / max(FU.look.z, 0.05);
  if (d >= sp.lod.z) { return; }
  if (d > 30.0 && !inView(c, r)) { return; }
  var lod = 0u;
  if (d >= sp.lod.x) { lod = 1u; }
  if (d >= sp.lod.y) { lod = 2u; }
  let end = select(select(sp.lod.z, sp.lod.y, lod == 1u), sp.lod.x, lod == 0u);
  let f = saturate((end - d) / max(end * sp.lod.w, 0.5));
  let b = sp.buckets.x + variant * 3u;
  emit(b + lod, i, f, false);
  if (f < 1.0 && lod < 2u) { emit(b + lod + 1u, i, 1.0 - f, true); }
}`,ui=ce({id:"worlds/eric-ember-havens/havens/flora/floracull.wgsl",label:"floracull",code:vi+`
@group(0) @binding(0) var<uniform> frame: Frame;
struct FloraSp {
  wind: vec4f,
  look: vec4f,
  burn: vec4f,
  lod: vec4f,
  form: vec4f,
  buckets: vec4u,
}
struct FloraInst { pos: vec3f, yaw: f32, scale: f32, stretch: f32, id: u32, bloom: u32 }
`+Fg+`
@group(2) @binding(0) var<uniform> FU: FloraU;
@group(2) @binding(1) var<storage, read> species: array<FloraSp>;
@group(2) @binding(2) var<storage, read> instances: array<FloraInst>;
@group(2) @binding(3) var<storage, read_write> visible: array<vec2u>;
@group(2) @binding(4) var<storage, read_write> args: array<atomic<u32>>;
`+Dg+`
`+Wg+`
`+Hg+`
`+qg,files:["worlds/eric-ember-havens/havens/flora/floracull.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-ember-havens/havens/flora/floradata.wgsl"],runs:[1,1,4,10,1,29,12,2,20,17,2,26,18,2,28,20,2,34,21,2,36,29,0,10,34,0,16,38,0,22,51,0,36,56,0,42,63,0,50,68,0,56,73,0,62],reflect:{structs:{Frame:ve,FloraSp:Vl,FloraInst:Gl,FloraU:jl,Vtx:Kl},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},FU:{name:"FU",group:2,binding:0,kind:"uniform",type:"FloraU",struct:"FloraU"},species:{name:"species",group:2,binding:1,kind:"storage",type:"array<FloraSp,0>",elemStruct:"FloraSp",access:"read"},instances:{name:"instances",group:2,binding:2,kind:"storage",type:"array<FloraInst,0>",elemStruct:"FloraInst",access:"read"},visible:{name:"visible",group:2,binding:3,kind:"storage",type:"array<vec2u,0>",elem:"vec2u",access:"read_write"},args:{name:"args",group:2,binding:4,kind:"storage",type:"array<atomic<u32>,0>",elem:"atomic<u32>",access:"read_write"},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"reset",stage:"compute",resources:["FU","args"],overrides:[],workgroupSize:[64,1,1]},{name:"cull",stage:"compute",resources:["FU","instances","species","frame","args","visible"],overrides:[],workgroupSize:[64,1,1]}],overrides:{}}});class Bg{u;settings={brightness:1,translucency:1,quality:1,wind:1,gustiness:.7,gustSize:16,shadowCascades:2,dissolve:!0};clearing=null;verts;index;table;instances;visible;args;items;live;casting;count;buckets;constructor(e,n,t){this.buckets=n.buckets,this.live=n.live,this.casting=n.casting,this.count=t,this.verts=e.storage({label:"flora.verts",data:n.verts,usage:["storage"]}),this.index=e.storage({label:"flora.index",data:n.indices,usage:["index"]}),this.table=e.storage({label:"flora.species",data:n.species,usage:["storage"]}),this.instances=e.storage({label:"flora.instances",data:n.instances,usage:["storage"]}),this.visible=e.storage({label:"flora.visible",size:n.room*8,usage:["storage"]}),this.args=e.storage({label:"flora.args",data:n.args,usage:["storage","indirect","copy-dst"]}),this.u=e.uniforms(Pr.structs.FloraU,"flora");const s={FU:this.u,species:this.table,instances:this.instances,visible:this.visible,args:this.args};this.items=[e.compute(ui,{label:"flora.reset",entry:"reset",threads:[this.buckets],bind:s}),e.compute(ui,{label:"flora.cull",entry:"cull",threads:[Math.max(1,this.count)],bind:s})],this.update([]),console.log(`[flora] ${n.vertices} vertices, ${n.triangles} triangles, ${this.count} plants in ${this.live.length} draws`)}passes(){return this.items}draw(e,n=4){e.draw(Pr,{label:"flora",vertex:"vs",fragment:"fs",cull:"none",constants:{SAMPLES:n},bind:{FU:this.u,species:this.table,instances:this.instances,visible:this.visible,verts:this.verts},encode:t=>{t.setIndexBuffer(this.index.gpu,"uint32");for(const s of this.live)t.drawIndexedIndirect(this.args.gpu,s*20)}})}drawShadows(e){e.forEach((n,t)=>n.draw(Pr,{label:`${n.label}.flora`,vertex:"vsShadow",fragment:"fsShadow",cull:"none",bind:{FU:this.u,species:this.table,instances:this.instances,visible:this.visible,verts:this.verts},enabled:()=>t<this.settings.shadowCascades,encode:s=>{s.setIndexBuffer(this.index.gpu,"uint32");for(const r of this.casting)s.drawIndexedIndirect(this.args.gpu,r*20)}}))}update(e){const n=this.settings,t=[0,1,2,3].map(s=>e[s]?[...e[s].at,e[s].radius]:[0,0,0,0]);this.u.set({push:t,pushK:[0,1,2,3].map(s=>e[s]?.strength??1),look:[n.brightness,n.translucency,n.quality,n.dissolve?0:1],clearing:this.clearing?[this.clearing.x,this.clearing.z,this.clearing.radius,this.clearing.height]:[0,0,0,0],wind:[n.wind,n.gustiness,n.gustSize,0],counts:[this.count,this.buckets,0,0]})}}const $g={name:"VOut",size:32,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"p",offset:16,size:12,type:"vec3f"},{name:"d",offset:28,size:4,type:"f32"}]},Vg=`struct World {
  sunDir: vec3f, _p1: f32,
  moonDir: vec3f, _p3: f32,
  _p4: vec4f,
  cascades: array<mat4x4f, 4>,
  splits: vec4f,
  shadowParams: vec4f,
  site: vec4f,
  haze: vec4f,
  terrainLevels: array<vec4f, 5>,
  _p11: vec4f,
  sunTrue: vec4f,
  moon: vec4f,
  night: vec4f,
  _p15: vec4f, _p16: vec4f, _p17: vec4f,
  aurora0: vec4f,
  aurora1: vec4f,
  _p20: vec4f,
  _p21: vec4f,
  _p22: array<vec4f, 16>,
  _p23: vec4f,
  cave: array<vec4f, 8>,
}`,Gg=`@vertex fn vs(@builtin(vertex_index) vi: u32) -> VOut {
  let v = verts[vi];
  var o: VOut;
  o.pos = frame.viewProj * vec4f(v.xyz, 1.0);
  o.p = v.xyz;
  o.d = v.w;
  return o;
}`,jg=`fn lightOn(p: vec3f, n: vec3f) -> vec3f {
  let l = world.sunDir;
  return skyAmbient(n) + sunLight(p) * sunShadow(p, n) * saturate(dot(n, l)) / PI;
}`,Kg=`@fragment fn fs(i: VOut) -> @location(0) vec4f {
  let p = i.p;
  let v = normalize(frame.camPos - p);
  let t = world.site.z;
  if (i.d < 0.0) {
    let down = saturate(-1.0 - i.d);
    let u = (p.x + p.z) * 2.3;
    let s = noise2(vec2f(u, p.y * 0.9 + t * 2.6)) * 0.6 + noise2(vec2f(u * 2.7, p.y * 1.7 + t * 4.1)) * 0.4;
    let streak = smoothstep(0.35, 0.8, s);
    let a = (0.3 + 0.5 * streak) * smoothstep(0.0, 0.08, down) * (1.0 - 0.6 * smoothstep(0.75, 1.0, down));
    let c = FALL * (0.75 + 0.35 * streak) * lightOn(p, vec3f(0.0, 0.6, 0.8)) * 0.9;
    return vec4f(applyAerial(c, p) * a, a);
  }
  let g = vec2f(noise2(p.xz * 1.7 + vec2f(t * 0.6, t * 0.4)), noise2(p.xz * 1.9 - vec2f(t * 0.5, -t * 0.7))) - 0.5;
  let g2 = vec2f(noise2(p.xz * 5.3 + vec2f(t * 1.3, -t * 0.9)), noise2(p.xz * 4.7 - vec2f(-t * 1.1, t * 1.4))) - 0.5;
  let n = normalize(vec3f(g.x * 0.16 + g2.x * 0.08, 1.0, g.y * 0.16 + g2.y * 0.08));
  let nv = saturate(dot(n, v));
  let fres = max(0.02 + 0.98 * pow(1.0 - nv, 5.0), 0.07 + 0.35 * length(g2) + 0.2 * length(g));
  let r = reflect(-v, n);
  let sky = skyRadiance(normalize(vec3f(r.x, max(r.y, 0.02), r.z)));
  let l = world.sunDir;
  let glint = sunLight(p) * sunShadow(p, vec3f(0.0, 1.0, 0.0)) * ggx(n, v, l, 0.08, vec3f(0.02));
  let thick = 1.0 - exp(-max(i.d, 0.05) * 3.0);
  var body = POOL_TEAL * lightOn(p, vec3f(0.0, 1.0, 0.0)) * 0.85;
  let q = p.xz * 1.3;
  let c1 = 1.0 - abs(noise2(q + vec2f(t * 0.35, t * 0.2)) * 2.0 - 1.0);
  let c2 = 1.0 - abs(noise2(q * 1.4 - vec2f(t * 0.25, -t * 0.3) + 3.7) * 2.0 - 1.0);
  let caustic = pow(min(c1, c2), 6.0) * 2.2;
  let sunOn = sunLight(p) * sunShadow(p, vec3f(0.0, 1.0, 0.0)) * saturate(world.sunDir.y) / PI;
  body += sunOn * vec3f(0.55, 0.85, 0.8) * caustic * (1.0 - thick * 0.7);
  let a = saturate(mix(0.3 + 0.55 * thick, 1.0, fres));
  let c = body * (a - fres * a) + sky * fres + glint;
  return vec4f(applyAerial(c, p), a);
}`,Zg=ce({id:"worlds/eric-ember-havens/havens/water/water.wgsl",label:"water",code:ls+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(2) var samp_linear: sampler;
@group(0) @binding(5) var samp_shadow: sampler_comparison;
`+Vg+`
@group(0) @binding(1) var<uniform> world: World;
@group(3) @binding(0) var transmittanceLut: texture_2d<f32>;
@group(3) @binding(2) var skyViewLut: texture_2d<f32>;
@group(3) @binding(3) var aerialLut: texture_3d<f32>;
@group(3) @binding(4) var shadowMap: texture_depth_2d_array;
@group(3) @binding(5) var<storage, read> skyIrradiance: array<vec4f, 4>;
@group(3) @binding(7) var terrainShadow: texture_2d_array<f32>;
@group(3) @binding(10) var auroraDome: texture_2d<f32>;
const PI = 3.14159265359;
const TERRAIN_LEVELS = 5;
const R_BOTTOM = 6360.0;
const R_TOP = 6460.0;
const AP_MAX_KM = 128.0;
fn altitudeKm(p: vec3f) -> f32 { return world.site.x + p.y * 0.001; }
`+Xe+`
`+tt+`
`+Jt+`
const MOON_TINT = vec3f(0.46, 0.66, 1.55);
fn keyTint() -> vec3f { return mix(vec3f(1.0), MOON_TINT, world.moon.z); }
`+en+`
`+bt+`
`+Ot+`
`+Rt+`
`+Ut+`
fn applyAerial(c: vec3f, p: vec3f) -> vec3f {
  let ap = aerial(p);
  return c * ap.a + ap.rgb;
}
`+tn+`
`+zn+`
`+Mn+`
`+is+`
`+nn+`
`+Sn+`
`+An+`
`+Ln+`
fn levelUv(i: i32, xz: vec2f) -> vec2f {
  let L = world.terrainLevels[i];
  return (xz - L.zw + L.x) / (2.0 * L.x);
}
`+wt+`
`+sn+`
`+an+`
`+rn+`
`+kn+`
`+os+`
`+Tn+`
struct CloudSky {
  e1: vec4f,
  e2: vec4f,
  map: vec4f,
  dome: vec4f,
}
@group(3) @binding(8) var cloudShadowTex: texture_2d<f32>;
@group(3) @binding(9) var<uniform> cloudSky: CloudSky;
`+on+`
`+ln+`
`+Ft+`
struct WeatherU {
  _p0: vec4f,
  _p1: vec4f,
  flashC: vec4f,
  flashL: vec4f,
  fall: vec4f,
}
@group(3) @binding(11) var<uniform> weatherU: WeatherU;
`+Dt+`
`+cn+`
@group(2) @binding(0) var<storage, read> verts: array<vec4f>;
struct VOut {
  @builtin(position) pos: vec4f,
  @location(0) p: vec3f,
  @location(1) d: f32,
}
const POOL_TEAL = vec3f(0.078, 0.366, 0.539);
const FALL = vec3f(0.72, 0.86, 0.88);
`+Gg+`
`+jg+`
`+Kg,files:["worlds/eric-ember-havens/havens/water/water.wgsl","worlds/eric-ember-havens/havens/world/world.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","worlds/eric-ember-havens/havens/world/cloudsky.wgsl","worlds/eric-ember-havens/havens/weather/weather.wgsl"],runs:[1,2,4,11,2,29,14,2,34,15,1,9,35,1,31,36,1,33,37,1,36,39,1,39,40,1,41,44,1,46,46,1,49,47,1,51,48,1,54,51,1,60,52,1,72,61,1,83,63,1,87,71,1,97,76,1,105,78,1,109,82,1,115,86,1,124,96,1,137,106,1,149,113,1,157,118,1,234,122,1,241,144,1,265,154,1,277,157,1,283,162,1,290,167,1,299,174,1,307,178,1,312,181,1,317,182,1,320,193,1,358,201,1,367,209,1,378,213,1,384,218,1,452,221,1,456,237,1,500,263,1,528,268,1,546,274,1,565,287,3,9,295,3,19,300,3,25,304,3,32,310,3,39,314,3,44,316,3,47,319,4,10,327,4,19,332,4,25,337,0,8,338,0,10,343,0,17,344,0,19,345,0,21,353,0,31,357,0,36,362,0,42,370,0,51,374,0,56,379,0,63,381,0,66],reflect:{structs:{Frame:ve,World:Pe,CloudSky:Ie,WeatherU:Ee,VOut:$g},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},world:{name:"world",group:0,binding:1,kind:"uniform",type:"World",struct:"World"},cloudSky:{name:"cloudSky",group:3,binding:9,kind:"uniform",type:"CloudSky",struct:"CloudSky"},weatherU:{name:"weatherU",group:3,binding:11,kind:"uniform",type:"WeatherU",struct:"WeatherU"},skyIrradiance:{name:"skyIrradiance",group:3,binding:5,kind:"storage",type:"array<vec4f,4>",elem:"vec4f",access:"read"},verts:{name:"verts",group:2,binding:0,kind:"storage",type:"array<vec4f,0>",elem:"vec4f",access:"read"},transmittanceLut:{name:"transmittanceLut",group:3,binding:0,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},multiScatLut:{name:"multiScatLut",group:3,binding:1,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},skyViewLut:{name:"skyViewLut",group:3,binding:2,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},aerialLut:{name:"aerialLut",group:3,binding:3,kind:"texture",type:"texture_3d<f32>",texture:{dim:"3d",sample:"float",multisampled:!1}},shadowMap:{name:"shadowMap",group:3,binding:4,kind:"texture",type:"texture_depth_2d_array",texture:{dim:"2d-array",sample:"depth",multisampled:!1}},heights:{name:"heights",group:3,binding:6,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},terrainShadow:{name:"terrainShadow",group:3,binding:7,kind:"texture",type:"texture_2d_array<f32>",texture:{dim:"2d-array",sample:"float",multisampled:!1}},auroraDome:{name:"auroraDome",group:3,binding:10,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},cloudShadowTex:{name:"cloudShadowTex",group:3,binding:8,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs",stage:"vertex",resources:["verts","frame"],overrides:[]},{name:"fs",stage:"fragment",resources:["frame","world","skyIrradiance","cloudSky","transmittanceLut","samp_linear","auroraDome","weatherU","cloudShadowTex","shadowMap","samp_shadow","terrainShadow","aerialLut","skyViewLut"],overrides:[],targets:1,targetLocations:[0]}],overrides:{}}});class Yg{verts;count;constructor(e,n){const t=Xg(n);this.count=t.length/4,this.verts=e.storage({label:"water.verts",data:this.count?t:new Float32Array(4),usage:["storage"]})}draw(e){e.draw(Zg,{label:"water",count:this.count,cull:"none",blend:"premultiplied",depthWrite:!1,enabled:()=>this.count>0,bind:{verts:this.verts}})}}function Xg(a){const e=[],n=t=>{for(const s of[0,1,2,0,2,3])e.push(...t[s])};for(const t of a)if(t.kind==="pool"){const s=Wa(t.poly);for(const r of s)e.push(t.poly[r][0],t.level,t.poly[r][1],t.depth)}else if(t.kind==="channel"){const s=t.width/2;for(let r=1;r<t.path.length;r++){const o=t.path[r-1],i=t.path[r],l=Math.hypot(i[0]-o[0],i[1]-o[1]);if(l<.001)continue;const c=-(i[1]-o[1])/l*s,f=(i[0]-o[0])/l*s;n([[o[0]+c,t.level,o[1]+f,t.depth],[i[0]+c,t.level,i[1]+f,t.depth],[i[0]-c,t.level,i[1]-f,t.depth],[o[0]-c,t.level,o[1]-f,t.depth]])}}else n([[t.a[0],t.top,t.a[1],-1],[t.b[0],t.top,t.b[1],-1],[t.b[0],t.bottom,t.b[1],-2],[t.a[0],t.bottom,t.a[1],-2]]);return new Float32Array(e)}let $n=null;function Zl(a){const e=a.city??!0,n=a.lean??Q.phone,t=n?Cl:er,s=typeof navigator<"u"&&navigator.hardwareConcurrency||4,r=e?O0("city"):null,o=O0("haven"),i=ml(t,Math.min(3,Math.max(1,s-3))),l=Promise.all([r??Promise.resolve(null),o]).then(([c,f])=>Ru([...f.part.beds,...c?.part.beds??[]],Math.min(4,Math.max(1,s-2))));return{withCity:e,lean:n,levels:t,city:r,haven:o,catalog:vg(),floors:i,flora:l}}function ov(a={}){$n??=Zl(a)}class iv{constructor(e,n={}){this.kit=e;const t=n.city??!0,s=n.lean??Q.phone;s&&(Q.maxImage=Math.min(Q.maxImage,1024)),this.hostGlobals=e.globals;const r=$n&&$n.withCity===t&&$n.lean===s?$n:Zl(n);$n=null;const{city:o,haven:i,catalog:l}=r,c=this.land=new rp(e,void 0,s?Cl:void 0),f=c.levels===r.levels?r.floors:ml(c.levels),d=this.terrain=fo.create(e,c),u=this.env=new Ld(e,d);u.time.hourSpeed=0,u.time.daySpeed=0,this.unuse();const h=this.samples=Q.msaa;this.hdr=e.texture({label:"haven.hdr",format:"rgba16float",size:"render"}),this.depth=e.texture({label:"haven.depth",format:"depth32float",size:"render",samples:h});const p=h>1?e.texture({label:"haven.hdr.ms",format:"rgba16float",size:"render",samples:h}):null;this.scene=e.pass({label:"haven.scene",color:[p?{target:p,clear:[0,0,0,0],resolve:this.hdr,store:!1}:{target:this.hdr,clear:[0,0,0,0]}],depth:{target:this.depth,clear:0}});const m=this.scene,g=this.order=new sm(m,ic,"opaque"),v=this.post=new nm(e,this.hdr,this.depth,Q.bloomLevels,null);v.motionBlur.allowed=!1,u.clouds.attach(v.fx.overlay,v.fx.sceneZ),g.into("terrain",()=>c.draw(d,m)),u.draw(m,(_,k)=>g.into(_,k));const y=this.arch=new Y3(e,u,m,g),w=d.ready.then(async()=>Fu(d,(await f).carve,!0));let b=Promise.resolve();const x=(_,k)=>_?.then(({part:S})=>{const L=b.then(async()=>(this.parts[k]=P4(y,S,k),await new Promise(T=>setTimeout(T)),{baked:y.add(S,k,s?{rounds:0}:{})}));return b=L,L.then(T=>T.baked)})??Promise.resolve(),M=Promise.all([x(o,"city"),x(i,"haven")]),z=Promise.all([w,l,c.textures]).then(async([,_])=>{const S=await fg(_,{heightAt:(T,P)=>d.heightAt(T,P),slopeAt:(T,P)=>Math.hypot(d.heightAt(T+1,P)-d.heightAt(T-1,P),d.heightAt(T,P+1)-d.heightAt(T,P-1))/2}),L=this.rocks=new xg(e,_,S,{strata:c.layer("sandstone_strata"),flutes:c.layer("cliff_flutes"),sand:c.layer("desert_sand")});g.into("rocks",()=>L.draw(m)),u.shadows.passes.forEach((T,P)=>L.drawShadow(T,P))}),A=r.flora.then(({flora:_,count:k})=>{const S=this.flora=new Bg(e,_,k);S.settings.quality=Q.floraReach,S.settings.shadowCascades=Q.floraShadows,S.settings.dissolve=!1,g.into("flora",()=>S.draw(m,h)),S.drawShadows(u.shadows.passes)});this.built=Promise.all([M,z,A,u.starsLoad]).then(()=>{const _=this.water=new Yg(e,y.parts.flatMap(k=>k.water));g.into("water",()=>_.draw(m))}),this.built.then(()=>u.later()),this.loaded=Promise.all([this.built,u.loaded]).then(()=>{})}land;terrain;env;post;scene;order;arch;hdr;depth;samples;parts={};rocks=null;flora=null;water=null;built;loaded;hostGlobals;heightAt(e,n){return this.terrain.heightAt(e,n)}use(){this.kit.globals!==this.env.world&&this.kit.setGlobals(this.env.world)}unuse(){this.kit.globals!==this.hostGlobals&&this.kit.setGlobals(this.hostGlobals)}time(e,n,t){const s=this.env.time;s.hour=e,s.doy=n,s.year=t}update(e,n=[]){const t=this.kit.camera,s=performance.now();this.kit.mainView.update(!0),this.env.update(e,t);const r=performance.now();this.terrain.select(t);const o=performance.now();this.rocks?.update(t);const i=performance.now();this.flora?.update(n),this.cpu.env=r-s,this.cpu.terrain=o-r,this.cpu.rocks=i-o}cpu={env:0,terrain:0,rocks:0};passes(){return[...this.flora?.passes()??[],...this.arch.passes(),...this.env.passes(),this.scene,...this.post.fx.pre(),...this.post.run()]}layer(e){return this.post.layer(e)}get shows(){return this.post.settings.layer}set shows(e){this.post.settings.layer=e}get exposure(){return this.env.exposure*2**this.post.settings.exposure}film(){const e=this.post.settings,n=this.post.fx.settings,t=this.env.state,s=(l,c,f)=>{const d=Math.max(0,Math.min(1,(f-l)/(c-l)));return d*d*(3-2*d)},r=Math.asin(Math.max(-1,Math.min(1,t.sun.dir[1])))*180/Math.PI,o=this.post.fx.bloomWeight;let i=0;for(let l=0,c=1;l<6;l++,c*=o)i+=c;return{exposure:1,bloomShare:e.bloom,bloomAdd:0,bloomNorm:6/i,bloomWeight:o,bloomEven:1,knee:0,kneeLo:1.1,kneeHi:3.2,glow:e.glow,glowFrom:e.glowFrom,halation:n.halation,warmth:e.warmth,punch:e.punchy,saturation:e.saturation,saturationAfter:1,contrast:e.contrast,toe:0,power:1,vignette:0,vignetteQ:e.vignette,dither:1+e.grain*6,grain:n.grain,grainMids:1,grade:n.grade,split:e.split,rich:e.rich,golden:s(-3,2,r)*(1-s(8,18,r)),dusk:s(-13,-5,r)*(1-s(-3,1,r)),noon:s(25,50,r),night:t.night,cover:this.env.clouds.shownCover*s(-4,4,r)}}after(){this.env.after()}get overlay(){return this.post.fx.overlay}get sceneZ(){return this.post.fx.sceneZ}}export{iv as Haven,rv as MESA,_i as PROFILES,jn as TEMPLE,zi as detected,ov as prepare,av as setAssetRoot,Q as tier};
