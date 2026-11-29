const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/solve-B_xRagw0.js","assets/index-Dt0hVnYn.js","assets/index-hJnuW77h.css","assets/weft-CqVi-hud.js","assets/3a65ed0cbd15-DyAWECiu.js","assets/ce21e3d01949-BzXm4gd_.js","assets/5914dda623ec-CPTtjhK6.js","assets/590aed449e54-DVl_tClP.js","assets/0134ebe961d6-BPyIYE5E.js","assets/index-CHR4iRtQ.js","assets/defineRoom-ho1G5xyy.js","assets/mipgen-Cgko_wvh.js"])))=>i.map(i=>d[i]);
import{m as Pn,i as Ea,n as Ba,r as Ln,t as Da,u as ns,v as js,x as Ls,y as qi,d as $e,_ as Ie,a as Po,h as Na,c as Lo,R as Es,C as Va,W as Ra}from"./weft-CqVi-hud.js";import{cn as ut,co as K,cp as X,cq as Et,cr as Lt,cs as ct,ct as re,cu as ce,av as Ca,cv as Ga,cw as zt,aD as U,cx as Ti,cy as E,cz as N,aB as _t,cA as R,aC as be,cB as ft,cC as w0,cD as Ue,cE as pt,cF as Re,cG as Ha,cH as Ya,cI as Ua,cJ as Ka,cK as rn,cL as $a,_ as Ia,aN as As}from"./index-Dt0hVnYn.js";import{_ as Kn}from"./3a65ed0cbd15-DyAWECiu.js";import{_ as Ao}from"./ce21e3d01949-BzXm4gd_.js";import{_ as $n}from"./5914dda623ec-CPTtjhK6.js";import{_ as ja}from"./590aed449e54-DVl_tClP.js";import{_ as In}from"./0134ebe961d6-BPyIYE5E.js";import{S as Oi,k as Xa,p as Za,B as Ja,P as J,a as Ot,K as Ei,W as Bi,H as Jt,b as it,c as se,d as on,e as Fo,m as Yn,f as Ye,g as Bs,D as n0,M as An,F as is,T as Di,h as Qa,s as tr,i as Fn,j as Sn,l as er,n as sr,C as nr,o as ir,w as or}from"./index-CHR4iRtQ.js";import{M as ar}from"./mipgen-Cgko_wvh.js";const Ni=40,Wn=r=>{const t=Math.max(0,Math.min(1,r));return Math.round((t<=.0031308?t*12.92:1.055*Math.pow(t,1/2.4)-.055)*255)},rr=r=>(Wn(r[0])|Wn(r[1])<<8|Wn(r[2])<<16|Math.round(Math.max(0,Math.min(1,r[3]??1))*255)<<24)>>>0;class cr{f=[];u=[];idx=[];stack=[];m=Pn();nm=Pn();color=[.8,.8,.8,1];mat=0;uvScale=1;get vertexCount(){return this.f.length/8}get indexCount(){return this.idx.length}push(){return this.stack.push(this.m.slice()),this}pop(){return this.m=this.stack.pop()??Pn(),this.updateNormal(),this}updateNormal(){const t=Ea(this.m),e=this.nm;e[0]=t[0],e[1]=t[4],e[2]=t[8],e[4]=t[1],e[5]=t[5],e[6]=t[9],e[8]=t[2],e[9]=t[6],e[10]=t[10]}apply(t){return Ba(this.m,t,this.m),this.updateNormal(),this}translate(t,e,s){return this.apply(Ln([0,0,0,1],[t,e,s],1))}rotate(t,e){return this.apply(Ln(Da(t,e),[0,0,0],1))}rotateY(t){return this.rotate([0,1,0],t)}rotateX(t){return this.rotate([1,0,0],t)}rotateZ(t){return this.rotate([0,0,1],t)}scale(t,e=t,s=t){return this.apply(Ln([0,0,0,1],[0,0,0],[t,e,s]))}setColor(t,e=this.mat){return this.color=[t[0],t[1],t[2],t[3]??1],this.mat=e,this}vertex(t,e,s=[0,0],i=this.color,n=this.mat){const o=this.m,a=this.nm,h=o[0]*t[0]+o[4]*t[1]+o[8]*t[2]+o[12],c=o[1]*t[0]+o[5]*t[1]+o[9]*t[2]+o[13],f=o[2]*t[0]+o[6]*t[1]+o[10]*t[2]+o[14];let l=a[0]*e[0]+a[4]*e[1]+a[8]*e[2],p=a[1]*e[0]+a[5]*e[1]+a[9]*e[2],d=a[2]*e[0]+a[6]*e[1]+a[10]*e[2];const m=Math.hypot(l,p,d)||1;return l/=m,p/=m,d/=m,this.f.push(h,c,f,l,p,d,s[0]*this.uvScale,s[1]*this.uvScale),this.u.push(rr(i),n),this.f.length/8-1}tri(t,e,s){return this.idx.push(t,e,s),this}quad(t,e,s,i,n=1,o=1){const a=ns(js(Ls(e,t),Ls(i,t))),h=this.vertex(t,a,[0,0]),c=this.vertex(e,a,[n,0]),f=this.vertex(s,a,[n,o]),l=this.vertex(i,a,[0,o]);return this.idx.push(h,c,f,h,f,l),this}box(t,e,s){const i=t/2,n=e/2,o=s/2;return this.quad([-i,-n,o],[i,-n,o],[i,n,o],[-i,n,o],t,e),this.quad([i,-n,-o],[-i,-n,-o],[-i,n,-o],[i,n,-o],t,e),this.quad([i,-n,o],[i,-n,-o],[i,n,-o],[i,n,o],s,e),this.quad([-i,-n,-o],[-i,-n,o],[-i,n,o],[-i,n,-o],s,e),this.quad([-i,n,o],[i,n,o],[i,n,-o],[-i,n,-o],t,s),this.quad([-i,-n,-o],[i,-n,-o],[i,-n,o],[-i,-n,o],t,s),this}boxMinMax(t,e){return this.push().translate((t[0]+e[0])/2,(t[1]+e[1])/2,(t[2]+e[2])/2).box(Math.abs(e[0]-t[0]),Math.abs(e[1]-t[1]),Math.abs(e[2]-t[2])),this.pop()}cylinder(t,e,s=16,i=!0,n=t){const o=this.vertexCount;for(let a=0;a<=s;a++){const h=a/s*Math.PI*2,c=Math.cos(h),f=Math.sin(h),l=(t-n)/e,p=ns([c,l,f]);this.vertex([c*t,-e/2,f*t],p,[a/s*Math.PI*2*t,0]),this.vertex([c*n,e/2,f*n],p,[a/s*Math.PI*2*t,e])}for(let a=0;a<s;a++){const h=o+a*2;this.idx.push(h,h+1,h+3,h,h+3,h+2)}if(i)for(const[a,h,c]of[[e/2,n,1],[-e/2,t,-1]]){const f=this.vertex([0,a,0],[0,c,0],[0,0]),l=this.vertexCount;for(let p=0;p<=s;p++){const d=p/s*Math.PI*2;this.vertex([Math.cos(d)*h,a,Math.sin(d)*h],[0,c,0],[Math.cos(d)*h,Math.sin(d)*h])}for(let p=0;p<s;p++)c>0?this.idx.push(f,l+p+1,l+p):this.idx.push(f,l+p,l+p+1)}return this}sphere(t,e=16,s=10){const i=this.vertexCount;for(let n=0;n<=s;n++){const o=n/s,a=o*Math.PI;for(let h=0;h<=e;h++){const c=h/e,f=c*Math.PI*2,l=[Math.sin(a)*Math.cos(f),Math.cos(a),Math.sin(a)*Math.sin(f)];this.vertex([l[0]*t,l[1]*t,l[2]*t],l,[c*Math.PI*2*t,o*Math.PI*t])}}for(let n=0;n<s;n++)for(let o=0;o<e;o++){const a=i+n*(e+1)+o,h=a+e+1;this.idx.push(a,a+1,h,h,a+1,h+1)}return this}lathe(t,e=24){const s=this.vertexCount;for(let n=0;n<=e;n++){const o=n/e*Math.PI*2,a=Math.cos(o),h=Math.sin(o);for(let c=0;c<t.length;c++){const[f,l]=t[c],[p,d]=t[Math.max(0,c-1)],[m,u]=t[Math.min(t.length-1,c+1)],w=m-p,v=u-d,F=ns([a*v,-w,h*v]);this.vertex([a*f,l,h*f],F,[n/e,c/(t.length-1)])}}const i=t.length;for(let n=0;n<e;n++)for(let o=0;o<i-1;o++){const a=s+n*i+o,h=a+i;this.idx.push(a,a+1,h,a+1,h+1,h)}return this}polygon(t){const e=ns(js(Ls(t[1],t[0]),Ls(t[2],t[0]))),s=t.map(i=>this.vertex(i,e,[i[0],i[2]]));for(let i=1;i<s.length-1;i++)this.idx.push(s[0],s[i],s[i+1]);return this}tube(t,e,s=8,i=!1){const n=typeof e=="number"?()=>e:e,o=this.vertexCount,a=t.length;for(let h=0;h<a;h++){const c=t[h],f=t[Math.max(0,h-1)],l=t[Math.min(a-1,h+1)],p=ns(Ls(l,f));let d=Math.abs(p[1])>.9?[1,0,0]:[0,1,0];const m=ns(js(d,p));d=js(p,m);const u=n(a>1?h/(a-1):0);for(let w=0;w<=s;w++){const v=w/s*Math.PI*2,F=[m[0]*Math.cos(v)+d[0]*Math.sin(v),m[1]*Math.cos(v)+d[1]*Math.sin(v),m[2]*Math.cos(v)+d[2]*Math.sin(v)];this.vertex([c[0]+F[0]*u,c[1]+F[1]*u,c[2]+F[2]*u],F,[w/s,h])}}for(let h=0;h<(i?a:a-1);h++){const c=(h+1)%a;for(let f=0;f<s;f++){const l=o+h*(s+1)+f,p=o+c*(s+1)+f;this.idx.push(l,l+1,p,l+1,p+1,p)}}return this}extrudeX(t,e,s,i={}){const n=t.length,o={color:this.color.slice(),mat:this.mat};if(i.caps!==!1){const a=jn(t);for(const[h,c]of[[s,1],[e,-1]]){const f=t.map(([l,p])=>this.vertex([h,p,l],[c,0,0],[l,p]));for(let l=0;l<a.length;l+=3)c>0?this.idx.push(f[a[l]],f[a[l+2]],f[a[l+1]]):this.idx.push(f[a[l]],f[a[l+1]],f[a[l+2]])}}for(let a=0;a<n;a++){const h=i.edge?.(a);if(h&&h.skip)continue;h?.color&&(this.color=[h.color[0],h.color[1],h.color[2],h.color[3]??1]),h?.mat!==void 0&&(this.mat=h.mat);const[c,f]=t[a],[l,p]=t[(a+1)%n];this.quad([s,f,c],[s,p,l],[e,p,l],[e,f,c],Math.hypot(l-c,p-f),s-e),this.color=o.color.slice(),this.mat=o.mat}return this}merge(t){const e=this.vertexCount;for(const s of t.f)this.f.push(s);for(const s of t.u)this.u.push(s);for(const s of t.idx)this.idx.push(s+e);return this}data(t){const e=this.vertexCount,s=new ArrayBuffer(e*Ni),i=new Float32Array(s),n=new Uint32Array(s),o=this.f,a=this.u;for(let f=0;f<e;f++){for(let l=0;l<8;l++)i[f*10+l]=o[f*8+l];n[f*10+8]=a[f*2],n[f*10+9]=a[f*2+1]}const h=new Uint32Array(this.idx),c=t?.separateCoplanar;return c!==!1&&h.length>=6&&qi(i,h,{stride:10,offset:0,vertexCount:e,...typeof c=="object"?c:void 0}),{vertices:s,indices:h}}separateCoplanar(t){return qi(this.f,this.idx,{stride:8,offset:0,vertexCount:this.vertexCount,...t})}upload(t,e="mesh",s){const{vertices:i,indices:n}=this.data(s);return{vertices:t.storage({label:`${e}.v`,data:i,stride:Ni}),indices:t.storage({label:`${e}.i`,data:n,usage:["index","storage","copy-dst"]}),count:n.length,vertexCount:this.vertexCount}}}const So=new ArrayBuffer(4);new Uint32Array(So);new Float32Array(So);function jn(r){const t=r.map((o,a)=>a),e=[],s=(o,a,h)=>(a[0]-o[0])*(h[1]-o[1])-(h[0]-o[0])*(a[1]-o[1]),i=(o,a,h,c)=>s(a,h,o)>=0&&s(h,c,o)>=0&&s(c,a,o)>=0;let n=0;for(;t.length>3&&n++<1e4;){let o=!1;for(let a=0;a<t.length;a++){const h=t[(a+t.length-1)%t.length],c=t[a],f=t[(a+1)%t.length],l=r[h],p=r[c],d=r[f];if(s(l,p,d)<=1e-12)continue;let m=!0;for(const u of t)if(!(u===h||u===c||u===f)&&i(r[u],l,p,d)){m=!1;break}if(m){e.push(h,c,f),t.splice(a,1),o=!0;break}}if(!o)break}return t.length===3&&e.push(t[0],t[1],t[2]),e}const je={name:"Globals",size:272,align:16,fields:[{name:"fire",offset:0,size:16,type:"vec4f"},{name:"fireColor",offset:16,size:16,type:"vec4f"},{name:"moonDir",offset:32,size:16,type:"vec4f"},{name:"moonColor",offset:48,size:16,type:"vec4f"},{name:"ambient",offset:64,size:16,type:"vec4f"},{name:"vp",offset:80,size:16,type:"vec4f"},{name:"shadowVP",offset:96,size:64,type:"mat4x4f"},{name:"waves",offset:160,size:16,type:"vec4f"},{name:"listener",offset:176,size:16,type:"vec4f"},{name:"source",offset:192,size:16,type:"vec4f"},{name:"heat",offset:208,size:16,type:"vec4f"},{name:"pipes",offset:224,size:16,type:"vec4f"},{name:"dial",offset:240,size:16,type:"vec4f"},{name:"quality",offset:256,size:16,type:"vec4f"}]},Xe={name:"Surface",size:64,align:16,fields:[{name:"albedo",offset:0,size:12,type:"vec3f"},{name:"rough",offset:12,size:4,type:"f32"},{name:"metal",offset:16,size:4,type:"f32"},{name:"emit",offset:32,size:12,type:"vec3f"},{name:"ao",offset:44,size:4,type:"f32"},{name:"sheen",offset:48,size:4,type:"f32"},{name:"wrap",offset:52,size:4,type:"f32"}]},lr={name:"MeshVertex",size:40,align:4,fields:[{name:"px",offset:0,size:4,type:"f32"},{name:"py",offset:4,size:4,type:"f32"},{name:"pz",offset:8,size:4,type:"f32"},{name:"nx",offset:12,size:4,type:"f32"},{name:"ny",offset:16,size:4,type:"f32"},{name:"nz",offset:20,size:4,type:"f32"},{name:"u",offset:24,size:4,type:"f32"},{name:"v",offset:28,size:4,type:"f32"},{name:"color",offset:32,size:4,type:"u32"},{name:"mat",offset:36,size:4,type:"u32"}]},hr={name:"VOut",size:64,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"world",offset:16,size:12,type:"vec3f"},{name:"n",offset:32,size:12,type:"vec3f"},{name:"mat",offset:44,size:4,type:"u32"},{name:"uv",offset:48,size:8,type:"vec2f"}]},fr=`struct Globals {
  fire: vec4f,
  fireColor: vec4f,
  moonDir: vec4f,
  moonColor: vec4f,
  ambient: vec4f,
  _p5: vec4f,
  shadowVP: mat4x4f,
  _p7: vec4f,
  _p8: vec4f,
  source: vec4f,
  _p10: vec4f,
  _p11: vec4f,
  dial: vec4f,
}`,Wo=`fn vnoise2(p: vec2f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2f(1.0, 0.0)), u.x), mix(hash12(i + vec2f(0.0, 1.0)), hash12(i + vec2f(1.0, 1.0)), u.x), u.y);
}`,Xn=`fn vnoise3(p: vec3f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  let a = mix(mix(hash13(i), hash13(i + vec3f(1.0, 0.0, 0.0)), u.x), mix(hash13(i + vec3f(0.0, 1.0, 0.0)), hash13(i + vec3f(1.0, 1.0, 0.0)), u.x), u.y);
  let b = mix(mix(hash13(i + vec3f(0.0, 0.0, 1.0)), hash13(i + vec3f(1.0, 0.0, 1.0)), u.x), mix(hash13(i + vec3f(0.0, 1.0, 1.0)), hash13(i + vec3f(1.0, 1.0, 1.0)), u.x), u.y);
  return mix(a, b, u.z);
}`,pr=`fn fbm2(p: vec2f) -> f32 {
  var s = 0.0;
  var a = 0.5;
  var q = p;
  for (var i = 0; i < 4; i++) { s += a * vnoise2(q); q = q * 2.03 + vec2f(1.7, 9.2); a *= 0.5; }
  return s;
}`,Rs=`fn firePos() -> vec3f {
  let t = G.moonColor.w;
  return G.fire.xyz + vec3f(0.06 * sin(t * 7.1), 0.12 + 0.08 * sin(t * 5.3 + 1.0), 0.09 * sin(t * 6.3 + 2.0)) * G.fire.w;
}`,Zn=`fn fireShadow(p: vec3f, n: vec3f) -> f32 {
  let toF = firePos() - p;
  let dist = length(toF);
  let q = p + n * (0.02 + 0.012 * dist) + toF / dist * 0.03;
  let c = G.shadowVP * vec4f(q, 1.0);
  if (c.w <= 0.0) { return 0.0; }
  let ndc = c.xyz / c.w;
  let uv = ndc.xy * vec2f(0.5, -0.5) + 0.5;
  if (any(uv < vec2f(0.0)) || any(uv > vec2f(1.0))) { return 0.0; }
  let cmp = ndc.z * 1.004;
  let texel = 1.5 / vec2f(textureDimensions(shadowMap));
  var s = 0.0;
  for (var j = -1; j <= 1; j++) {
    for (var i = -1; i <= 1; i++) {
      let w = (2.0 - f32(abs(i))) * (2.0 - f32(abs(j))) / 16.0;
      s += textureSampleCompareLevel(shadowMap, samp_shadow, uv + texel * vec2f(f32(i), f32(j)), cmp) * w;
    }
  }
  return s;
}`,pn=`fn windowLight(p: vec3f) -> f32 {
  let d = G.moonDir.xyz;
  if (d.x <= 0.01 || p.x >= HALF_W) { return 0.0; }
  let t = (HALF_W - p.x) / d.x;
  let q = p + d * t;
  if (q.y < WIN_SILL || q.y > WIN_HEAD + 0.9) { return 0.0; }
  var lit = 0.0;
  var wz = WIN_Z;
  for (var i = 0; i < 5; i++) {
    let dz = q.z - wz[i];
    if (abs(dz) > WIN_W * 0.5) { continue; }
    let soft = 0.02 + t * 0.012;
    let ez = smoothstep(WIN_W * 0.5, WIN_W * 0.5 - soft, abs(dz));
    let archC = WIN_HEAD - WIN_W * 0.5;
    var ey = smoothstep(WIN_SILL, WIN_SILL + soft, q.y);
    if (q.y > archC) { ey *= smoothstep(WIN_W * 0.5, WIN_W * 0.5 - soft, length(vec2f(dz, q.y - archC))); }
    let mz = abs(fract(dz / (WIN_W / 3.0) + 0.5) - 0.5) * (WIN_W / 3.0);
    let my = abs(fract((q.y - WIN_SILL) / 1.4) - 0.5) * 1.4;
    let bars = smoothstep(0.03, 0.03 + soft, mz) * smoothstep(0.025, 0.025 + soft, my);
    lit = max(lit, ez * ey * bars);
  }
  return lit;
}`,Jn=`fn specLobe(n: vec3f, h: vec3f, rough: f32) -> f32 {
  let a = max(0.02, rough * rough);
  let power = 2.0 / (a * a) - 2.0;
  return (power + 2.0) / (8.0 * PI) * pow(max(dot(n, h), 0.0), power);
}`,Qn=`fn lightOne(s: Surface, n: vec3f, v: vec3f, l: vec3f, radiance: vec3f) -> vec3f {
  let ndl = dot(n, l);
  let w = s.wrap;
  let diff = sat((ndl + w) / (1.0 + w)) / PI;
  let h = normalize(l + v);
  let f0 = mix(vec3f(0.04), s.albedo, s.metal);
  let F = fresnel(f0, dot(h, v));
  let spec = specLobe(n, h, s.rough) * F * sat(ndl);
  let kd = (1.0 - s.metal) * (1.0 - F);
  let sheen = s.sheen * pow(1.0 - sat(dot(n, v)), 3.0) * sat(ndl + 0.3) * 0.4;
  return radiance * (kd * s.albedo * diff * PI + spec * PI + s.albedo * sheen);
}`,ti=`fn shade(s: Surface, p: vec3f, nIn: vec3f) -> vec3f {
  let v = normalize(frame.camPos - p);
  var n = nIn;
  if (dot(n, v) < -0.2) { n = -n; }
  var col = s.emit;
  let fp = firePos();
  let toF = fp - p;
  let d2 = dot(toF, toF);
  let lF = toF * inverseSqrt(d2);
  let fire = G.fireColor.rgb / (d2 + 0.25) * fireShadow(p, n);
  col += lightOne(s, n, v, lF, fire);
  var sz = SCONCE_Z;
  let t = G.moonColor.w;
  for (var i = 0; i < 12; i++) {
    let side = select(-1.0, 1.0, i >= 6);
    let lp = vec3f(side * SCONCE_X, SCONCE_Y + 0.22, sz[i % 6]);
    let toL = lp - p;
    let ld2 = dot(toL, toL);
    if (ld2 > 400.0) { continue; }
    let fl = 0.9 + 0.1 * sin(t * (6.0 + f32(i)) + f32(i) * 2.3);
    let rad = vec3f(1.0, 0.55, 0.24) * 0.8 * fl / (ld2 + 0.2) * smoothstep(400.0, 120.0, ld2);
    col += lightOne(s, n, v, toL * inverseSqrt(ld2), rad);
  }
  {
    let lp = vec3f(-6.6 + 0.32, 1.42, 2.4 - 0.36);
    let toL = lp - p;
    let ld2 = dot(toL, toL);
    let down = sat(dot(-toL * inverseSqrt(ld2), vec3f(0.0, -0.55, 0.83)) * 1.6 - 0.1);
    col += lightOne(s, n, v, toL * inverseSqrt(ld2), vec3f(1.0, 0.72, 0.42) * 0.22 * down / (ld2 + 0.04));
  }
  let wl = windowLight(p);
  if (wl > 0.0) { col += lightOne(s, n, v, G.moonDir.xyz, G.moonColor.rgb * wl); }
  let up = n.y * 0.5 + 0.5;
  let cool = vec3f(0.05, 0.07, 0.12) * (0.4 + 0.6 * smoothstep(-6.0, HALF_W, p.x));
  let warm = G.fireColor.rgb * 0.0022 * (1.0 + 2.0 * exp(-length(p - G.fire.xyz) * 0.12));
  let fill = (G.ambient.rgb + mix(warm, cool * 0.6, up * 0.5)) * s.ao;
  col += fill * s.albedo * (1.0 - s.metal * 0.6);
  let r = reflect(-v, n);
  let envR = mix(vec3f(0.035, 0.028, 0.03), vec3f(0.04, 0.05, 0.07), sat(r.y * 0.5 + 0.5)) + G.fireColor.rgb * 0.004 * sat(-r.x);
  let f0 = mix(vec3f(0.04), s.albedo, s.metal);
  col += envR * fresnel(f0, dot(n, v)) * (1.0 - s.rough) * s.ao;
  return col;
}`,dr=`struct MeshVertex {
  px: f32, py: f32, pz: f32,
  nx: f32, ny: f32, nz: f32,
  u: f32, v: f32,
  color: u32,
  mat: u32,
}`,ur=`struct VOut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
  @location(1) n: vec3f,
  @location(2) @interpolate(flat) mat: u32,
  @location(3) uv: vec2f,
}`,mr=`@vertex fn vs(@builtin(vertex_index) vi: u32) -> VOut {
  let v = verts[vi];
  var o: VOut;
  o.world = meshPos(v);
  o.n = meshNormal(v);
  o.mat = v.mat;
  o.uv = meshUV(v);
  o.pos = clipAt(o.world);
  return o;
}`,wr=`@vertex fn vsShadow(@builtin(vertex_index) vi: u32) -> @builtin(position) vec4f {
  let v = verts[vi];
  if (v.mat == 7u || v.mat == 10u || v.mat == 0u || v.mat == 11u || v.mat == 6u) { return vec4f(0.0, 0.0, -2.0, 1.0); }
  return clipAt(meshPos(v));
}`,br=`fn floorSurface(p: vec3f) -> Surface {
  let q = vec2f(p.x + p.z, p.z - p.x) * 0.70710678;
  let w = 0.1;
  let cell = floor(q / vec2f(0.6, 0.6));
  let f = q - cell * 0.6;
  let course = (i32(cell.x) + i32(cell.y)) & 1;
  let u = select(f.y, f.x, course == 0);
  let along = select(f.x, f.y, course == 0);
  let plank = floor(u / w);
  let id = vec3f(cell, plank + f32(course) * 17.0);
  let shade = hash13(id);
  let grainCoord = vec2f(along * 3.0, (u - plank * w) * 40.0 + shade * 9.0);
  let grain = fbm2(grainCoord * vec2f(1.0, 0.3) + shade * 31.0);
  var col = oakColor(0.25 + 0.55 * shade) * (0.75 + 0.45 * grain);
  let seamU = min(u - plank * w, w - (u - plank * w));
  let seamA = min(along, 0.6 - along);
  let seam = smoothstep(0.0, 0.0025, min(seamU, seamA));
  col *= 0.55 + 0.45 * seam;
  var s = surface(col, mix(0.55, 0.3, seam) + 0.15 * grain);
  s.rough += 0.12 * exp(-p.x * p.x * 0.02);
  let r = length(p.xz - G.source.xz);
  var ring = 0.0;
  for (var k = 0; k < 6; k++) {
    let rk = exp2(f32(k));
    ring = max(ring, 1.0 - smoothstep(0.012, 0.022, abs(r - rk)));
  }
  if (ring > 0.0) {
    s.albedo = mix(s.albedo, vec3f(0.95, 0.72, 0.36), ring);
    s.metal = ring;
    s.rough = mix(s.rough, 0.25, ring);
  }
  let edge = min(HALF_W - abs(p.x), HALF_L - abs(p.z));
  s.ao = 0.55 + 0.45 * smoothstep(0.0, 1.2, edge);
  return s;
}`,vr=`fn plasterSurface(p: vec3f, n: vec3f) -> Surface {
  let q = select(p.zy, p.xy, abs(n.z) > 0.5);
  let mottle = fbm2(q * 1.3) * 0.5 + fbm2(q * 7.0) * 0.15;
  var s = surface(vec3f(0.56, 0.47, 0.38) * (0.85 + 0.3 * mottle), 0.85);
  s.ao = 0.75 + 0.25 * smoothstep(0.0, 2.5, p.y) * smoothstep(0.0, 1.5, SPRING - p.y + 0.5);
  return s;
}`,xr=`fn stoneSurface(p: vec3f, n: vec3f) -> Surface {
  let h = select(select(p.x, p.z, abs(n.x) > 0.5), p.x, abs(n.z) > 0.5);
  let rowi = floor(p.y / 0.34);
  let bw = 0.62 + 0.18 * hash11(rowi * 7.3);
  let u = h / bw + rowi * 0.5;
  let blk = floor(u);
  let fu = fract(u);
  let fv = fract(p.y / 0.34);
  let joint = smoothstep(0.0, 0.025, min(min(fu, 1.0 - fu) * bw, min(fv, 1.0 - fv) * 0.34));
  let tone = hash12(vec2f(blk, rowi));
  var col = mix(vec3f(0.42, 0.33, 0.24), vec3f(0.58, 0.47, 0.34), tone) * (0.82 + 0.3 * fbm2(vec2f(h, p.y) * 6.0));
  col = mix(vec3f(0.17, 0.15, 0.13), col, 0.3 + 0.7 * joint);
  let overOpen = exp(-pow((p.z - HEARTH_Z) / (OPEN_W * 0.6), 2.0)) * smoothstep(OPEN_H - 0.3, OPEN_H + 0.1, p.y) * exp(-(p.y - OPEN_H) * 0.9);
  col *= 1.0 - 0.75 * sat(overOpen * (0.7 + 0.6 * fbm2(vec2f(p.z * 3.0, p.y * 2.0))));
  var s = surface(col, 0.8 - 0.1 * joint);
  s.ao = 0.7 + 0.3 * joint;
  return s;
}`,gr=`fn walnutSurface(p: vec3f, n: vec3f, light: f32) -> Surface {
  let q = select(select(p.xz, p.zy, abs(n.x) > 0.5), p.xy, abs(n.z) > 0.5);
  let grain = fbm2(vec2f(q.x * 2.0, q.y * 30.0)) * 0.6 + fbm2(q * 9.0) * 0.4;
  let base = mix(vec3f(0.11, 0.06, 0.035), vec3f(0.3, 0.17, 0.09), light);
  return surface(base * (0.7 + 0.6 * grain), 0.42 - 0.1 * grain);
}`,yr=`fn rugSurface(p: vec3f) -> Surface {
  let q = (p.xz - vec2f(-6.2, 2.6)) / vec2f(3.6, 4.2);
  let edge = 1.0 - max(abs(q.x), abs(q.y));
  let field = vec3f(0.32, 0.05, 0.05);
  let indigo = vec3f(0.04, 0.05, 0.16);
  let gold = vec3f(0.62, 0.42, 0.14);
  var col = field;
  let r = length(q * vec2f(1.0, 1.25));
  let med = smoothstep(0.42, 0.4, r) * (0.6 + 0.4 * sin(atan2(q.y, q.x) * 8.0 + r * 20.0));
  col = mix(col, indigo, smoothstep(0.42, 0.41, r));
  col = mix(col, gold, med * smoothstep(0.42, 0.2, r) * 0.6);
  col = mix(col, gold, (1.0 - smoothstep(0.0, 0.01, abs(r - 0.42))));
  col = mix(col, indigo, smoothstep(0.13, 0.12, edge) * smoothstep(0.03, 0.04, edge));
  col = mix(col, gold, (1.0 - smoothstep(0.0, 0.008, abs(edge - 0.125))) + (1.0 - smoothstep(0.0, 0.006, abs(edge - 0.04))));
  let motif = step(0.5, fract((q.x + q.y) * 18.0)) * smoothstep(0.12, 0.11, edge) * smoothstep(0.04, 0.05, edge);
  col = mix(col, field * 1.4, motif * 0.5);
  col *= 0.8 + 0.35 * vnoise2(p.xz * 160.0) + 0.1 * fbm2(p.xz * 9.0);
  var s = surface(col, 0.95);
  s.sheen = 0.8;
  s.wrap = 0.2;
  return s;
}`,Mr=`fn windowRadiance(p: vec3f) -> vec3f {
  let v = normalize(p - frame.camPos);
  let t = G.moonColor.w;
  var col: vec3f;
  let md = G.moonDir.xyz;
  if (v.y < -0.02) {
    let dist = (2.0 - 0.0) / max(-v.y, 0.02);
    let g = p.xz + v.xz * dist;
    let drift = fbm2(g * 0.08) * 0.6 + fbm2(g * 0.6) * 0.15;
    col = vec3f(0.06, 0.09, 0.16) * (0.65 + 0.5 * drift) * (1.0 + 2.0 * pow(sat(dot(reflect(v, vec3f(0.0, 1.0, 0.0)), md)), 6.0));
    let h = -v.y;
    col = mix(col, vec3f(0.012, 0.016, 0.022), smoothstep(0.03, 0.015, h) * (0.6 + 0.4 * vnoise2(vec2f(atan2(v.z, v.x) * 60.0, 0.0))));
  } else {
    let alt = v.y;
    col = mix(vec3f(0.025, 0.04, 0.085), vec3f(0.004, 0.007, 0.02), sat(alt * 1.6));
    let ang = atan2(v.z, v.x);
    let pines = 0.03 + 0.05 * pow(abs(sin(ang * 23.0 + sin(ang * 7.0) * 2.0)), 6.0) * vnoise2(vec2f(ang * 40.0, 1.0));
    col = mix(col, vec3f(0.01, 0.013, 0.02), smoothstep(pines, pines - 0.006, alt));
    let mc = dot(v, md);
    col += vec3f(0.18, 0.22, 0.3) * pow(sat(mc), 60.0) * 0.6 + vec3f(0.05, 0.07, 0.12) * pow(sat(mc), 6.0);
    col += vec3f(2.6, 2.7, 2.9) * smoothstep(0.99955, 0.99975, mc);
    let sp = floor(v.xy / max(0.0001, 1.0 - abs(v.z) * 0.0) * 260.0);
    let star = step(0.9965, hash12(sp + floor(v.zz * 260.0)));
    col += vec3f(0.6, 0.65, 0.8) * star * (0.5 + 0.5 * sin(t * 3.0 + hash12(sp) * 40.0)) * smoothstep(0.05, 0.2, alt);
  }
  var snow = 0.0;
  for (var k = 0; k < 3; k++) {
    let depth = 2.0 + f32(k) * 3.5;
    let q = p.zy + v.zy / max(v.x, 0.05) * depth;
    let cell = vec2f(q.x * (6.0 - f32(k)), q.y * (6.0 - f32(k)) + t * (0.9 - f32(k) * 0.2));
    let id = floor(cell);
    let off = hash22(id) * 0.8 + 0.1;
    let sway = vec2f(sin(t * 0.9 + id.y * 1.7) * 0.15, 0.0);
    let d = length(fract(cell) - off - sway);
    snow += smoothstep(0.08 - f32(k) * 0.015, 0.0, d) * step(0.55, hash12(id + 7.0)) * (0.8 - f32(k) * 0.2);
  }
  col += vec3f(0.22, 0.25, 0.32) * snow;
  return col;
}`,kr=`fn windowDz(p: vec3f) -> f32 {
  var dzMin = 100.0;
  var wz = WIN_Z;
  for (var i = 0; i < 5; i++) {
    if (abs(p.z - wz[i]) < abs(dzMin)) { dzMin = p.z - wz[i]; }
  }
  return dzMin;
}`,_r=`fn windowInside(p: vec3f) -> bool {
  let dz = windowDz(p);
  let archC = WIN_HEAD - WIN_W * 0.5;
  return !(p.y > archC && length(vec2f(dz, p.y - archC)) > WIN_W * 0.5);
}`,zr=`fn windowSurface(p: vec3f, n: vec3f) -> Surface {
  let dz = windowDz(p);
  let mz = abs(fract(dz / (WIN_W / 3.0) + 0.5) - 0.5) * (WIN_W / 3.0);
  let my = abs(fract((p.y - WIN_SILL) / 1.4) - 0.5) * 1.4;
  let bar = 1.0 - smoothstep(0.022, 0.03, min(mz, my));
  let paneU = vec2f(fract(dz / (WIN_W / 3.0) + 0.5), fract((p.y - WIN_SILL) / 1.4));
  let edge = min(min(paneU.x, 1.0 - paneU.x), min(paneU.y, 1.0 - paneU.y));
  let fern = fbm2(vec2f(dz, p.y) * 14.0) * 0.7 + fbm2(vec2f(dz, p.y) * 46.0) * 0.3;
  let frost = sat(G.moonDir.w * 1.25) * smoothstep(0.02 + 0.34 * G.moonDir.w * fern, 0.0, edge - 0.02) ;
  var night = windowRadiance(p);
  night *= 0.9 + 0.1 * vnoise2(vec2f(dz, p.y) * 3.0);
  let frostCol = vec3f(0.16, 0.2, 0.27) * (0.6 + 0.5 * fern) + night * 0.4;
  var s = surface(vec3f(0.05, 0.04, 0.03), 0.6);
  s.emit = mix(mix(night, frostCol, sat(frost)), vec3f(0.0), bar);
  s.albedo = mix(vec3f(0.0), vec3f(0.08, 0.05, 0.03), bar) + vec3f(0.5, 0.55, 0.6) * sat(frost) * 0.3;
  s.rough = mix(0.08, 0.7, max(bar, frost));
  return s;
}`,Pr=`fn vaultSurface(p: vec3f) -> Surface {
  let base = vec3f(0.035, 0.05, 0.09) * (0.8 + 0.4 * fbm2(p.xz * 0.6));
  var s = surface(base, 0.85);
  let r = length(vec2f(p.x - HEARTH_FRONT, p.z - HEARTH_Z));
  let ringPhase = fract(r / 2.2);
  let ring = 1.0 - smoothstep(0.0, 0.018, abs(ringPhase - 0.5) * 2.2 * 0.5 - 0.0);
  let fade = exp(-r * 0.035);
  let leaf = ring * fade * smoothstep(SPRING, SPRING + 1.0, p.y);
  let st = step(0.993, hash12(floor(p.xz * 3.0))) * smoothstep(SPRING + 0.5, CROWN, p.y);
  let gold = max(leaf * 0.85, st);
  s.albedo = mix(s.albedo, vec3f(0.8, 0.58, 0.25), gold);
  s.metal = gold;
  s.rough = mix(0.85, 0.35, gold);
  return s;
}`,Lr=`fn dialSurface(p: vec3f) -> Surface {
  let c = vec3f(-2.3, 1.14, 5.4) + vec3f(sin(0.6), cos(0.6), 0.0) * 0.028;
  let ex = vec3f(cos(0.6), -sin(0.6), 0.0);
  let ez = vec3f(0.0, 0.0, 1.0);
  let q = vec2f(dot(p - c, -ez), dot(p - c, -ex));
  let r = length(q);
  let a = atan2(q.x, q.y);
  let u = (a + 2.356) / 4.712;
  var col = vec3f(0.78, 0.72, 0.6);
  let band = smoothstep(0.17, 0.172, r) * smoothstep(0.215, 0.212, r) * step(0.0, u) * step(u, 1.0);
  let scale = mix(vec3f(0.08, 0.25, 0.8), vec3f(0.9, 0.18, 0.04), sat(u));
  col = mix(col, scale, band);
  let tick = 1.0 - smoothstep(0.0, 0.006, abs(fract(u * 7.0 + 0.5) - 0.5) / 7.0 * 4.712 * r);
  col = mix(col, vec3f(0.05), tick * smoothstep(0.14, 0.145, r) * smoothstep(0.17, 0.165, r) * step(-0.01, u) * step(u, 1.01));
  let na = -2.356 + G.dial.x * 4.712;
  let nd = vec2f(sin(na), cos(na));
  let along = dot(q, nd);
  let across = abs(q.x * nd.y - q.y * nd.x);
  let needle = (1.0 - smoothstep(0.004, 0.007, across - (0.01 - along * 0.04) * 0.3)) * step(-0.03, along) * step(along, 0.2);
  col = mix(col, vec3f(0.6, 0.05, 0.02), needle);
  col = mix(col, vec3f(0.85, 0.65, 0.3), 1.0 - smoothstep(0.012, 0.016, r));
  var s = surface(col, 0.45);
  s.emit = scale * band * 0.12;
  return s;
}`,Ar=`@fragment fn fs(i: VOut) -> @location(0) vec4f {
  let p = i.world;
  let n = normalize(i.n);
  let tint = vec3f(1.0);
  var s: Surface;
  var keep = true;
  switch (i.mat) {
    case 0u: { s = floorSurface(p); }
    case 1u: { s = plasterSurface(p, n); }
    case 2u: { s = stoneSurface(p, n); }
    case 3u: { s = walnutSurface(p, n, 0.35); }
    case 4u: {
      s = surface(vec3f(0.012, 0.011, 0.012), 0.12);
      s.ao = 0.9;
    }
    case 5u: {
      s = surface(vec3f(0.9, 0.66, 0.32), 0.28);
      s.metal = 1.0;
    }
    case 6u: { s = rugSurface(p); }
    case 7u: { s = windowSurface(p, n); keep = windowInside(p); }
    case 8u: {
      s = surface(vec3f(0.03, 0.025, 0.022) * (0.7 + 0.6 * fbm2(p.yz * 5.0)), 0.95);
      let bed = smoothstep(0.2, 0.08, p.y) * (0.5 + 0.5 * fbm2(p.xz * 9.0 + vec2f(0.0, G.moonColor.w * 0.3)));
      s.emit = G.fireColor.rgb * 0.012 * bed * bed * G.fire.w;
    }
    case 9u: { s = dialSurface(p); }
    case 21u: {
      s = surface(vec3f(0.9, 0.66, 0.32), 0.3);
      s.metal = 1.0;
      if (n.y < -0.3) { s.emit = vec3f(1.1, 0.75, 0.4); }
    }
    case 10u: {
      s = surface(vec3f(0.0), 1.0);
      s.emit = vec3f(6.0, 2.6, 0.8) * (0.85 + 0.15 * sin(G.moonColor.w * 11.0 + p.z * 40.0));
    }
    case 11u: { s = vaultSurface(p); }
    case 12u: {
      s = surface(vec3f(0.05, 0.045, 0.04), 0.55);
      s.metal = 0.7;
    }
    case 13u: {
      let strings = 1.0 - smoothstep(0.0, 0.0012, abs(fract(p.x * 90.0) - 0.5) / 90.0);
      s = surface(mix(vec3f(0.62, 0.42, 0.12), vec3f(0.85, 0.85, 0.82), strings), mix(0.35, 0.2, strings));
      s.metal = 1.0;
      s.ao = 0.75;
    }
    case 14u: {
      s = surface(vec3f(0.2, 0.025, 0.035) * (0.8 + 0.3 * vnoise2(p.xz * 200.0)), 0.9);
      s.sheen = 1.0;
      s.wrap = 0.3;
    }
    case 15u: {
      let bark = vnoise3(p * vec3f(12.0, 12.0, 4.0));
      let crack = smoothstep(0.38, 0.5, bark) * smoothstep(0.62, 0.5, bark);
      s = surface(vec3f(0.04, 0.03, 0.025) * (0.6 + bark), 0.9);
      let pulse = 0.6 + 0.4 * vnoise3(p * 6.0 + vec3f(0.0, G.moonColor.w * 0.7, 0.0));
      s.emit = vec3f(3.2, 0.9, 0.18) * crack * pulse * G.fire.w;
    }
    case 16u: {
      let y01 = (p.y - (1.18 + 0.3 - 0.31)) / 0.62;
      let filled = step(y01, G.dial.y);
      let spirit = mix(vec3f(0.05, 0.2, 0.9), vec3f(0.95, 0.08, 0.04), G.dial.y);
      s = surface(mix(vec3f(0.6, 0.62, 0.65), spirit, filled), 0.08);
      s.emit = spirit * filled * 0.35;
    }
    case 17u: { s = walnutSurface(p, n, 1.0); s.albedo = s.albedo * vec3f(1.5, 1.35, 1.1); }
    case 18u: {
      let id = floor(p.z * 28.0);
      let h = hash11(id * 1.37);
      var colors = array<vec3f, 5>(vec3f(0.25, 0.04, 0.04), vec3f(0.05, 0.12, 0.08), vec3f(0.06, 0.06, 0.16), vec3f(0.3, 0.22, 0.1), vec3f(0.12, 0.08, 0.05));
      var c = colors[u32(h * 4.99)];
      let band = step(0.92, fract(p.y * 7.0 + h));
      c = mix(c, vec3f(0.7, 0.5, 0.2), band * 0.7);
      s = surface(c * (0.7 + 0.5 * hash11(id)), 0.75);
      s.ao = 0.5 + 0.5 * smoothstep(0.0, 0.02, abs(fract(p.z * 28.0) - 0.5));
    }
    case 19u: {
      s = surface(vec3f(0.85, 0.8, 0.7), 0.6);
      s.wrap = 0.6;
    }
    case 20u: {
      let q = vec2f(p.x * 40.0, p.y * 40.0);
      let staff = floor(q.y / 2.2);
      let inStaff = fract(q.y / 2.2);
      let lineY = fract(inStaff * 8.0);
      let onLines = step(0.18, inStaff) * step(inStaff, 0.75);
      let line = (1.0 - smoothstep(0.0, 0.12, abs(lineY - 0.5))) * onLines;
      let cell = vec2f(floor(q.x * 1.6), staff);
      let head = hash12(cell);
      let hy = 0.2 + 0.5 * hash12(cell + 3.1);
      let hc = vec2f(fract(q.x * 1.6) - 0.5, (inStaff - hy) * 6.0);
      let note = (1.0 - smoothstep(0.25, 0.32, length(hc))) * step(0.45, head);
      let ink = max(line * 0.75, note);
      s = surface(vec3f(0.86, 0.82, 0.72) * (1.0 - 0.85 * ink), 0.85);
    }
    default: { s = surface(vec3f(0.5), 0.6); }
  }
  if (!keep) {
    s = plasterSurface(p, n);
  }
  let col = shade(s, p, n) * tint;
  return vec4f(col, 1.0);
}`,qn=$e({id:"worlds/eric-resonance-hall/shaders/hall.wgsl",label:"hall",code:Kn+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(5) var samp_shadow: sampler_comparison;
fn fromEye(p: vec3f) -> vec3f { return (p - frame.camPos) - frame.camLo; }
fn clipAt(p: vec3f) -> vec4f { return frame.viewProjRel * vec4f(fromEye(p), 1.0); }
`+fr+`
@group(1) @binding(0) var<uniform> G: Globals;
@group(1) @binding(1) var shadowMap: texture_depth_2d;
const HALF_W = 13.0;
const HALF_L = 38.5;
const SPRING = 8.0;
const CROWN = 12.5;
const HEARTH_Z = -1.2;
const HEARTH_FRONT = -12.1;
const OPEN_W = 2.6;
const OPEN_H = 1.7;
const WIN_W = 3.4;
const WIN_SILL = 1.3;
const WIN_HEAD = 7.0;
const WIN_Z = array<f32, 5>(-27.0, -13.5, 0.0, 13.5, 27.0);
const PI = 3.14159265;
const SCONCE_Z = array<f32, 6>(-33.75, -20.25, -6.75, 6.75, 20.25, 33.75);
const SCONCE_X = 12.55;
const SCONCE_Y = 3.4;
fn hash11(p: f32) -> f32 { return fract(sin(p * 127.1) * 43758.5453); }
`+Ao+`
`+$n+`
`+ja+`
`+Wo+`
`+Xn+`
`+pr+`
fn sat(x: f32) -> f32 { return clamp(x, 0.0, 1.0); }
`+Rs+`
`+Zn+`
`+pn+`
struct Surface {
  albedo: vec3f,
  rough: f32,
  metal: f32,
  emit: vec3f,
  ao: f32,
  sheen: f32,
  wrap: f32,
}
fn surface(albedo: vec3f, rough: f32) -> Surface {
  return Surface(albedo, rough, 0.0, vec3f(0.0), 1.0, 0.0, 0.0);
}
`+Jn+`
fn fresnel(f0: vec3f, c: f32) -> vec3f { return f0 + (1.0 - f0) * pow(1.0 - sat(c), 5.0); }
`+Qn+`
`+ti+`
`+dr+`
fn meshPos(v: MeshVertex) -> vec3f { return vec3f(v.px, v.py, v.pz); }
fn meshNormal(v: MeshVertex) -> vec3f { return vec3f(v.nx, v.ny, v.nz); }
fn meshUV(v: MeshVertex) -> vec2f { return vec2f(v.u, v.v); }
@group(2) @binding(0) var<storage, read> verts: array<MeshVertex>;
`+ur+`
`+mr+`
`+wr+`
fn oakColor(t: f32) -> vec3f { return mix(vec3f(0.30, 0.17, 0.08), vec3f(0.52, 0.32, 0.16), t); }
`+br+`
`+vr+`
`+xr+`
`+gr+`
`+yr+`
`+Mr+`
`+kr+`
`+_r+`
`+zr+`
`+Pr+`
`+Lr+`
`+Ar,files:["worlds/eric-resonance-hall/shaders/hall.wgsl","worlds/eric-resonance-hall/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/mesh.wgsl"],runs:[1,2,4,17,2,22,21,2,29,23,2,34,24,2,38,25,2,41,26,1,7,40,1,22,43,1,27,56,1,41,59,1,46,96,1,95,97,1,100,101,1,105,121,1,128,132,1,140,134,1,143,137,1,147,144,1,156,153,1,166,156,1,171,162,1,179,171,1,189,174,1,194,179,1,200,185,1,207,197,1,220,204,1,228,206,1,231,211,1,237,217,3,2,227,0,9,228,0,11,235,0,19,245,0,30,247,0,33,250,0,38,251,0,41,253,0,44,265,0,57,270,0,63,271,0,65,282,0,77,286,0,82,293,0,91,305,0,104,307,0,107,311,0,112,317,0,120,329,0,133,333,0,138,339,0,146,345,0,153,349,0,158,352,0,162,354,0,165,364,0,176,378,0,192,386,0,201,391,0,207,393,0,210,397,0,215,401,0,220,409,0,230,417,0,239,424,0,248,425,0,250,428,0,254,431,0,258,436,0,264,438,0,267,449,0,279,461,0,292,471,0,303,477,0,310,491,0,325,502,0,337,509,0,345,517,0,354,531,0,369,548,0,387],reflect:{structs:{Frame:Ie,Globals:je,Surface:Xe,MeshVertex:lr,VOut:hr},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},verts:{name:"verts",group:2,binding:0,kind:"storage",type:"array<MeshVertex,0>",elemStruct:"MeshVertex",access:"read"},shadowMap:{name:"shadowMap",group:1,binding:1,kind:"texture",type:"texture_depth_2d",texture:{dim:"2d",sample:"depth",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs",stage:"vertex",resources:["verts","frame"],overrides:[]},{name:"vsShadow",stage:"vertex",resources:["verts","frame"],overrides:[]},{name:"fs",stage:"fragment",resources:["G","frame","shadowMap","samp_shadow"],overrides:[],targets:1,targetLocations:[0]}],overrides:{}}}),Fr={name:"KOut",size:64,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"world",offset:16,size:12,type:"vec3f"},{name:"n",offset:32,size:12,type:"vec3f"},{name:"black",offset:44,size:4,type:"u32"},{name:"local",offset:48,size:12,type:"vec3f"}]},qo=`struct Globals {
  fire: vec4f,
  fireColor: vec4f,
  moonDir: vec4f,
  moonColor: vec4f,
  ambient: vec4f,
  _p5: vec4f,
  shadowVP: mat4x4f,
}`,Sr=`struct KOut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
  @location(1) n: vec3f,
  @location(2) @interpolate(flat) black: u32,
  @location(3) local: vec3f,
}`,Wr=`fn whitesBelow(n: u32) -> f32 {
  var below = array<u32, 12>(0u, 1u, 1u, 2u, 2u, 3u, 4u, 4u, 5u, 5u, 6u, 6u);
  return f32((n / 12u) * 7u + below[n % 12u]) - 12.0;
}`,qr=`fn _weft_orig_vs(vi: u32, ii: u32) -> KOut {
  let note = 21u + ii;
  let black = isBlack(note);
  let j = whitesBelow(note);
  var x0: f32; var x1: f32; var y0: f32; var y1: f32; var z0: f32; var z1: f32;
  if (black) {
    var offs = array<f32, 12>(0.0, -0.0022, 0.0, 0.0022, 0.0, 0.0, -0.0028, 0.0, 0.0, 0.0, 0.0028, 0.0);
    let cx = LEFT + j * WW + offs[note % 12u];
    x0 = cx - 0.0068; x1 = cx + 0.0068;
    y0 = KEY_TOP - 0.004; y1 = KEY_TOP + 0.0125;
    z0 = -0.16; z1 = -0.053;
  } else {
    x0 = LEFT + j * WW + 0.0005; x1 = LEFT + (j + 1.0) * WW - 0.0005;
    y0 = KEY_TOP - 0.022; y1 = KEY_TOP;
    z0 = -0.16; z1 = 0.0;
  }
  let face = (vi % 36u) / 6u;
  let corner = vi % 6u;
  let u = f32((26u >> corner) & 1u);
  let v = f32((52u >> corner) & 1u);
  let axisN = face / 2u;
  let hi = (face & 1u) == 1u;
  var c: vec3f;
  var nl: vec3f;
  let s = select(0.0, 1.0, hi);
  if (axisN == 0u) { c = vec3f(s, u, v); nl = vec3f(select(-1.0, 1.0, hi), 0.0, 0.0); }
  else if (axisN == 1u) { c = vec3f(u, s, v); nl = vec3f(0.0, select(-1.0, 1.0, hi), 0.0); }
  else { c = vec3f(u, v, s); nl = vec3f(0.0, 0.0, select(-1.0, 1.0, hi)); }
  var local = vec3f(mix(x0, x1, c.x), mix(y0, y1, c.y), mix(z0, z1, c.z));
  if (black && c.y > 0.5) { local.x = mix(local.x, (x0 + x1) * 0.5, 0.18); }
  let press = keys[ii];
  let ang = press * 0.0105 / 0.4;
  let pivot = vec2f(0.72, -0.4);
  let yz = vec2f(local.y, local.z) - pivot;
  let ca = cos(ang); let sa = sin(ang);
  let rot = vec2f(yz.x * ca - yz.y * sa, yz.x * sa + yz.y * ca);
  local = vec3f(local.x, rot.x + pivot.x, rot.y + pivot.y);
  let nr = vec2f(nl.y * ca - nl.z * sa, nl.y * sa + nl.z * ca);
  var o: KOut;
  o.world = vec3f(PX + local.x, local.y, PZ + local.z);
  o.n = vec3f(nl.x, nr.x, nr.y);
  o.black = select(0u, 1u, black);
  o.local = vec3f(c.x, c.y, c.z);
  o.pos = clipAt(o.world);
  return o;
}`,Tr=`@fragment fn fs(i: KOut) -> @location(0) vec4f {
  var s: Surface;
  if (i.black == 1u) {
    s = surface(vec3f(0.018, 0.016, 0.016), 0.28);
  } else {
    let grain = vnoise2(vec2f(i.world.x * 900.0, i.world.z * 60.0));
    s = surface(vec3f(0.78, 0.74, 0.64) * (0.94 + 0.08 * grain), 0.32);
    s.wrap = 0.15;
  }
  let side = min(i.local.x, 1.0 - i.local.x);
  s.ao = select(0.55 + 0.45 * smoothstep(0.0, 0.25, side), 1.0, abs(i.n.y) < 0.5);
  return vec4f(shade(s, i.world, normalize(i.n)), 1.0);
}`,Or="@vertex fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> KOut { var _wo = _weft_orig_vs(vi, ii); _wo.pos = _weft_ibias(_wo.pos, ii); return _wo; }",Er=$e({id:"worlds/eric-resonance-hall/shaders/keys.wgsl",label:"keys",code:Kn+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(5) var samp_shadow: sampler_comparison;
fn fromEye(p: vec3f) -> vec3f { return (p - frame.camPos) - frame.camLo; }
fn clipAt(p: vec3f) -> vec4f { return frame.viewProjRel * vec4f(fromEye(p), 1.0); }
`+qo+`
@group(1) @binding(0) var<uniform> G: Globals;
@group(1) @binding(1) var shadowMap: texture_depth_2d;
const HALF_W = 13.0;
const WIN_W = 3.4;
const WIN_SILL = 1.3;
const WIN_HEAD = 7.0;
const WIN_Z = array<f32, 5>(-27.0, -13.5, 0.0, 13.5, 27.0);
const PI = 3.14159265;
const SCONCE_Z = array<f32, 6>(-33.75, -20.25, -6.75, 6.75, 20.25, 33.75);
const SCONCE_X = 12.55;
const SCONCE_Y = 3.4;
`+Ao+`
`+Wo+`
fn sat(x: f32) -> f32 { return clamp(x, 0.0, 1.0); }
`+Rs+`
`+Zn+`
`+pn+`
struct Surface {
  albedo: vec3f,
  rough: f32,
  metal: f32,
  emit: vec3f,
  ao: f32,
  sheen: f32,
  wrap: f32,
}
fn surface(albedo: vec3f, rough: f32) -> Surface {
  return Surface(albedo, rough, 0.0, vec3f(0.0), 1.0, 0.0, 0.0);
}
`+Jn+`
fn fresnel(f0: vec3f, c: f32) -> vec3f { return f0 + (1.0 - f0) * pow(1.0 - sat(c), 5.0); }
`+Qn+`
`+ti+`
@group(2) @binding(0) var<storage, read> keys: array<f32>;
override PX: f32 = -6.6;
override PZ: f32 = 2.4;
override KEY_TOP: f32 = 0.74;
const WW = 0.0235;
const LEFT = -26.0 * 0.0235;
`+Sr+`
fn isBlack(n: u32) -> bool {
  let pc = n % 12u;
  return pc == 1u || pc == 3u || pc == 6u || pc == 8u || pc == 10u;
}
`+Wr+`
`+qr+`
`+Tr+`
override WEFT_INST_BIAS: f32 = 0.0;
`+In+`
`+Or,files:["worlds/eric-resonance-hall/shaders/keys.wgsl","worlds/eric-resonance-hall/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl"],runs:[1,2,4,17,2,22,21,2,29,23,2,34,24,2,38,25,2,41,26,1,7,34,1,22,37,1,27,38,1,35,43,1,41,46,1,47,51,1,62,57,1,95,58,1,100,62,1,105,82,1,128,93,1,140,95,1,143,98,1,147,105,1,156,114,1,166,117,1,171,123,1,179,132,1,189,135,1,194,140,1,200,146,1,207,158,1,220,165,1,228,167,1,231,172,1,237,178,0,6,179,0,8,184,0,14,191,0,22,195,0,27,199,0,32,203,0,37,228,0,63,229,0,65,245,0,82,250,0,88,254,0,93,258,0,98],reflect:{structs:{Frame:Ie,Globals:je,Surface:Xe,KOut:Fr},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},keys:{name:"keys",group:2,binding:0,kind:"storage",type:"array<f32,0>",elem:"f32",access:"read"},shadowMap:{name:"shadowMap",group:1,binding:1,kind:"texture",type:"texture_depth_2d",texture:{dim:"2d",sample:"depth",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs",stage:"vertex",resources:["keys","frame"],overrides:["WEFT_INST_BIAS","KEY_TOP","PX","PZ"]},{name:"fs",stage:"fragment",resources:["frame","G","shadowMap","samp_shadow"],overrides:[],targets:1,targetLocations:[0]}],overrides:{PX:{type:"f32"},PZ:{type:"f32"},KEY_TOP:{type:"f32"},WEFT_INST_BIAS:{type:"f32"}}}}),Br={name:"FOut",size:32,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"world",offset:16,size:12,type:"vec3f"}]},Dr={name:"EOut",size:48,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"uv",offset:16,size:8,type:"vec2f"},{name:"glow",offset:32,size:12,type:"vec3f"}]},Nr=`struct Frame {
  _p0: mat4x4f,
  _p1: mat4x4f,
  proj: mat4x4f,
  _p3: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f, _p8: f32,
  _p9: vec3f, _p10: f32,
  _p11: vec3f, _p12: f32,
  _p13: vec3f, frame: u32,
  res: vec2f, _p16: vec2f,
  _p17: vec2f, _p18: f32, _p19: f32,
  _p20: vec4f,
  _p21: vec4f,
  viewProjRel: mat4x4f,
  _p23: mat4x4f,
  _p24: mat4x4f,
  camLo: vec3f,
}`,Vr=`fn fbm3(p: vec3f) -> f32 {
  var s = 0.0;
  var a = 0.5;
  var q = p;
  for (var i = 0; i < 4; i++) { s += a * vnoise3(q); q = q * 2.02 + vec3f(1.7, 9.2, 4.1); a *= 0.5; }
  return s;
}`,ei=`fn ign(px: vec2f) -> f32 {
  let p = px + f32(frame.frame % 64u) * 5.588238;
  return fract(52.9829189 * fract(dot(p, vec2f(0.06711056, 0.00583715))));
}`,Rr=`@vertex fn vsFlames(@builtin(vertex_index) vi: u32) -> FOut {
  let face = vi / 6u;
  let corner = vi % 6u;
  let u = f32((26u >> corner) & 1u);
  let v = f32((52u >> corner) & 1u);
  let axisN = face / 2u;
  let s = f32(face & 1u);
  var c: vec3f;
  if (axisN == 0u) { c = vec3f(s, u, v); } else if (axisN == 1u) { c = vec3f(u, s, v); } else { c = vec3f(u, v, s); }
  var o: FOut;
  o.world = mix(BOX_LO, BOX_HI, c);
  o.pos = clipAt(o.world);
  return o;
}`,Cr=`fn flameColor(h: f32) -> vec3f {
  let a = vec3f(1.0, 0.18, 0.02);
  let b = vec3f(1.0, 0.5, 0.08);
  let c = vec3f(1.0, 0.82, 0.42);
  let d = vec3f(1.0, 0.96, 0.85);
  return select(select(mix(c, d, (h - 0.66) * 3.0), mix(b, c, (h - 0.33) * 3.0), h < 0.66), mix(a, b, h * 3.0), h < 0.33);
}`,Gr=`fn flameDensity(p: vec3f, t: f32, size: f32) -> vec2f {
  let base = 0.26;
  let H = 0.55 + 0.75 * size;
  let y = (p.y - base) / H;
  if (y < 0.0 || y > 1.2) { return vec2f(0.0); }
  let q = vec3f(p.x * 3.2, p.y * 1.6 - t * 2.4, p.z * 2.4);
  let n = fbm3(q + vec3f(0.0, 0.0, t * 0.3)) ;
  let n2 = vnoise3(q * 2.7 + vec3f(3.1, -t * 1.5, 0.0));
  let zc = (p.z - HEARTH_Z) / (0.75 + 0.25 * size);
  let xc = (p.x - (HEARTH_FRONT - 0.42)) / (0.22 + 0.06 * size);
  let wid = (1.0 - y * 0.85) * (0.9 + 0.5 * n);
  let r = length(vec2f(xc * 1.0, zc * 0.85));
  let tongue = sat(wid - r * (0.55 + 0.6 * y)) * sat(1.0 - y * (0.9 + 0.5 * n2));
  let d = tongue * smoothstep(0.0, 0.08, y) * (0.7 + 0.8 * n);
  let heat = sat(d * 1.6 * (1.0 - y * 0.7));
  return vec2f(d, heat);
}`,Hr=`@fragment fn fsFlames(i: FOut) -> @location(0) vec4f {
  let size = G.fire.w;
  let ro = frame.camPos;
  let rd = normalize(i.world - ro);
  let inv = 1.0 / rd;
  let t0 = (BOX_LO - ro) * inv;
  let t1 = (BOX_HI - ro) * inv;
  let tn = max(max(min(t0.x, t1.x), min(t0.y, t1.y)), min(t0.z, t1.z));
  let tf = min(min(max(t0.x, t1.x), max(t0.y, t1.y)), max(t0.z, t1.z));
  let here = length(i.world - ro);
  if (abs(here - max(tn, 0.0)) > 0.02 * max(1.0, here * 0.05)) { discard; }
  let t = G.moonColor.w;
  let steps = 28;
  let dt = (tf - max(tn, 0.0)) / f32(steps);
  var acc = vec3f(0.0);
  var trans = 1.0;
  var s = max(tn, 0.0) + dt * ign(i.pos.xy);
  for (var k = 0; k < steps; k++) {
    let p = ro + rd * s;
    let dh = flameDensity(p, t, size);
    if (dh.x > 0.001) {
      let e = flameColor(dh.y) * dh.x * (3.0 + 9.0 * dh.y * dh.y);
      let blue = vec3f(0.15, 0.3, 1.0) * smoothstep(0.45, 0.3, p.y) * smoothstep(0.24, 0.3, p.y) * dh.x * 1.6;
      acc += (e + blue) * trans * dt * 9.0;
      trans *= exp(-dh.x * dt * 2.0);
    }
    s += dt;
  }
  let flicker = 0.9 + 0.2 * G.fireColor.w;
  return vec4f(acc * (0.25 + 0.35 * size) * flicker * 0.45, 0.0);
}`,Yr=`fn _weft_orig_vsEmbers(vi: u32, ii: u32) -> EOut {
  let t = G.moonColor.w;
  let size = G.fire.w;
  let seed = f32(ii) * 1.618;
  let life = EMBER_LIFE * (0.6 + 0.8 * hash11(seed));
  let phase = hash11(seed + 3.1) * life;
  let cycle = floor((t + phase) / life);
  let age = (t + phase) - cycle * life;
  let k = seed + cycle * 17.17;
  let escape = step(1.0 - 0.18 * size * size, hash11(k + 9.0));
  var p = vec3f(HEARTH_FRONT - 0.42 + (hash11(k + 1.0) - 0.5) * 0.3, 0.3 + hash11(k + 2.0) * 0.2, HEARTH_Z + (hash11(k + 4.0) - 0.5) * 1.5);
  let rise = 0.5 + 0.9 * hash11(k + 5.0) + 0.4 * size;
  let swirl = vec3f(sin(age * 3.0 + k) * 0.12, 0.0, cos(age * 2.3 + k * 1.3) * 0.18);
  var vel = vec3f(escape * (0.5 + 0.6 * hash11(k + 6.0)), rise, 0.0) + swirl * 2.0;
  p += vec3f(escape * (0.5 + 0.6 * hash11(k + 6.0)) * age * (1.0 - age * 0.2), rise * age - 0.06 * age * age * escape, 0.0) + swirl * age;
  var alive = smoothstep(0.0, 0.1, age) * (1.0 - smoothstep(life * 0.6, life, age));
  if (escape < 0.5 && p.y > OPEN_H - 0.05) { alive = 0.0; }
  alive *= smoothstep(0.1, 0.3, size + hash11(k + 8.0) * 0.4);
  let corner = vi % 6u;
  let cu = f32((26u >> corner) & 1u) * 2.0 - 1.0;
  let cv = f32((52u >> corner) & 1u) * 2.0 - 1.0;
  let c0 = clipAt(p);
  let c1 = clipAt(p + vel * 0.03);
  let d = (c1.xy / c1.w - c0.xy / c0.w);
  let dl = max(length(d), 1e-5);
  let along = d / dl;
  let across = vec2f(-along.y, along.x);
  let px = 2.0 / frame.res;
  let r = (0.004 + 0.006 * hash11(k + 7.0)) / max(c0.w, 0.1) * frame.proj[1][1];
  let off = along * cu * (r + dl * 0.5) + across * cv * max(r, px.x * 0.7);
  var o: EOut;
  o.pos = vec4f(c0.xy + off * c0.w, c0.z, c0.w);
  o.uv = vec2f(cu, cv);
  let cool = age / life;
  o.glow = mix(vec3f(5.0, 1.8, 0.35), vec3f(1.4, 0.18, 0.02), cool) * alive * (0.6 + 0.6 * size);
  if (alive <= 0.0) { o.pos = vec4f(0.0, 0.0, -2.0, 1.0); }
  return o;
}`,Ur=`@fragment fn fsEmbers(i: EOut) -> @location(0) vec4f {
  let r = length(i.uv * vec2f(0.6, 1.0));
  let a = smoothstep(1.0, 0.0, r);
  return vec4f(i.glow * a * a, 0.0);
}`,Kr="@vertex fn vsEmbers(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> EOut { var _wo = _weft_orig_vsEmbers(vi, ii); _wo.pos = _weft_ibias(_wo.pos, ii); return _wo; }",Vi=$e({id:"worlds/eric-resonance-hall/shaders/fire.wgsl",label:"fire",code:Nr+`
@group(0) @binding(0) var<uniform> frame: Frame;
fn fromEye(p: vec3f) -> vec3f { return (p - frame.camPos) - frame.camLo; }
fn clipAt(p: vec3f) -> vec4f { return frame.viewProjRel * vec4f(fromEye(p), 1.0); }
struct Globals {
  fire: vec4f,
  fireColor: vec4f,
  _p2: vec4f,
  moonColor: vec4f,
}
@group(1) @binding(0) var<uniform> G: Globals;
const HEARTH_Z = -1.2;
const HEARTH_FRONT = -12.1;
const OPEN_H = 1.7;
fn hash11(p: f32) -> f32 { return fract(sin(p * 127.1) * 43758.5453); }
`+$n+`
`+Xn+`
`+Vr+`
`+ei+`
fn sat(x: f32) -> f32 { return clamp(x, 0.0, 1.0); }
const BOX_LO = vec3f(-12.93, 0.14, -2.45);
const BOX_HI = vec3f(-12.12, 1.66, 0.05);
struct FOut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
}
`+Rr+`
`+Cr+`
`+Gr+`
`+Hr+`
struct EOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
  @location(1) glow: vec3f,
}
const EMBER_LIFE = 2.6;
`+Yr+`
`+Ur+`
override WEFT_INST_BIAS: f32 = 0.0;
`+In+`
`+Kr,files:["worlds/eric-resonance-hall/shaders/fire.wgsl","worlds/eric-resonance-hall/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl"],runs:[1,2,4,17,2,22,21,2,29,23,2,38,24,2,41,25,1,7,30,1,22,32,1,31,34,1,34,35,1,46,36,1,52,41,1,68,49,1,83,56,1,91,61,0,7,63,0,10,67,0,15,81,0,31,88,0,39,93,0,45,105,0,58,109,0,63,127,0,82,136,0,93,141,0,99,142,0,101,151,0,111,157,0,118,163,0,125,180,0,143,185,0,149],reflect:{structs:{Frame:Ie,Globals:je,Surface:Xe,FOut:Br,EOut:Dr},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},shadowMap:{name:"shadowMap",group:1,binding:1,kind:"texture",type:"texture_depth_2d",texture:{dim:"2d",sample:"depth",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vsFlames",stage:"vertex",resources:["frame"],overrides:[]},{name:"vsEmbers",stage:"vertex",resources:["G","frame"],overrides:["WEFT_INST_BIAS"]},{name:"fsFlames",stage:"fragment",resources:["G","frame"],overrides:[],targets:1,targetLocations:[0]},{name:"fsEmbers",stage:"fragment",resources:[],overrides:[],targets:1,targetLocations:[0]}],overrides:{WEFT_INST_BIAS:{type:"f32"}}}}),$r={name:"POut",size:64,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"world",offset:16,size:12,type:"vec3f"},{name:"n",offset:32,size:12,type:"vec3f"},{name:"y01",offset:44,size:4,type:"f32"},{name:"which",offset:48,size:4,type:"u32"}]},Ir=`struct Globals {
  fire: vec4f,
  fireColor: vec4f,
  _p2: vec4f,
  moonColor: vec4f,
  _p4: vec4f,
  _p5: vec4f,
  _p6: mat4x4f,
  _p7: vec4f,
  _p8: vec4f,
  _p9: vec4f,
  _p10: vec4f,
  pipes: vec4f,
}`,jr=`struct POut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
  @location(1) n: vec3f,
  @location(2) y01: f32,
  @location(3) @interpolate(flat) which: u32,
}`,Xr=`fn _weft_orig_vs(vi: u32, ii: u32) -> POut {
  let spec = P.at[ii];
  let q = vi / 6u;
  let c = vi % 6u;
  let gx = q % SEG + ((26u >> c) & 1u);
  let gy = q / SEG + ((52u >> c) & 1u);
  let a = f32(gx) / f32(SEG) * 6.2831853;
  let y01 = f32(gy) / f32(RINGS);
  let n = vec3f(cos(a), 0.0, sin(a));
  var o: POut;
  o.world = vec3f(spec.x, FOOT + 0.24 + y01 * spec.z, spec.y) + n * PIPE_R;
  o.n = n;
  o.y01 = y01;
  o.which = ii;
  o.pos = clipAt(o.world);
  return o;
}`,Zr=`@fragment fn fs(i: POut) -> @location(0) vec4f {
  let p = i.world;
  let n0 = normalize(i.n);
  let v = normalize(frame.camPos - p);
  let n = select(-n0, n0, dot(n0, v) > 0.0);
  let cosv = sat(dot(n, v));
  let fres = 0.04 + 0.96 * pow(1.0 - cosv, 5.0);
  let l = normalize(firePos() - p);
  let d2 = dot(firePos() - p, firePos() - p);
  let h = normalize(l + v);
  let spec = pow(sat(dot(n, h)), 120.0) * G.fireColor.rgb / (d2 + 0.25) * 2.0;
  var col = spec + fres * (vec3f(0.05, 0.06, 0.08) + G.fireColor.rgb * 0.004);
  let f = select(select(G.pipes.z, G.pipes.y, i.which == 1u), G.pipes.x, i.which == 0u);
  let swing = sin(PI * i.y01);
  let beat = cos(G.moonColor.w * 6.2831853 * f / 200.0);
  let second = sin(2.0 * PI * i.y01) * 0.35 * cos(G.moonColor.w * 6.2831853 * f / 100.0);
  let pressure = swing * beat + second;
  let hue = mix(vec3f(0.25, 0.55, 1.0), vec3f(1.0, 0.5, 0.15), sat(pressure * 0.5 + 0.5));
  let core = pow(cosv, 1.5);
  col += hue * abs(pressure) * core * 0.22 * G.pipes.w;
  col += vec3f(0.6, 0.7, 1.0) * (smoothstep(0.035, 0.0, i.y01) + smoothstep(0.965, 1.0, i.y01)) * 0.2 * G.pipes.w;
  let alpha = sat(fres * 0.5 + 0.04);
  return vec4f(col, alpha);
}`,Jr="@vertex fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> POut { var _wo = _weft_orig_vs(vi, ii); _wo.pos = _weft_ibias(_wo.pos, ii); return _wo; }",Ri=$e({id:"worlds/eric-resonance-hall/shaders/pipes.wgsl",label:"pipes",code:Kn+`
@group(0) @binding(0) var<uniform> frame: Frame;
fn fromEye(p: vec3f) -> vec3f { return (p - frame.camPos) - frame.camLo; }
fn clipAt(p: vec3f) -> vec4f { return frame.viewProjRel * vec4f(fromEye(p), 1.0); }
`+Ir+`
@group(1) @binding(0) var<uniform> G: Globals;
const PI = 3.14159265;
fn sat(x: f32) -> f32 { return clamp(x, 0.0, 1.0); }
`+Rs+`
const SEG = 28u;
const RINGS = 24u;
override PIPE_R: f32 = 0.07;
override FOOT: f32 = 1.05;
struct Pipes { at: array<vec4f, 3> }
@group(2) @binding(0) var<uniform> P: Pipes;
`+jr+`
`+Xr+`
`+Zr+`
override WEFT_INST_BIAS: f32 = 0.0;
`+In+`
`+Jr,files:["worlds/eric-resonance-hall/shaders/pipes.wgsl","worlds/eric-resonance-hall/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl"],runs:[1,2,4,17,2,22,21,2,29,23,2,38,24,2,41,25,1,7,38,1,22,40,1,39,41,1,95,42,1,100,46,0,7,50,0,13,52,0,16,59,0,24,76,0,42,82,0,49,88,0,56,94,0,63,96,0,66,100,0,71],reflect:{structs:{Frame:Ie,Globals:je,Surface:Xe,Pipes:{name:"Pipes",size:48,align:16,fields:[{name:"at",offset:0,size:48,type:"array",array:{count:3,stride:16,elem:"vec4f"}}]},POut:$r},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},P:{name:"P",group:2,binding:0,kind:"uniform",type:"Pipes",struct:"Pipes"},shadowMap:{name:"shadowMap",group:1,binding:1,kind:"texture",type:"texture_depth_2d",texture:{dim:"2d",sample:"depth",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs",stage:"vertex",resources:["P","frame"],overrides:["WEFT_INST_BIAS","FOOT","PIPE_R"]},{name:"fs",stage:"fragment",resources:["frame","G"],overrides:[],targets:1,targetLocations:[0]}],overrides:{PIPE_R:{type:"f32"},FOOT:{type:"f32"},WEFT_INST_BIAS:{type:"f32"}}}}),Qr={name:"Wave",size:48,align:16,fields:[{name:"c",offset:0,size:16,type:"vec4f"},{name:"a",offset:16,size:16,type:"vec4f"},{name:"b",offset:32,size:16,type:"vec4f"}]},t1=`struct Frame {
  _p0: mat4x4f,
  _p1: mat4x4f,
  _p2: mat4x4f,
  invViewProj: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f, _p8: f32,
  _p9: vec3f, _p10: f32,
  _p11: vec3f, _p12: f32,
  _p13: vec3f, frame: u32,
}`,e1=`struct Globals {
  fire: vec4f,
  fireColor: vec4f,
  moonDir: vec4f,
  moonColor: vec4f,
  ambient: vec4f,
  vp: vec4f,
  _p6: mat4x4f,
  waves: vec4f,
  listener: vec4f,
  source: vec4f,
  heat: vec4f,
  _p11: vec4f,
  _p12: vec4f,
  quality: vec4f,
}`,s1="const PLANE_COL = array<vec3f, 6>(vec3f(1.0, 0.55, 0.3), vec3f(0.45, 0.7, 1.0), vec3f(0.9, 0.75, 0.4), vec3f(0.6, 0.5, 1.0), vec3f(0.4, 1.0, 0.8), vec3f(1.0, 0.5, 0.8));",n1=`fn mirrorP(p: vec3f, j: u32) -> vec3f {
  var axes = PLANE_AXIS;
  var at = PLANE_AT;
  var q = p;
  let a = axes[j];
  q[a] = 2.0 * at[j] - p[a];
  return q;
}`,i1=`fn pitchColor(h: f32) -> vec3f {
  let amber = vec3f(1.0, 0.46, 0.12);
  let gold = vec3f(1.0, 0.82, 0.35);
  let jade = vec3f(0.45, 1.0, 0.7);
  let sky = vec3f(0.35, 0.75, 1.0);
  if (h > 0.99) { return vec3f(1.0, 0.95, 0.85); }
  let x = sat(h) * 3.0;
  if (x < 1.0) { return mix(amber, gold, x); }
  if (x < 2.0) { return mix(gold, jade, x - 1.0); }
  return mix(jade, sky, x - 2.0);
}`,o1=`fn plumeHeat(p: vec3f) -> f32 {
  let dx = (p.x - (HEARTH_FRONT + 0.05)) / 0.55;
  let dz = (p.z - HEARTH_Z) / 1.15;
  let y = p.y;
  return G.fire.w * exp(-dx * dx) * exp(-dz * dz * dz * dz) * smoothstep(0.25, 0.7, y) * (1.0 - smoothstep(1.6, 3.4, y));
}`,a1=`fn shimmer(ro: vec3f, rd: vec3f, dist: f32) -> vec2f {
  var off = vec2f(0.0);
  let t = G.moonColor.w;
  let lo = vec3f(HEARTH_FRONT - 0.9, 0.2, HEARTH_Z - 1.8);
  let hi = vec3f(HEARTH_FRONT + 1.1, 3.4, HEARTH_Z + 1.8);
  let inv = 1.0 / rd;
  let t0 = (lo - ro) * inv;
  let t1 = (hi - ro) * inv;
  let tn = max(max(max(min(t0.x, t1.x), min(t0.y, t1.y)), min(t0.z, t1.z)), 0.0);
  let tf = min(min(min(max(t0.x, t1.x), max(t0.y, t1.y)), max(t0.z, t1.z)), dist);
  if (tf > tn) {
    let n = 6;
    let dt = (tf - tn) / f32(n);
    for (var k = 0; k < n; k++) {
      let p = ro + rd * (tn + (f32(k) + 0.5) * dt);
      let h = plumeHeat(p);
      if (h > 0.01) {
        let q = p * vec3f(5.0, 3.0, 5.0) - vec3f(0.0, t * 3.2, 0.0);
        off += (vec2f(vnoise3(q), vnoise3(q + vec3f(5.2, 1.3, 7.7))) - 0.5) * h * dt;
      }
    }
  }
  let hot = sat(G.ambient.w * 1.4 - 0.45);
  if (hot > 0.0 && rd.y > 0.0) {
    let enter = max(0.0, (6.5 - ro.y) / rd.y);
    let inLayer = max(0.0, dist - enter);
    let p = ro + rd * (enter + min(inLayer, 6.0) * 0.5);
    let q = p * 1.3 - vec3f(0.0, t * 1.1, 0.0);
    off += (vec2f(vnoise3(q), vnoise3(q + 3.7)) - 0.5) * hot * min(inLayer, 8.0) * 0.06;
  }
  return off * G.heat.x;
}`,r1=`fn fireInScatter(ro: vec3f, rd: vec3f, dist: f32) -> vec3f {
  let F = firePos();
  let tc = dot(F - ro, rd);
  let h = max(length(ro + rd * tc - F), 0.7);
  let integral = (atan((dist - tc) / h) - atan(-tc / h)) / h;
  let pc = ro + rd * clamp(tc, 0.0, dist);
  let outDir = normalize(pc - vec3f(HEARTH_FRONT, 0.9, HEARTH_Z));
  let mask = smoothstep(-0.1, 0.5, outDir.x) * smoothstep(HEARTH_FRONT - 0.5, HEARTH_FRONT + 0.2, pc.x);
  let phase = 0.6 + 0.4 * dot(rd, normalize(F - ro));
  return G.fireColor.rgb * integral * mask * phase * G.heat.y * 0.18;
}`,c1=`fn moonShafts(ro: vec3f, rd: vec3f, dist: f32, px: vec2f) -> vec3f {
  let steps = i32(G.quality.x);
  if (steps <= 0) { return vec3f(0.0); }
  let tmax = min(dist, 48.0);
  let dt = tmax / f32(steps);
  let j = ign(px);
  var acc = 0.0;
  var dust = 0.0;
  let g = 0.55;
  let cosT = dot(rd, G.moonDir.xyz);
  let hg = (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * cosT, 1.5) * 0.08;
  for (var k = 0; k < steps; k++) {
    let p = ro + rd * (f32(k) + j) * dt;
    let w = windowLight(p);
    if (w > 0.0) {
      acc += w * (0.6 + 0.4 * vnoise3(p * 0.7 + vec3f(G.moonColor.w * 0.05, 0.0, 0.0)));
      if (G.heat.z > 0.0) {
        let cell = floor(p * 9.0);
        let r = hash13(cell);
        let tw = pow(sat(sin(G.moonColor.w * (2.0 + r * 5.0) + r * 60.0)), 24.0);
        dust += w * step(0.985, r) * tw;
      }
    }
  }
  return G.moonColor.rgb * (acc * dt * hg * G.heat.y * 7.0 + dust * G.heat.z * 0.35);
}`,l1=`fn waveLight(ro: vec3f, rd: vec3f, dist: f32) -> vec3f {
  let count = u32(G.waves.x);
  if (count == 0u || G.quality.y < 0.5) { return vec3f(0.0); }
  let images = select(1u, 7u, G.waves.z > 0.5);
  let K = u32(G.waves.w);
  var refl = PLANE_R;
  var col = vec3f(0.0);
  for (var i = 0u; i < count; i++) {
    let w = waves[i];
    let R = w.c.w;
    if (R <= 0.0) { continue; }
    let lam = w.a.x;
    let sigma = w.b.x;
    var acc = 0.0;
    for (var j = 0u; j < images; j++) {
      var c = w.c.xyz;
      var gain = 1.0;
      if (j > 0u) { c = mirrorP(c, j - 1u); gain = refl[j - 1u] * 0.6; }
      let oc = ro - c;
      let b = dot(oc, rd);
      let c2 = dot(oc, oc);
      let h2 = max(c2 - b * b, 0.0);
      let tc = -b;
      if (sqrt(h2) > R + sigma * 3.0) { continue; }
      for (var k = 0u; k < K; k++) {
        let r = R - f32(k) * lam;
        if (r <= 0.05) { break; }
        let env = (1.0 - f32(k) / f32(K)) ;
        let A = w.a.y * gain * env * env / (1.0 + 0.3 * r) * exp(-w.a.w * r);
        if (A < 0.002) { continue; }
        let disc = r * r - h2;
        if (disc > 0.0) {
          let s = sqrt(disc);
          let g0 = min(r / s, 5.0);
          let graze = 0.12 + g0 * g0 * 0.2;
          let ta = tc - s;
          let tb = tc + s;
          if (ta > 0.0 && ta < dist) { acc += A * graze * sigma * smoothstep(0.4, 2.5, ta); }
          if (tb > 0.0 && tb < dist) { acc += A * graze * sigma * smoothstep(0.4, 2.5, tb); }
        } else if (tc > 0.0 && tc < dist) {
          let miss = sqrt(h2) - r;
          acc += A * 10.0 * sigma * exp(-(miss * miss) / (sigma * sigma)) * smoothstep(0.4, 2.5, tc);
        }
      }
    }
    col += pitchColor(w.a.z) * acc * w.b.y;
  }
  return col * 0.9;
}`,h1=`fn raySeg(ro: vec3f, rd: vec3f, tmax: f32, a: vec3f, b: vec3f) -> vec3f {
  let ab = b - a;
  let L = length(ab);
  let u = ab / max(L, 1e-5);
  let w0 = ro - a;
  let bb = dot(rd, u);
  let d = dot(rd, w0);
  let e = dot(u, w0);
  let den = 1.0 - bb * bb;
  var t = 0.0;
  var s = 0.0;
  if (den > 1e-5) {
    t = (bb * e - d) / den;
    s = (e - bb * d) / den;
  }
  t = clamp(t, 0.0, tmax);
  s = clamp(dot(ro + rd * t - a, u), 0.0, L);
  t = clamp(dot(a + u * s - ro, rd), 0.0, tmax);
  return vec3f(length(ro + rd * t - (a + u * s)), s, t);
}`,f1=`fn pathLight(ro: vec3f, rd: vec3f, dist: f32) -> vec3f {
  if (G.listener.w < 0.5) { return vec3f(0.0); }
  let S = G.source.xyz;
  let ear = G.listener.xyz - vec3f(0.0, 0.4, 0.0);
  let speed = G.waves.y;
  let t = G.moonColor.w;
  var col = vec3f(0.0);
  var axes = PLANE_AXIS;
  var at = PLANE_AT;
  var refl = PLANE_R;
  var tints = PLANE_COL;
  for (var j = 0u; j < 7u; j++) {
    var a = S;
    var mid = S;
    var gain = 1.0;
    var tint = vec3f(1.0, 0.92, 0.75);
    if (j > 0u) {
      let img = mirrorP(S, j - 1u);
      let ax = axes[j - 1u];
      let den = ear[ax] - img[ax];
      if (abs(den) < 1e-4) { continue; }
      let f = (at[j - 1u] - img[ax]) / den;
      if (f <= 0.0 || f >= 1.0) { continue; }
      mid = img + (ear - img) * f;
      gain = refl[j - 1u] * 0.6;
      tint = tints[j - 1u];
    }
    var along0 = 0.0;
    for (var leg = 0u; leg < 2u; leg++) {
      var p0 = a;
      var p1 = ear;
      if (leg == 1u || j == 0u) {
        let back = select(a, mid, j > 0u);
        p1 = ear + normalize(back - ear) * 0.9;
      }
      if (j > 0u) { if (leg == 0u) { p1 = mid; } else { p0 = mid; } } else if (leg == 1u) { break; }
      let q = raySeg(ro, rd, dist, p0, p1);
      let width = max(0.008, q.z * 0.0022);
      let core = exp(-(q.x * q.x) / (width * width)) * smoothstep(0.8, 2.0, q.z);
      let s = along0 + q.y;
      let pulse = pow(0.5 + 0.5 * sin((s - t * speed) * 1.4), 12.0);
      col += tint * core * gain * (0.25 + 2.5 * pulse);
      along0 += length(p1 - p0);
    }
  }
  return col * 0.8;
}`,p1=`fn bloomAt(px: vec2f) -> vec3f {
  let size = vec2f(textureDimensions(bloomTex, 0));
  let uv = px * 0.5 / size;
  var b = vec3f(0.0);
  let weights = array<f32, 5>(0.5, 0.6, 0.7, 0.8, 0.9);
  var ws = weights;
  for (var l = 1; l <= 5; l++) {
    let ts = 1.0 / vec2f(textureDimensions(bloomTex, l));
    var s = vec3f(0.0);
    s += textureSampleLevel(bloomTex, samp_linear, uv + ts * vec2f(-0.5, -0.5), f32(l)).rgb;
    s += textureSampleLevel(bloomTex, samp_linear, uv + ts * vec2f(0.5, -0.5), f32(l)).rgb;
    s += textureSampleLevel(bloomTex, samp_linear, uv + ts * vec2f(-0.5, 0.5), f32(l)).rgb;
    s += textureSampleLevel(bloomTex, samp_linear, uv + ts * vec2f(0.5, 0.5), f32(l)).rgb;
    b += s * 0.25 * ws[l - 1];
  }
  return b / 3.5;
}`,d1=`@fragment fn fs(i: FullscreenOut) -> @location(0) vec4f {
  let px = i.pos.xy;
  let vp = G.vp;
  let d = textureLoad(depthTex, vec2i(px), 0);
  let ro = frame.camPos;
  let wp = worldFromDepth(i.uv, max(d, 1e-6));
  let toP = wp - ro;
  let dist = min(length(toP), 400.0);
  let rd = toP / max(length(toP), 1e-5);
  let off = shimmer(ro, rd, dist) * vp.w * 0.045;
  let spx = clamp(px + off, vp.xy + 0.5, vp.xy + vp.zw - 0.5);
  let texSize = vec2f(textureDimensions(sceneTex, 0));
  var col = textureSampleLevel(sceneTex, samp_linear, spx / texSize, 0.0).rgb;
  col += fireInScatter(ro, rd, dist);
  col += moonShafts(ro, rd, dist, px);
  col += waveLight(ro, rd, dist);
  col += pathLight(ro, rd, dist);
  col += bloomAt(spx) * G.quality.w;
  let wb = G.heat.w;
  col *= vec3f(1.0 + 0.05 * wb, 1.0, 1.0 - 0.06 * wb);
  return vec4f(max(col, vec3f(0.0)), 1.0);
}`,u1=$e({id:"worlds/eric-resonance-hall/shaders/post.wgsl",label:"post",code:t1+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(2) var samp_linear: sampler;
`+Na+`
`+e1+`
@group(1) @binding(0) var<uniform> G: Globals;
const HALF_W = 13.0;
const HALF_L = 38.5;
const HEARTH_Z = -1.2;
const HEARTH_FRONT = -12.1;
const WIN_W = 3.4;
const WIN_SILL = 1.3;
const WIN_HEAD = 7.0;
const WIN_Z = array<f32, 5>(-27.0, -13.5, 0.0, 13.5, 27.0);
`+$n+`
`+Xn+`
`+ei+`
fn sat(x: f32) -> f32 { return clamp(x, 0.0, 1.0); }
`+Rs+`
`+pn+`
struct FullscreenOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f }
`+Lo+`
struct Wave {
  c: vec4f,
  a: vec4f,
  b: vec4f,
}
@group(2) @binding(0) var sceneTex: texture_2d<f32>;
@group(2) @binding(1) var depthTex: texture_depth_2d;
@group(2) @binding(2) var bloomTex: texture_2d<f32>;
@group(2) @binding(3) var<storage, read> waves: array<Wave>;
const CEIL = 11.534;
const PLANE_AXIS = array<u32, 6>(0u, 0u, 1u, 1u, 2u, 2u);
const PLANE_AT = array<f32, 6>(-HALF_W, HALF_W, 0.0, CEIL, -HALF_L, HALF_L);
const PLANE_R = array<f32, 6>(0.837, 0.906, 0.938, 0.883, 0.806, 0.806);
`+s1+`
`+n1+`
`+i1+`
`+o1+`
`+a1+`
`+r1+`
`+c1+`
`+l1+`
`+h1+`
`+f1+`
`+p1+`
`+d1,files:["worlds/eric-resonance-hall/shaders/post.wgsl","worlds/eric-resonance-hall/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/fullscreen.wgsl"],runs:[1,2,4,13,2,29,16,2,77,21,1,7,38,1,27,40,1,31,42,1,35,46,1,52,51,1,68,59,1,91,64,1,100,68,1,128,79,1,140,81,1,143,84,1,147,91,3,2,99,0,19,108,0,29,109,0,31,113,0,36,121,0,46,132,0,59,138,0,66,141,0,70,160,0,90,170,0,103,175,0,109,181,0,117,207,0,145,230,0,169,234,0,175,240,0,182,256,0,200,276,0,221,279,0,225,303,0,250,323,0,272,340,0,290,349,0,300,358,0,310],reflect:{structs:{Frame:Ie,Globals:je,Surface:Xe,FullscreenOut:Po,Wave:Qr},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},waves:{name:"waves",group:2,binding:3,kind:"storage",type:"array<Wave,0>",elemStruct:"Wave",access:"read"},shadowMap:{name:"shadowMap",group:1,binding:1,kind:"texture",type:"texture_depth_2d",texture:{dim:"2d",sample:"depth",multisampled:!1}},sceneTex:{name:"sceneTex",group:2,binding:0,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},depthTex:{name:"depthTex",group:2,binding:1,kind:"texture",type:"texture_depth_2d",texture:{dim:"2d",sample:"depth",multisampled:!1}},bloomTex:{name:"bloomTex",group:2,binding:2,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs_fullscreen",stage:"vertex",resources:[],overrides:[]},{name:"fs",stage:"fragment",resources:["G","depthTex","frame","sceneTex","samp_linear","waves","bloomTex"],overrides:[],targets:1,targetLocations:[0]}],overrides:{}}}),m1=`@fragment fn fs(i: FullscreenOut) -> @location(0) vec4f {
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
}`,w1=$e({id:"worlds/eric-resonance-hall/shaders/bloom.wgsl",label:"bloom",code:`@group(0) @binding(2) var samp_linear: sampler;
fn luminance(c: vec3f) -> f32 { return dot(c, vec3f(0.2126, 0.7152, 0.0722)); }
struct FullscreenOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f }
`+Lo+`
@group(2) @binding(0) var sceneTex: texture_2d<f32>;
`+m1,files:["worlds/eric-resonance-hall/shaders/bloom.wgsl","worlds/eric-resonance-hall/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/fullscreen.wgsl"],runs:[1,2,31,2,1,96,3,3,2,11,0,6,12,0,8,13,0,10],reflect:{structs:{Frame:Ie,Globals:je,Surface:Xe,FullscreenOut:Po},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},shadowMap:{name:"shadowMap",group:1,binding:1,kind:"texture",type:"texture_depth_2d",texture:{dim:"2d",sample:"depth",multisampled:!1}},sceneTex:{name:"sceneTex",group:2,binding:0,kind:"texture",type:"texture_2d<f32>",texture:{dim:"2d",sample:"float",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs_fullscreen",stage:"vertex",resources:[],overrides:[]},{name:"fs",stage:"fragment",resources:["sceneTex","samp_linear"],overrides:[],targets:1,targetLocations:[0]}],overrides:{}}}),Vs="hangF",dn="hangB",Ci=new WeakMap;function si(r){let t=Ci.get(r);if(!t){const e=r.bones[r.index.thighL].head,s=r.bones[r.index.thighR].head;t={c:[(e[0]+s[0])/2,(e[1]+s[1])/2,(e[2]+s[2])/2],s:r.header.height/1.66},Ci.set(r,t)}return t}function To(r,t){const{c:e,s}=si(r);return ut(e[1]-.06*s,e[1]-.2*s,t)}function Oo(r,t,e){return Eo(si(r).c,t,e)}function Eo(r,t,e){const s=t-r[0],i=e-r[2],n=Math.hypot(s,i);return n<1e-4?.5:ut(-.6,.6,i/n)}const b1=0,Gi=[3,10],v1=8,x1=typeof location<"u"&&new URLSearchParams(location.search).has("nohang");function g1(r){const t=r.index.pelvis;if(t===void 0||r.index.thighL===void 0||r.index.thighR===void 0||r.index[Vs]!==void 0||x1)return 0;const{c:e,s}=si(r),i=r.bones.length,n=i+1;for(const z of[Vs,dn])r.index[z]=r.bones.length,r.bones.push({name:z,head:e,tail:[e[0],e[1]-.1*s,e[2]],up:[0,0,1]});const o=r.header,a=r.verts,h=o.qmin,c=[o.qmax[0]-h[0],o.qmax[1]-h[1],o.qmax[2]-h[2]],f=e[1]-.06*s,l=e[1]-.2*s,p=(f-h[1])/c[1]*65535,d=[];for(let z=0,T=o.verts*24;z<T;z+=24){if((a[z+2]|a[z+3]<<8)>=p)continue;const k=a[z+6];k===b1||k===v1||k===Gi[0]||k===Gi[1]||(a[z+16]===t&&a[z+20]||a[z+17]===t&&a[z+21]||a[z+18]===t&&a[z+22]||a[z+19]===t&&a[z+23])&&d.push(z)}const m=new Set(Object.entries(o.chainParents??{}).filter(([,z])=>z==="root").map(([z])=>r.index[z+"0"])),u=[0,0,0,0,0,0,0],w=[0,0,0,0,0,0,0],v=(z,T)=>h[T]+(a[z+T*2]|a[z+T*2+1]<<8)/65535*c[T];let F=0;for(const z of d){let T=0,k=0,L=!1;for(let y=0;y<4;y++){const M=a[z+16+y],g=a[z+20+y];g!==0&&(m.has(M)&&(L=!0),M===t?k+=g:(u[T]=M,w[T]=g,T++))}if(L)continue;const _=k*ut(f,l,v(z,1)),b=Eo(e,v(z,0),v(z,2));u[T]=t,w[T]=k-_,T++,u[T]=i,w[T]=_*b,T++,u[T]=n,w[T]=_*(1-b),T++;let W=0;for(let y=0;y<4;y++){let M=y;for(let q=y+1;q<T;q++)w[q]>w[M]&&(M=q);const g=u[y],S=w[y];u[y]=u[M],w[y]=w[M],u[M]=g,w[M]=S,W+=w[y]}let P=255;for(let y=0;y<4;y++){const M=y===3?Math.max(0,P):Math.round(w[y]/(W||1)*255);P-=M,a[z+16+y]=M>0?u[y]:u[0],a[z+20+y]=M}F++}return F}const Fs=[0,0,0,0],ve=[0,0,0,0],Hi=new Float32Array(16),Yi=.3,y1=1.05,Ui=[1.05,1.45],Ki=new WeakMap,M1=10,k1=1.5;function _1(r,t,e=0){const s=r.index[Vs],i=r.index[dn];if(s===void 0||i===void 0)return 0;const n=r.index.pelvis*16,o=r.index.thighL*16,a=r.index.thighR*16,h=Math.acos(Math.max(-1,Math.min(1,t[n+5]/(Math.hypot(t[n+4],t[n+5],t[n+6])||1)))),c=ut(.45,1.05,h),f=r.bones[r.index.thighL],l=r.bones[r.index.thighR],p=Ns(ws(xe(t,o,f.tail),xe(t,o,f.head))),d=Ns(ws(xe(t,a,l.tail),xe(t,a,l.head))),m=ws($i(f.tail,l.tail),$i(f.head,l.head)),u=Math.hypot(m[0],m[1],m[2])/2||1,w=(B,C)=>{const $=Ns(A1(t,n,ws(C.tail,C.head)));return Math.acos(Math.max(-1,Math.min(1,B[0]*$[0]+B[1]*$[1]+B[2]*$[2])))},v=ut(Ui[0],Ui[1],Math.min(w(p,f),w(d,l))),F=Ki.get(t),z=F===void 0||e<=0?v:F+(v-F)*(1-Math.exp(-(v>F?M1:k1)*e));Ki.set(t,z);const T=Math.max(c,z);Zi(t,n,Fs);let k=Fs[0],L=Fs[1],_=Fs[2],b=Fs[3],W=0,P=[1,0,0];if(T>0){const B=Ii([p[0]+d[0],p[1]+d[1]-Yi,p[2]+d[2]],[t[n],t[n+1],t[n+2]],[t[n+8],t[n+9],t[n+10]]),C=Ii([m[0]/u,m[1]/u-Yi,m[2]/u],[1,0,0],[0,0,1]);for(let G=0;G<3;G++)for(let I=0;I<3;I++)Hi[G*4+I]=B[0][I]*C[0][G]+B[1][I]*C[1][G]+B[2][I]*C[2][G];Zi(Hi,0,ve);const $=k*ve[0]+L*ve[1]+_*ve[2]+b*ve[3]<0?-1:1;k+=(ve[0]*$-k)*T,L+=(ve[1]*$-L)*T,_+=(ve[2]*$-_)*T,b+=(ve[3]*$-b)*T;const j=Math.hypot(k,L,_,b)||1;k/=j,L/=j,_/=j,b/=j;const H=Xi(k,L,_,b,0,0,1),V=p[0]*H[0]+p[1]*H[1]+p[2]*H[2],A=d[0]*H[0]+d[1]*H[1]+d[2]*H[2];W=T*Math.min(y1,Math.asin(Math.max(-1,Math.min(1,Math.abs(V-A)/2)))),P=Xi(k,L,_,b,1,0,0)}const y=r.bones[r.index.thighL].head,M=r.bones[r.index.thighR].head,g=xe(t,o,y),S=xe(t,a,M),q=[(y[0]+M[0])/2,(y[1]+M[1])/2,(y[2]+M[2])/2],D=[(g[0]+S[0])/2,(g[1]+S[1])/2,(g[2]+S[2])/2];for(const[B,C]of[[s,-W],[i,W]]){const $=Math.sin(C/2),j=Math.cos(C/2),H=P[0]*$,V=P[1]*$,A=P[2]*$;F1(t,B*16,j*k+H*b+V*_-A*L,j*L-H*_+V*b+A*k,j*_+H*L-V*k+A*b,j*b-H*k-V*L-A*_,q,D)}return c}const z1=.35;function P1(r,t,e){const s=r.index[Vs],i=s===void 0?0:To(r,e[1]),n=xe(t,r.index.pelvis*16,e);if(i<=0)return n;const o=Oo(r,e[0],e[2]),a=xe(t,s*16,e),h=xe(t,r.index[dn]*16,e),c=[h[0]+(a[0]-h[0])*o,h[1]+(a[1]-h[1])*o,h[2]+(a[2]-h[2])*o];return[n[0]+(c[0]-n[0])*i,n[1]+(c[1]-n[1])*i,n[2]+(c[2]-n[2])*i]}function L1(r,t){const e=r.index[Vs],s=t[t.length>>1];return e===void 0||To(r,s[1])<=.5?r.index.pelvis:Oo(r,s[0],s[2])>=.5?e:r.index[dn]}function xe(r,t,e){return[r[t]*e[0]+r[t+4]*e[1]+r[t+8]*e[2]+r[t+12],r[t+1]*e[0]+r[t+5]*e[1]+r[t+9]*e[2]+r[t+13],r[t+2]*e[0]+r[t+6]*e[1]+r[t+10]*e[2]+r[t+14]]}function A1(r,t,e){return[r[t]*e[0]+r[t+4]*e[1]+r[t+8]*e[2],r[t+1]*e[0]+r[t+5]*e[1]+r[t+9]*e[2],r[t+2]*e[0]+r[t+6]*e[1]+r[t+10]*e[2]]}const ws=(r,t)=>[r[0]-t[0],r[1]-t[1],r[2]-t[2]],$i=(r,t)=>[r[0]+t[0],r[1]+t[1],r[2]+t[2]];function Ii(r,t,e){const s=Ns([-r[0],-r[1],-r[2]]);let i=ws(t,ji(s,t[0]*s[0]+t[1]*s[1]+t[2]*s[2]));if(Math.hypot(i[0],i[1],i[2])<.2){const n=ws(e,ji(s,e[0]*s[0]+e[1]*s[1]+e[2]*s[2]));i=[s[1]*n[2]-s[2]*n[1],s[2]*n[0]-s[0]*n[2],s[0]*n[1]-s[1]*n[0]]}return i=Ns(i),[i,s,[i[1]*s[2]-i[2]*s[1],i[2]*s[0]-i[0]*s[2],i[0]*s[1]-i[1]*s[0]]]}const ji=(r,t)=>[r[0]*t,r[1]*t,r[2]*t],Ns=r=>{const t=Math.hypot(r[0],r[1],r[2])||1;return[r[0]/t,r[1]/t,r[2]/t]};function Xi(r,t,e,s,i,n,o){const a=t*o-e*n+s*i,h=e*i-r*o+s*n,c=r*n-t*i+s*o;return[i+2*(t*c-e*h),n+2*(e*a-r*c),o+2*(r*h-t*a)]}function F1(r,t,e,s,i,n,o,a){r[t]=1-2*(s*s+i*i),r[t+1]=2*(e*s+i*n),r[t+2]=2*(e*i-s*n),r[t+3]=0,r[t+4]=2*(e*s-i*n),r[t+5]=1-2*(e*e+i*i),r[t+6]=2*(s*i+e*n),r[t+7]=0,r[t+8]=2*(e*i+s*n),r[t+9]=2*(s*i-e*n),r[t+10]=1-2*(e*e+s*s),r[t+11]=0,r[t+12]=a[0]-(r[t]*o[0]+r[t+4]*o[1]+r[t+8]*o[2]),r[t+13]=a[1]-(r[t+1]*o[0]+r[t+5]*o[1]+r[t+9]*o[2]),r[t+14]=a[2]-(r[t+2]*o[0]+r[t+6]*o[1]+r[t+10]*o[2]),r[t+15]=1}function Zi(r,t,e){const s=r[t],i=r[t+1],n=r[t+2],o=r[t+4],a=r[t+5],h=r[t+6],c=r[t+8],f=r[t+9],l=r[t+10],p=s+a+l;let d;p>0?(d=Math.sqrt(p+1)*2,e[0]=(h-f)/d,e[1]=(c-n)/d,e[2]=(i-o)/d,e[3]=.25*d):s>a&&s>l?(d=Math.sqrt(1+s-a-l)*2,e[0]=.25*d,e[1]=(o+i)/d,e[2]=(c+n)/d,e[3]=(h-f)/d):a>l?(d=Math.sqrt(1+a-s-l)*2,e[0]=(o+i)/d,e[1]=.25*d,e[2]=(f+h)/d,e[3]=(c-n)/d):(d=Math.sqrt(1+l-s-a)*2,e[0]=(c+n)/d,e[1]=(f+h)/d,e[2]=.25*d,e[3]=(i-o)/d)}const Bo=r=>!!r.kind&&r.kind!=="human",Do=24,an=220,S1=["root","pelvis","spine","chest","neck","head","clavL","uarmL","farmL","handL","clavR","uarmR","farmR","handR","thighL","shinL","footL","toeL","thighR","shinR","footR","toeR"];async function W1(r){const t=new Uint8Array(r,0,2);return t[0]===31&&t[1]===139?new Response(new Blob([r]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer():r}async function q1(r,t="hero",e=an){const s=await W1(r),i=new DataView(s);if(String.fromCharCode(i.getUint8(0),i.getUint8(1),i.getUint8(2),i.getUint8(3))!=="DNC1")throw new Error(`${t}: not a DNC1 character file`);const o=i.getUint32(8,!0),a=JSON.parse(new TextDecoder().decode(new Uint8Array(s,12,o)));if(a.stride!==Do)throw new Error(`${t}: stride ${a.stride}`);const h=12+o,c=a.verts*a.stride,f=new Uint8Array(s.slice(h,h+c)),l=new Uint32Array(s.slice(h+c,h+c+a.indices*4)),p=a.bones.map(F=>({name:F.name,head:F.head,tail:F.tail,up:F.up})),d={};p.forEach((F,z)=>{d[F.name]=z});const m=Bo(a);let u=new Int16Array(0);if(m){if(u=new Int16Array(p.length),a.bones.forEach((F,z)=>{const T=F.parent===null||F.parent===-1?-1:typeof F.parent=="string"?d[F.parent]??NaN:F.parent;if(typeof T!="number"||!Number.isInteger(T)||T<-1||T>=z)throw new Error(`${t}: bone ${F.name}'s parent ${F.parent} (each bone names an earlier one, or null)`);u[z]=T}),u.filter(F=>F<0).length!==1)throw new Error(`${t}: ${u.filter(F=>F<0).length} roots`)}else for(const F of S1)if(d[F]===void 0)throw new Error(`${t}: missing bone ${F}`);const w={};for(const[F,z]of Object.entries(a.chains??{}))w[F]=z.map(T=>[T[0],T[1],T[2]]);const v={header:a,bones:p,index:d,chains:w,verts:f,idx:l,parents:u};if(m||g1(v),p.length>e)throw new Error(`${t}: ${p.length} bones > ${e}`);return v}const v0=Math.PI/180,Ct=(r,t,e,s,i,n,o=.1,a=1)=>({lo:r*v0,hi:t*v0,okLo:e*v0,okHi:s*v0,pLo:i===void 0?void 0:i*v0,pHi:n===void 0?void 0:n*v0,pull:o,fk:a}),T1=(r,t)=>1+(t-1)*(r.fk??1),Se={lumbar:{flex:Ct(-25,45,-8,18,-40,55),side:Ct(-20,20,-8,8),turn:Ct(-8,8,-3,3)},thoracic:{flex:Ct(-25,40,-8,15,-35,45),side:Ct(-25,25,-8,8),turn:Ct(-35,35,-12,12)},neckLow:{flex:Ct(-50,35,-10,15,void 0,void 0,.1,.7),turn:Ct(-35,35,-15,15,void 0,void 0,.1,.7)},neckUp:{flex:Ct(-25,18,-8,10,void 0,void 0,.1,.7),turn:Ct(-45,45,-25,25,void 0,void 0,.1,.7)},hip:{flex:Ct(-20,120,-8,60,-30,140),abd:Ct(-30,45,-10,20,-35,60),rot:Ct(-40,45,-15,20)},knee:{flex:Ct(-5,140,0,90,-8,158,.1,.3),rot:Ct(-15,28,-6,12,void 0,void 0,.1,.5)},ankle:{dorsi:Ct(-50,20,-20,10,-65,38,.1,.6),inv:Ct(-20,35,-8,12,-26,40,.1,.6),add:Ct(-22,25,-10,12,void 0,void 0,.1,.6)},toe:{ext:Ct(-35,70,-10,35,-40,92,.1,.5)},shoulder:{elev:Ct(0,185,0,50,void 0,void 0,.1,.8),cone:Ct(0,140,0,112,void 0,void 0,.1,.5)},mcp:{flex:Ct(-25,92,-10,60,-45,95,.1,.2)},pip:{flex:Ct(-8,110,-2,70,void 0,void 0,.1,.2)},dip:{flex:Ct(-10,80,0,50,void 0,void 0,.1,.2)},cmc:{flex:Ct(-25,55,-10,30,void 0,void 0,.1,.2),abd:Ct(-25,40,-12,22,void 0,void 0,.1,.2)},thumbMcp:{flex:Ct(-10,65,0,38,void 0,void 0,.1,.2)},thumbIp:{flex:Ct(-20,80,-5,45,void 0,void 0,.1,.2)}},cn={abd:[[-14,24],[-14,14],[-20,10],[-32,10]].map(([r,t])=>[r*v0,t*v0]),web:[30*v0,20*v0,30*v0]},Ji={drag:[.25,.45,.5],apart:[70*v0,32*v0,42*v0]},Ol=(()=>{const r=[.35,-.3,.89],t=Math.hypot(...r);return[r[0]/t,r[1]/t,r[2]/t]})();function El(r,t=1){const e=95*v0*t*t,s=Se.hip.flex.hi*Math.min(1.12,t),i=Math.min(1,Math.max(0,r/(70*v0)));return e+(s-e)*i*i*(3-2*i)}const Bl=r=>{const t=Math.min(1,Math.max(0,r/(60*v0)));return .15+.85*t*t*(3-2*t)};function Dl(r,t,e=1,s=!1){const i=T1(t,e),n=(s&&t.pHi!==void 0?t.pHi:t.hi)*i,o=(s&&t.pLo!==void 0?t.pLo:t.lo)*i,a=t.okHi*i,h=t.okLo*i,c=r>a?r-a:r<h?h-r:0,f=r>n?r-n:r<o?o-r:0;return 3*c*c+40*f*f+(t.pull??.1)*r*r}const Nl={head:{f:.0668,m:.0694,c:[.5,.5]},thorax:{f:.1545,m:.1596,c:[.505,.5066]},abdomen:{f:.1465,m:.1633,c:[.4502,.4502]},pelvis:{f:.1247,m:.1117,c:[.492,.6115]},uarm:{f:.0255,m:.0271,c:[.5754,.5772]},farm:{f:.0138,m:.0162,c:[.4559,.4574]},hand:{f:.0056,m:.0061,c:[.3427,.3624]},thigh:{f:.1478,m:.1416,c:[.3612,.4095]},shank:{f:.0481,m:.0433,c:[.4416,.4459]},foot:{f:.0129,m:.0137,c:[.4014,.4415]}},Bt=27,S0=6,i0=r=>r===0?23:7+4*(r-1),Qi=["thumb","index","middle","ring","pinky"],Xs=[0,0,0,.12,.26],to=[0,0,0,.1,.22],O1=[2,.8,.2],E1=[.55,.35,1],eo={flex:[-25,45,-10,25],abd:[-20,32,-8,18]},B1=[-10,56,0,35],so=.7,ge=(r,t,e)=>Math.sqrt(r*r+t*t+e*e),F0=(r,t,e,s,i,n,o,a,h,c)=>{const f=(n*e+o*s+a*i)*(1-h);r[t]=e*h+(o*i-a*s)*c+n*f,r[t+1]=s*h+(a*e-n*i)*c+o*f,r[t+2]=i*h+(n*s-o*e)*c+a*f};function Tn(r,t,e,s,i,n,o){if(o===0)return;const a=ce(o),h=re(o);for(let c=0;c<9;c+=3)F0(r,c,r[c],r[c+1],r[c+2],s,i,n,a,h),t&&F0(t,c,t[c],t[c+1],t[c+2],s,i,n,a,h);F0(e,0,e[0],e[1],e[2],s,i,n,a,h)}function os(r,t,e,s,i,n,o,a,h,c){F0(r,t,r[t],r[t+1],r[t+2],e,s,i,n,o),F0(r,t,r[t],r[t+1],r[t+2],a[0],a[1],a[2],h,c)}class ln{hb;bones;wrist;X;Y;Z;width;base=new Float64Array(15);seg=new Float64Array(45);up=new Float64Array(45);piv=new Float64Array(15);mAx=new Float64Array(15);kAx=new Float64Array(15);q0=new Float64Array(3);kAb=new Float64Array(3);lo=new Float64Array(Bt);hi=new Float64Array(Bt);okLo=new Float64Array(Bt);okHi=new Float64Array(Bt);lens=new Float64Array(5);mc=[-1,-1,-1,-1,-1];mcB=new Float64Array(45);constructor(t,e,s,i){const n=e==="L"?1:-1,o=t.bones[s];this.hb=s,this.bones=i;const a=K(X(o.tail,o.head)),h=K(Et([0,0,1],a)),c=Lt(a,h),f=[c[0]*n,c[1]*n,c[2]*n];this.wrist=[...o.head],this.X=a,this.Y=h,this.Z=f;const l=(k,L,_,b=!1)=>{const W=b?k:X(k,o.head);L[_]=ct(W,a),L[_+1]=ct(W,h),L[_+2]=ct(W,f)};for(let k=0;k<5;k++){const L=i[k].map(M=>t.bones[M]);l(L[0].head,this.base,k*3);let _=0;for(let M=0;M<3;M++){const g=X(L[M].tail,L[M].head);_+=ge(g[0],g[1],g[2]),l(g,this.seg,k*9+M*3,!0),l(K(L[M].up),this.up,k*9+M*3,!0)}this.lens[k]=_;const b=[this.base[k*3],this.base[k*3+1],this.base[k*3+2]];for(let M=0;M<3;M++)this.piv[k*3+M]=b[M]*.18;const W=k>=3?t.index[Qi[k]+"0"+e]:void 0;if(W!==void 0){const M=t.bones[W];this.mc[k]=W,l(M.head,this.mcB,k*9),l(M.tail,this.mcB,k*9+3),l(K(M.up),this.mcB,k*9+6,!0);for(let g=0;g<3;g++)this.piv[k*3+g]=this.mcB[k*9+g]}const P=W!==void 0?K([b[0]-this.piv[k*3],b[1]-this.piv[k*3+1],b[2]-this.piv[k*3+2]]):K([b[0]*.82,b[1]*.82,b[2]*.82]),y=K(Lt(P,[0,0,1]));this.mAx.set(P,k*3),this.kAx.set(y,k*3)}const p=k=>[this.base[k*3],this.base[k*3+1],this.base[k*3+2]],d=p(1),m=p(4);this.width=ge(d[0]-m[0],d[1]-m[1],d[2]-m[2]);const u=K([this.seg[0],this.seg[1],this.seg[2]]);this.q0.set(K(Et([.15,-1,.65],u))),this.kAb.set(K(Lt(u,[0,0,1])));const w=this.width/.048,v=(k,L,_,b=L*.6,W=_*.6)=>{this.lo[k]=L,this.hi[k]=_,this.okLo[k]=b,this.okHi[k]=W},F=(k,L)=>v(L,k.lo,k.hi,k.okLo,k.okHi);for(let k=0;k<3;k++)v(k,-.06*w,.06*w);v(3,-.55,.55),v(4,-.55,.55),v(5,-.5,.5),v(S0,-.25,.8,-.1,.5);for(let k=1;k<=4;k++){const L=i0(k);v(L,cn.abd[k-1][0],cn.abd[k-1][1]),F(Se.mcp.flex,L+1),F(Se.pip.flex,L+2),F(Se.dip.flex,L+3)}if(F(Se.cmc.flex,23),F(Se.cmc.abd,24),F(Se.thumbMcp.flex,25),F(Se.thumbIp.flex,26),this.built=!!t.header?.hand||this.mc[3]>=0,!this.built){const k=Math.PI/180,L=(_,b)=>v(_,b[0]*k,b[1]*k,b[2]*k,b[3]*k);L(23,eo.flex),L(24,eo.abd),L(25,B1)}this.built&&(this.hi[23]=62*Math.PI/180,this.hi[25]=75*Math.PI/180),this.pron=this.built?O1:E1;const z=.013*this.width/.0538,T=[];for(let k=1;k<=4;k++)for(const L of[.35,.7])T.push(this.base[k*3]*L,this.base[k*3+1]*L,this.base[k*3+2]*L+z);T.push((this.base[0]+this.base[3])/2,(this.base[1]+this.base[4])/2,(this.base[2]+this.base[5])/2+z*.8),this.palmPts=Float64Array.from(T)}palmPts;static of(t,e){const s=t.index["hand"+e];if(s===void 0)return null;const i=Qi.map(n=>[1,2,3].map(o=>t.index[n+o+e]));return i.some(n=>n.some(o=>o===void 0))?null:new ln(t,e,s,i)}built;pron;thumbPron(t,e){const s=this.pron;return(t>0?s[0]:s[0]*s[2])*t+(e>0?s[1]:s[1]*s[2])*e}mq=new Float64Array(9);mk2=new Float64Array(3);mcPose(t,e,s){s.set(this.mcB.subarray(e*9,e*9+9));const i=t[S0];if(!Xs[e]||i===0)return;const n=this.mAx[e*3],o=this.mAx[e*3+1],a=this.mAx[e*3+2],h=this.piv[e*3],c=this.piv[e*3+1],f=this.piv[e*3+2],l=to[e]*i,p=Xs[e]*i,d=this.mk2,m=ce(l),u=re(l),w=ce(p),v=re(p);F0(d,0,this.kAx[e*3],this.kAx[e*3+1],this.kAx[e*3+2],-n,-o,-a,m,u);for(const F of[0,3])s[F]-=h,s[F+1]-=c,s[F+2]-=f,os(s,F,-n,-o,-a,m,u,d,w,v),s[F]+=h,s[F+1]+=c,s[F+2]+=f;os(s,6,-n,-o,-a,m,u,d,w,v)}bindOf(t,e,s,i=!1){const n=this.X,o=this.Y,a=this.Z,h=i?[0,0,0]:this.wrist;for(let c=0;c<3;c++)s[c]=h[c]+n[c]*t[e]+o[c]*t[e+1]+a[c]*t[e+2]}sv=new Float64Array(9);su=new Float64Array(9);sz=new Float64Array(3);sq=new Float64Array(3);sb=new Float64Array(3);sk=new Float64Array(3);sm=new Float64Array(3);fk(t,e,s,i,n,o){const a=this.sv,h=this.su,c=this.sz,f=this.sb;if(a.set(this.seg.subarray(e*9,e*9+9)),i&&h.set(this.up.subarray(e*9,e*9+9)),f[0]=this.base[e*3],f[1]=this.base[e*3+1],f[2]=this.base[e*3+2],c[0]=0,c[1]=0,c[2]=1,e===0){const z=t[24],T=t[23],k=this.kAb,L=this.sq,_=this.sm;L.set(this.q0),Tn(a,i?h:null,L,k[0],k[1],k[2],z),Tn(a,i?h:null,L,0,0,-1,T);const b=ge(a[0],a[1],a[2]);_[0]=a[0]/b,_[1]=a[1]/b,_[2]=a[2]/b,Tn(a,i?h:null,L,_[0],_[1],_[2],this.thumbPron(T,z));let W=a[1]*L[2]-a[2]*L[1],P=a[2]*L[0]-a[0]*L[2],y=a[0]*L[1]-a[1]*L[0];const M=ge(W,P,y)||1;W/=M,P/=M,y/=M,n[0]=W,n[1]=P,n[2]=y,o[0]=L[0],o[1]=L[1],o[2]=L[2];const g=t[25],S=t[25]+t[26];s[0]=f[0],s[1]=f[1],s[2]=f[2],s[3]=s[0]+a[0],s[4]=s[1]+a[1],s[5]=s[2]+a[2];let q=ce(g),D=re(g);if(F0(a,3,a[3],a[4],a[5],W,P,y,q,D),i){for(let B=0;B<3;B++)i[B]=h[B];F0(i,3,h[3],h[4],h[5],W,P,y,q,D)}s[6]=s[3]+a[3],s[7]=s[4]+a[4],s[8]=s[5]+a[5],q=ce(S),D=re(S),F0(a,6,a[6],a[7],a[8],W,P,y,q,D),i&&F0(i,6,h[6],h[7],h[8],W,P,y,q,D),s[9]=s[6]+a[6],s[10]=s[7]+a[7],s[11]=s[8]+a[8];return}const l=i0(e),p=t[S0];if(Xs[e]&&p!==0){const z=this.mAx[e*3],T=this.mAx[e*3+1],k=this.mAx[e*3+2],L=this.piv[e*3],_=this.piv[e*3+1],b=this.piv[e*3+2],W=to[e]*p,P=Xs[e]*p,y=this.sk,M=ce(W),g=re(W);F0(y,0,this.kAx[e*3],this.kAx[e*3+1],this.kAx[e*3+2],-z,-T,-k,M,g);const S=ce(P),q=re(P);for(let D=0;D<9;D+=3)os(a,D,-z,-T,-k,M,g,y,S,q),i&&os(h,D,-z,-T,-k,M,g,y,S,q);os(c,0,-z,-T,-k,M,g,y,S,q),f[0]-=L,f[1]-=_,f[2]-=b,os(f,0,-z,-T,-k,M,g,y,S,q),f[0]+=L,f[1]+=_,f[2]+=b}const d=t[l];if(d!==0){const z=ce(d),T=re(d);for(let k=0;k<9;k+=3)F0(a,k,a[k],a[k+1],a[k+2],c[0],c[1],c[2],z,T),i&&F0(h,k,h[k],h[k+1],h[k+2],c[0],c[1],c[2],z,T)}o[0]=c[0],o[1]=c[1],o[2]=c[2];let m=a[1]*c[2]-a[2]*c[1],u=a[2]*c[0]-a[0]*c[2],w=a[0]*c[1]-a[1]*c[0];const v=ge(m,u,w)||1;m/=v,u/=v,w/=v,n[0]=m,n[1]=u,n[2]=w,s[0]=f[0],s[1]=f[1],s[2]=f[2];let F=0;for(let z=0;z<3;z++){F+=t[l+1+z];const T=ce(F),k=re(F);F0(a,z*3,a[z*3],a[z*3+1],a[z*3+2],m,u,w,T,k),i&&F0(i,z*3,h[z*3],h[z*3+1],h[z*3+2],m,u,w,T,k),s[z*3+3]=s[z*3]+a[z*3],s[z*3+4]=s[z*3+1]+a[z*3+1],s[z*3+5]=s[z*3+2]+a[z*3+2]}}}function D1(r,t,e,s,i){if(t>=0){const f=Math.abs(r);if(f<=e)return i[0]=0,i[1]=1,t;const l=f-e,p=Math.sqrt(l*l+t*t)||1e-9;return i[0]=(r<0?-l:l)/p,i[1]=t/p,p}const n=Math.sqrt(r*r/(e*e)+t*t/(s*s))||1e-9,o=r/(e*e*n),a=t/(s*s*n),h=Math.sqrt(o*o+a*a)||1e-9,c=(n-1)/h;return c<0&&t>c?(i[0]=0,i[1]=1,t):(i[0]=o/h,i[1]=a/h,c)}const Ce=new Float64Array(2),no=()=>({lay:new Float64Array(5),tgt:new Float64Array(15),w:new Float64Array(5),rest:new Float64Array(Bt),wr:new Float64Array(Bt),free:0,resting:new Uint8Array(5),floor:new Float64Array(4),clear:0,priorMu:null,priorP:null,wp:0}),Ds=S0,H0=Bt-S0,On=new Float64Array(H0),io=new Float64Array(H0);function N1(r,t,e){if(e<=0)return;const s=H0,i=i0(t)+1-Ds,n=[i,i+1,i+2],o=(m,u)=>r[n[m]*s+n[u]],a=o(1,1)*o(2,2)-o(1,2)*o(2,1),h=o(0,2)*o(2,1)-o(0,1)*o(2,2),c=o(0,1)*o(1,2)-o(0,2)*o(1,1),f=o(0,0)*a+o(1,0)*h+o(2,0)*c;if(!(Math.abs(f)>1e-18))return;const l=[a,h,c,o(1,2)*o(2,0)-o(1,0)*o(2,2),o(0,0)*o(2,2)-o(0,2)*o(2,0),o(0,2)*o(1,0)-o(0,0)*o(1,2),o(1,0)*o(2,1)-o(1,1)*o(2,0),o(0,1)*o(2,0)-o(0,0)*o(2,1),o(0,0)*o(1,1)-o(0,1)*o(1,0)].map(m=>m/f),p=V1;for(let m=0;m<s;m++)for(let u=0;u<3;u++)p[m*3+u]=r[m*s+n[0]]*l[u]+r[m*s+n[1]]*l[3+u]+r[m*s+n[2]]*l[6+u];const d=m=>m===n[0]||m===n[1]||m===n[2];for(let m=0;m<s;m++)for(let u=0;u<s;u++){const w=r[m*s+u],v=d(m)||d(u)?0:w-(p[m*3]*r[n[0]*s+u]+p[m*3+1]*r[n[1]*s+u]+p[m*3+2]*r[n[2]*s+u]);oo[m*s+u]=w+(v-w)*e}r.set(oo)}const V1=new Float64Array(H0*3),oo=new Float64Array(H0*H0);class ao{x=new Float64Array(Bt);lam=.001;ready=!1;miss=new Float64Array(5);iters=0;P=new Float64Array(60);K=new Float64Array(15);Zf=new Float64Array(15);T=new Float64Array(15);J=new Float64Array(15*Bt);H=new Float64Array(Bt*Bt);g=new Float64Array(Bt);A=new Float64Array(Bt*Bt);dx=new Float64Array(Bt);xn=new Float64Array(Bt);R=new Float64Array(9);Rd=new Float64Array(27);Rq=new Float64Array(9);fP=new Float64Array(12);fK=new Float64Array(3);fZ=new Float64Array(3);xt=new Float64Array(Bt);b=new Float64Array(Bt);act=new Int32Array(Bt)}function Ge(r,t,e,s,i=0){const n=ge(r,t,e);if(n<1e-9){s.fill(0,i,i+9),s[i]=s[i+4]=s[i+8]=1;return}const o=r/n,a=t/n,h=e/n,c=ce(n),f=re(n),l=1-c;s[i]=c+o*o*l,s[i+1]=o*a*l-h*f,s[i+2]=o*h*l+a*f,s[i+3]=a*o*l+h*f,s[i+4]=c+a*a*l,s[i+5]=a*h*l-o*f,s[i+6]=h*o*l-a*f,s[i+7]=h*a*l+o*f,s[i+8]=c+h*h*l}const R1=.6,C1=1,ro=.7,G1=.02,H1=.45,Y1=1,U1=Int32Array.from([0,1,2,3,4,5]),co=.1,Ss={band:6,dip:4,web:15,apart:12,gap:.6},K1=.26,Ke=[0,1].map(r=>[0,1,2,3,4].map(t=>{const e=t===0?23:7+4*(t-1),s=[];return r&&s.push(0,1,2,3,4,5),t>=3&&s.push(S0),s.push(e,e+1,e+2,e+3),Int32Array.from(s)})),$1=[0,1].map(r=>[0,1,2].map(t=>Int32Array.from([...new Set([...Ke[r][t+1],...Ke[r][t+2]])]))),X0=new Float64Array(Bt);function Zs(r,t,e,s,i){r[s*Bt+s]+=i*i,t[s]+=i*e}function Js(r,t,e,s,i,n,o){const a=Bt;r[s*a+s]+=i*i,r[n*a+n]+=o*o,r[s*a+n]+=i*o,r[n*a+s]+=i*o,t[s]+=i*e,t[n]+=o*e}function He(r,t,e,s){const i=Bt;for(let n=0;n<s.length;n++){const o=s[n],a=X0[o];if(a===0)continue;t[o]+=a*e;const h=o*i;for(let c=0;c<s.length;c++)r[h+s[c]]+=a*X0[s[c]]}}function Qs(r,t,e,s,i){const n=t.P,o=t.K,a=t.Zf,h=t.T,c=t.R,f=t.J,l=t.H,p=t.g,d=Bt,m=t.fP,u=Ss.band,w=Ss.dip,v=Ss.web,F=Ss.apart,z=Ss.gap;Ge(s[3],s[4],s[5],c);for(let b=0;b<5;b++){r.fk(s,b,m,null,t.fK,t.fZ),n.set(m,b*12),o.set(t.fK,b*3),a.set(t.fZ,b*3);const W=m[9],P=m[10],y=m[11];h[b*3]=s[0]+c[0]*W+c[1]*P+c[2]*y,h[b*3+1]=s[1]+c[3]*W+c[4]*P+c[5]*y,h[b*3+2]=s[2]+c[6]*W+c[7]*P+c[8]*y}const T=e.free>0?1:0;let k=0;if(i){l.fill(0),p.fill(0),f.fill(0);const b=t.Rd,W=t.xt;T&&(Ge(s[3]+1e-5,s[4],s[5],b,0),Ge(s[3],s[4]+1e-5,s[5],b,9),Ge(s[3],s[4],s[5]+1e-5,b,18));for(let P=0;P<5;P++){const y=P*3*d,M=P*12,g=n[M+9],S=n[M+10],q=n[M+11];if(T){f[y]=1,f[y+d+1]=1,f[y+2*d+2]=1;const $=c[0]*g+c[1]*S+c[2]*q,j=c[3]*g+c[4]*S+c[5]*q,H=c[6]*g+c[7]*S+c[8]*q;for(let V=0;V<3;V++){const A=V*9;f[y+3+V]=(b[A]*g+b[A+1]*S+b[A+2]*q-$)/1e-5,f[y+d+3+V]=(b[A+3]*g+b[A+4]*S+b[A+5]*q-j)/1e-5,f[y+2*d+3+V]=(b[A+6]*g+b[A+7]*S+b[A+8]*q-H)/1e-5}}const D=o[P*3],B=o[P*3+1],C=o[P*3+2];for(let $=P===0?1:0;$<3;$++){const j=P===0?24+$:i0(P)+1+$,H=g-n[M+$*3],V=S-n[M+$*3+1],A=q-n[M+$*3+2],G=B*A-C*V,I=C*H-D*A,tt=D*V-B*H;f[y+j]=c[0]*G+c[1]*I+c[2]*tt,f[y+d+j]=c[3]*G+c[4]*I+c[5]*tt,f[y+2*d+j]=c[6]*G+c[7]*I+c[8]*tt}if(P>0){const $=i0(P),j=a[P*3],H=a[P*3+1],V=a[P*3+2],A=g-n[M],G=S-n[M+1],I=q-n[M+2],tt=H*I-V*G,ot=V*A-j*I,Q=j*G-H*A;f[y+$]=c[0]*tt+c[1]*ot+c[2]*Q,f[y+d+$]=c[3]*tt+c[4]*ot+c[5]*Q,f[y+2*d+$]=c[6]*tt+c[7]*ot+c[8]*Q}for(let $=0;$<2;$++){const j=P===0?23+$:P>=3&&$===0?S0:-1;if(j<0)continue;W.set(s),W[j]+=1e-5,r.fk(W,P,m,null,t.fK,t.fZ);const H=(m[9]-g)/1e-5,V=(m[10]-S)/1e-5,A=(m[11]-q)/1e-5;f[y+j]=c[0]*H+c[1]*V+c[2]*A,f[y+d+j]=c[3]*H+c[4]*V+c[5]*A,f[y+2*d+j]=c[6]*H+c[7]*V+c[8]*A}}}for(let b=0;b<5;b++){const W=e.w[b];if(W<=0)continue;const P=Ke[T][b];for(let y=0;y<3;y++){const M=1e3*W*(h[b*3+y]-e.tgt[b*3+y]);if(k+=M*M,!i)continue;const g=b*3*d+y*d;for(let S=0;S<P.length;S++)X0[P[S]]=1e3*W*f[g+P[S]];He(l,p,M,P)}}for(let b=6;b<d;b++){const W=e.wr[b];if(W<=0)continue;const P=b>=23?0:1+(b-7>>2);if(P>0&&e.resting[P]&&b===i0(P)+1){const M=(P>1?1:0)+(P<4?1:0),g=W/Math.sqrt(M);for(let S=-1;S<=1;S+=2){const q=P+S;if(q<1||q>4)continue;const D=i0(q)+1,B=Ji.drag[S<0?P-2:P-1],C=g*(s[b]-e.rest[b]-B*(s[D]-e.rest[D]));k+=C*C,i&&Js(l,p,C,b,g,D,-g*B)}continue}const y=W*(s[b]-e.rest[b]);k+=y*y,i&&Zs(l,p,y,b,W)}if(e.wp>0&&e.priorP&&e.priorMu){const b=e.priorP,W=e.priorMu,P=e.wp*e.wp;for(let M=0;M<H0;M++)On[M]=s[Ds+M]-W[M];let y=0;for(let M=0;M<H0;M++){let g=0;const S=M*H0;for(let q=0;q<H0;q++)g+=b[S+q]*On[q];io[M]=g,y+=g*On[M]}if(k+=P*y,i)for(let M=0;M<H0;M++){p[Ds+M]+=P*io[M];const g=M*H0,S=(Ds+M)*d+Ds;for(let q=0;q<H0;q++)l[S+q]+=P*b[g+q]}}for(let b=6;b<d;b++){const W=s[b],P=W>r.okHi[b]?W-r.okHi[b]:W<r.okLo[b]?W-r.okLo[b]:0;if(P===0)continue;const y=u*P;k+=y*y,i&&Zs(l,p,y,b,u)}for(let b=1;b<=4;b++){const W=i0(b),P=w*(s[W+3]-so*s[W+2]);k+=P*P,i&&Js(l,p,P,W+3,w,W+2,-w*so)}for(let b=1;b<4;b++){const W=i0(b),P=i0(b+1),y=s[W]-s[P],M=y>cn.web[b-1]?y-cn.web[b-1]:y<-.05?y+.05:0;if(M!==0){const C=v*M;k+=C*C,i&&Js(l,p,C,W,v,P,-v)}const g=W+1,S=P+1,q=s[g]-s[S],D=Ji.apart[b-1],B=q>D?q-D:q<-D?q+D:0;if(B!==0){const C=F*B;k+=C*C,i&&Js(l,p,C,g,F,S,-F)}}const L=K1*r.width;for(let b=1;b<4;b++){const W=h[b*3]-h[b*3+3],P=h[b*3+1]-h[b*3+4],y=h[b*3+2]-h[b*3+5],M=ge(W,P,y);if(M>=L||M<1e-6)continue;const g=1e3*z*(L-M);if(k+=g*g,!i)continue;const S=W/M,q=P/M,D=y/M,B=$1[T][b-1],C=b*3*d,$=(b+1)*3*d;for(let j=0;j<B.length;j++){const H=B[j];X0[H]=-1e3*z*(S*(f[C+H]-f[$+H])+q*(f[C+d+H]-f[$+d+H])+D*(f[C+2*d+H]-f[$+2*d+H]))}He(l,p,g,B)}if(e.clear>0){const b=e.floor;for(let W=0;W<5;W++){const P=1-Math.min(1,e.w[W]);if(P<=0)continue;const y=b[0]*h[W*3]+b[1]*h[W*3+1]+b[2]*h[W*3+2]-b[3];if(y>=e.clear)continue;const M=1e3*C1*P,g=M*(e.clear-y);if(k+=g*g,!i)continue;const S=Ke[T][W],q=W*3*d;for(let D=0;D<S.length;D++){const B=S[D];X0[B]=-M*(b[0]*f[q+B]+b[1]*f[q+d+B]+b[2]*f[q+2*d+B])}He(l,p,g,S)}}if(e.clear>0){const b=e.floor,W=t.xt,P=t.fP,y=t.Rq;for(let M=1;M<=4;M++){const g=e.lay[M];if(g<=0)continue;const S=M*12,q=Ke[T][M];for(const D of[1,2]){const B=(H,V,A,G)=>{const I=H[V+D*3],tt=H[V+D*3+1],ot=H[V+D*3+2],Q=G[0]+A[0]*I+A[1]*tt+A[2]*ot,Y=G[1]+A[3]*I+A[4]*tt+A[5]*ot,Z=G[2]+A[6]*I+A[7]*tt+A[8]*ot;return b[0]*Q+b[1]*Y+b[2]*Z-b[3]},C=B(n,S,c,s),$=1e3*R1*g,j=$*(C-e.clear);if(k+=j*j,!!i){for(let H=0;H<q.length;H++){const V=q[H];W.set(s),W[V]+=1e-5,r.fk(W,M,P,null,t.fK,t.fZ),Ge(W[3],W[4],W[5],y),X0[V]=$*(B(P,0,y,W)-C)/1e-5}He(l,p,j,q)}}}}const _=e.neck;if(_&&_[16]>0){const b=1e3*Y1*_[16],W=t.Rd,P=(q,D,B)=>{const C=q-_[0],$=D-_[1],j=B-_[2];return D1(C*_[9]+$*_[10]+j*_[11],C*_[6]+$*_[7]+j*_[8],_[12],_[13],Ce)};if(T){const q=r.palmPts;for(let D=0;D<q.length;D+=3){const B=q[D],C=q[D+1],$=q[D+2],j=s[0]+c[0]*B+c[1]*C+c[2]*$,H=s[1]+c[3]*B+c[4]*C+c[5]*$,V=s[2]+c[6]*B+c[7]*C+c[8]*$,A=P(j,H,V);if(A>=_[14])continue;const G=b*(_[14]-A);if(k+=G*G,!i)continue;const I=Ce[0]*_[9]+Ce[1]*_[6],tt=Ce[0]*_[10]+Ce[1]*_[7],ot=Ce[0]*_[11]+Ce[1]*_[8];X0[0]=-b*I,X0[1]=-b*tt,X0[2]=-b*ot;for(let Q=0;Q<3;Q++){const Y=Q*9,Z=(W[Y]*B+W[Y+1]*C+W[Y+2]*$-(j-s[0]))/1e-5,ht=(W[Y+3]*B+W[Y+4]*C+W[Y+5]*$-(H-s[1]))/1e-5,At=(W[Y+6]*B+W[Y+7]*C+W[Y+8]*$-(V-s[2]))/1e-5;X0[3+Q]=-b*(I*Z+tt*ht+ot*At)}He(l,p,G,U1)}}const y=t.xt,M=t.fP,g=t.Rq;for(let q=0;q<5;q++){const D=q*12,B=Ke[T][q];for(const C of q===0?[1,2]:[0,1]){const $=(I,tt,ot,Q)=>{const Y=I[tt+C*3],Z=I[tt+C*3+1],ht=I[tt+C*3+2];return P(Q[0]+ot[0]*Y+ot[1]*Z+ot[2]*ht,Q[1]+ot[3]*Y+ot[4]*Z+ot[5]*ht,Q[2]+ot[6]*Y+ot[7]*Z+ot[8]*ht)},j=$(n,D,c,s),H=q===1&&C===0&&!(_[18]>0)?_[17]:0,V=_[15]+.003;if(C>0&&e.lay[q]>.5||j>=_[15]&&!(H>0&&j>V))continue;const A=j<_[15]?b*(_[15]-j):-b*H*(j-V);if(k+=A*A,!i)continue;const G=j<_[15]?-b:-b*H;for(let I=0;I<B.length;I++){const tt=B[I];y.set(s),y[tt]+=1e-5,r.fk(y,q,M,null,t.fK,t.fZ),Ge(y[3],y[4],y[5],g),X0[tt]=G*($(M,0,g,y)-j)/1e-5}He(l,p,A,B)}}const S=_.length>18?_[18]:0;if(S>0&&_[17]>0){const q=Ke[T][1],D=_[15]+.003,B=1-S,C=(j,H,V,A)=>{const G=j[H]*B+j[H+3]*S,I=j[H+1]*B+j[H+4]*S,tt=j[H+2]*B+j[H+5]*S;return P(A[0]+V[0]*G+V[1]*I+V[2]*tt,A[1]+V[3]*G+V[4]*I+V[5]*tt,A[2]+V[6]*G+V[7]*I+V[8]*tt)},$=C(n,12,c,s);if($>D){const j=-b*_[17],H=j*($-D);if(k+=H*H,i){for(let V=0;V<q.length;V++){const A=q[V];y.set(s),y[A]+=1e-5,r.fk(y,1,M,null,t.fK,t.fZ),Ge(y[3],y[4],y[5],g),X0[A]=j*(C(M,0,g,y)-$)/1e-5}He(l,p,H,q)}}}}if(T){const b=ro/(G1*e.free),W=ro/(H1*e.free);for(let P=0;P<3;P++){const y=b*s[P],M=W*s[3+P];k+=y*y+M*M,i&&(Zs(l,p,y,P,b),Zs(l,p,M,3+P,W))}}return k}function I1(r,t,e,s){for(let i=0;i<s;i++){const n=i*s;let o=r[n+i];for(let c=0;c<i;c++)o-=r[n+c]*r[n+c];if(o<=1e-14)return!1;const a=Math.sqrt(o),h=1/a;r[n+i]=a;for(let c=i+1;c<s;c++){const f=c*s;let l=r[f+i];for(let p=0;p<i;p++)l-=r[f+p]*r[n+p];r[f+i]=l*h}}for(let i=0;i<s;i++){const n=i*s;let o=t[i];for(let a=0;a<i;a++)o-=r[n+a]*e[a];e[i]=o/r[n+i]}for(let i=s-1;i>=0;i--){let n=e[i];for(let o=i+1;o<s;o++)n-=r[o*s+i]*e[o];e[i]=n/r[i*s+i]}return!0}function lo(r,t,e,s=4){const i=Bt,n=t.x,o=r.lo,a=r.hi,h=e.free>0?0:6;for(let z=0;z<i;z++)(!Number.isFinite(e.rest[z])||!Number.isFinite(e.wr[z]))&&(e.rest[z]=(o[z]+a[z])/2,e.wr[z]=0);if(t.ready&&!(Number.isFinite(t.lam)&&n.every(Number.isFinite))&&(t.ready=!1),!t.ready){for(let z=0;z<i;z++)n[z]=Number.isFinite(e.rest[z])?e.rest[z]:(o[z]+a[z])/2;for(let z=0;z<6;z++)n[z]=0;t.ready=!0,t.lam=.001}r.built&&t.lam>co&&(t.lam=co);for(let z=0;z<i;z++)n[z]=z<h?0:Math.min(a[z],Math.max(o[z],n[z]));let c=Qs(r,t,e,n,!0),f=!1,l=0;const p=t.act,d=t.A,m=t.b,u=t.dx,w=t.xn,v=t.H,F=t.g;for(;l<s;l++){let z=0;for(let b=0;b<5;b++)e.w[b]>0&&(z=Math.max(z,ge(t.T[b*3]-e.tgt[b*3],t.T[b*3+1]-e.tgt[b*3+1],t.T[b*3+2]-e.tgt[b*3+2])));let T=0;for(let b=h;b<i;b++)T=Math.max(T,Math.abs(F[b]));if(z<2e-4&&T<.004)break;let k=0;for(let b=h;b<i;b++)n[b]<=o[b]+1e-9&&F[b]>0||n[b]>=a[b]-1e-9&&F[b]<0||(p[k++]=b);let L=!1,_=0;for(let b=0,W=e.wp>0?8:5;b<W&&!L;b++){for(let g=0;g<k;g++){const S=p[g]*i;for(let q=0;q<k;q++)d[g*k+q]=v[S+p[q]];d[g*k+g]+=t.lam*(v[S+p[g]]+.001),m[g]=-F[p[g]]}if(!I1(d,m,u,k)){t.lam*=10;continue}let P=0;for(let g=0;g<k;g++)P=Math.max(P,Math.abs(u[g])/(p[g]<3?.02:.25));const y=P>1?1/P:1;w.set(n);for(let g=0;g<k;g++){const S=p[g];w[S]=Math.min(a[S],Math.max(o[S],n[S]+u[g]*y))}const M=Qs(r,t,e,w,!1);M<c?(_=(c-M)/Math.max(c,1e-9),n.set(w),c=M,L=!0,f=!1,t.lam=Math.max(1e-6,t.lam/4)):(t.lam=Math.min(1e6,t.lam*6),f=!0)}if(!L)break;if(_<.01){l++;break}c=Qs(r,t,e,n,!0)}t.iters=l,e.free>0,f&&Qs(r,t,e,n,!1);for(let z=0;z<5;z++)t.miss[z]=ge(t.T[z*3]-e.tgt[z*3],t.T[z*3+1]-e.tgt[z*3+1],t.T[z*3+2]-e.tgt[z*3+2]);return c}const Ws={mu:new Float64Array([.272716,-.112629,.422956,.669563,.164982,-.037291,.55785,.612801,.29656,-.078112,.615939,.618236,.274737,-.236574,.594978,.358967,.263261,-.20313,-.161796,.373303,.275191]),P:new Float64Array([27.5907,7.51475,.17309,.858673,3.15605,5.93724,-5.77038,-3.22415,-1.62656,5.74086,-4.06821,-4.98497,-4.94711,-2.94333,3.98901,7.31387,.448462,-6.71407,2.31457,4.77486,.0107109,7.51475,79.6362,5.27712,-.178025,1.63582,8.51553,-.412588,.870735,4.09286,6.38749,-5.52251,-1.29755,-3.27695,10.4648,2.77576,2.88612,6.86466,.452405,.422181,5.52967,-.0914178,.17309,5.27712,11.8392,7.71558,2.14638,.713827,-6.0328,-4.74427,-1.878,-1.47121,-1.54958,-.324554,.164206,-.248184,-1.44242,1.17586,.0473492,.405084,-1.16878,2.28869,-1.85471,.858673,-.178025,7.71558,8.8765,-.184644,4.74065,-5.25582,-5.05858,-2.49625,1.38615,.88352,-.92218,.180051,-2.56018,-1.50673,1.07279,2.08522,-.714812,.290335,1.5579,-.374044,3.15605,1.63582,2.14638,-.184644,30.8072,.0824666,-2.60393,-3.10432,-4.12403,-4.25591,-.539598,1.24051,1.96155,-2.16967,-.789364,-1.1485,-10.8139,4.44161,.108335,-1.9825,-.117129,5.93724,8.51553,.713827,4.74065,.0824666,61.8179,-1.10952,-5.70007,-4.19217,25.078,18.32,5.21904,5.65224,-10.563,-14.3733,-1.71421,-2.07499,-7.50096,.529582,2.8374,-1.16762,-5.77038,-.412588,-6.0328,-5.25582,-2.60393,-1.10952,27.396,18.3112,16.099,11.779,-15.7889,-10.1489,-8.17091,-.44066,-3.822,-3.00785,-5.03889,-1.41492,-.959543,-.92991,.03235,-3.22415,.870735,-4.74427,-5.05858,-3.10432,-5.70007,18.3112,20.2731,16.6589,7.52325,-10.9167,-12.7835,-9.12032,-.450995,-2.9183,-2.34278,-2.15236,-1.9061,-.412029,-1.24847,.154609,-1.62656,4.09286,-1.878,-2.49625,-4.12403,-4.19217,16.099,16.6589,26.8997,8.39112,-10.7945,-12.5747,-12.4977,-.176324,-1.09716,-2.10867,-2.34076,-.0122133,-.877726,-2.73748,.981089,5.74086,6.38749,-1.47121,1.38615,-4.25591,25.078,11.779,7.52325,8.39112,52.0268,-6.94602,-16.5933,-13.8669,-3.86715,1.27418,4.19033,10.9102,-9.89796,-2.18553,.223049,-1.19642,-4.06821,-5.52251,-1.54958,.88352,-.539598,18.32,-15.7889,-10.9167,-10.7945,-6.94602,41.4952,25.318,21.5683,.874283,-18.4342,-10.5268,-7.15682,-3.5351,-.140578,-1.16341,-.73543,-4.98497,-1.29755,-.324554,-.92218,1.24051,5.21904,-10.1489,-12.7835,-12.5747,-16.5933,25.318,30.9128,22.5134,6.0235,-11.6145,-12.544,-12.7304,-1.34031,.543825,-1.45941,.246547,-4.94711,-3.27695,.164206,.180051,1.96155,5.65224,-8.17091,-9.12032,-12.4977,-13.8669,21.5683,22.5134,38.1361,4.44788,-7.12947,-7.84753,-16.9232,-2.2004,-.252478,-4.32201,.929074,-2.94333,10.4648,-.248184,-2.56018,-2.16967,-10.563,-.44066,-.450995,-.176324,-3.86715,.874283,6.0235,4.44788,44.83,10.9672,-6.25157,-5.37104,-6.09553,-5.14155,-3.62535,-2.0373,3.98901,2.77576,-1.44242,-1.50673,-.789364,-14.3733,-3.822,-2.9183,-1.09716,1.27418,-18.4342,-11.6145,-7.12947,10.9672,26.9051,11.7629,9.02543,-.316528,-1.08057,-1.89728,.524461,7.31387,2.88612,1.17586,1.07279,-1.1485,-1.71421,-3.00785,-2.34278,-2.10867,4.19033,-10.5268,-12.544,-7.84753,-6.25157,11.7629,17.5035,3.41741,.443452,-.833513,2.15145,-1.12393,.448462,6.86466,.0473492,2.08522,-10.8139,-2.07499,-5.03889,-2.15236,-2.34076,10.9102,-7.15682,-12.7304,-16.9232,-5.37104,9.02543,3.41741,80.5694,-1.92889,1.25232,-2.44226,2.91328,-6.71407,.452405,.405084,-.714812,4.44161,-7.50096,-1.41492,-1.9061,-.0122133,-9.89796,-3.5351,-1.34031,-2.2004,-6.09553,-.316528,.443452,-1.92889,41.4121,8.0841,3.90333,3.4349,2.31457,.422181,-1.16878,.290335,.108335,.529582,-.959543,-.412029,-.877726,-2.18553,-.140578,.543825,-.252478,-5.14155,-1.08057,-.833513,1.25232,8.0841,10.3194,.842027,3.34477,4.77486,5.52967,2.28869,1.5579,-1.9825,2.8374,-.92991,-1.24847,-2.73748,.223049,-1.16341,-1.45941,-4.32201,-3.62535,-1.89728,2.15145,-2.44226,3.90333,.842027,14.8569,-3.51781,.0107109,-.0914178,-1.85471,-.374044,-.117129,-1.16762,.03235,.154609,.981089,-1.19642,-.73543,.246547,.929074,-2.0373,.524461,-1.12393,2.91328,3.4349,3.34477,-3.51781,7.05152])},b0=(r,t)=>[r.o[0]+r.x[0]*t[0]+r.y[0]*t[1]+r.z[0]*t[2],r.o[1]+r.x[1]*t[0]+r.y[1]*t[1]+r.z[1]*t[2],r.o[2]+r.x[2]*t[0]+r.y[2]*t[1]+r.z[2]*t[2]],l0=(r,t)=>[r.x[0]*t[0]+r.y[0]*t[1]+r.z[0]*t[2],r.x[1]*t[0]+r.y[1]*t[1]+r.z[1]*t[2],r.x[2]*t[0]+r.y[2]*t[1]+r.z[2]*t[2]],as=(r,t)=>{const e=X(t,r.o);return[ct(e,r.x),ct(e,r.y),ct(e,r.z)]},En=(r,t,e)=>e===0?r:{o:r.o,x:pt(r.x,t,e),y:pt(r.y,t,e),z:pt(r.z,t,e)};function qs(r,t,e,s){let i=En(r,r.y,t);return i=En(i,i.x,e),En(i,i.z,s)}const A0=Math.PI*2;function O0(r,t,e,s,i,n){const o=r-e;if(i<.999){const c=s*Math.sqrt(1-i*i),f=Math.exp(-i*s*n),l=Math.cos(c*n),p=Math.sin(c*n),d=(t+i*s*o)/c;return[e+f*(o*l+d*p),f*((d*c-o*i*s)*l-(o*c+d*i*s)*p)]}const a=Math.exp(-s*n),h=t+s*o;return[e+a*(o+h*n),a*(t-h*s*n)]}const x0=()=>({hand:[[0,0,0],[0,0,0]],palm:[[0,0,0],[0,0,0]],curl:[0,0],grip:[0,0],leg:[[0,0,0,0],[0,0,0,0]],elbow:[[0,0,0],[0,0,0]],over:0,arch:0,twist:0,bend:0,hipPitch:0,headYaw:0,headPitch:0,pitch:0,roll:0,lift:0}),j1=["over","arch","twist","bend","hipPitch","headYaw","headPitch","pitch","roll","lift"];function o0(r,t,e){if(!(e<=1e-5)){for(let s=0;s<2;s++){for(let i=0;i<3;i++)r.hand[s][i]+=t.hand[s][i]*e,r.palm[s][i]+=t.palm[s][i]*e,r.elbow[s][i]+=t.elbow[s][i]*e;r.curl[s]+=t.curl[s]*e,r.grip[s]+=t.grip[s]*e;for(let i=0;i<4;i++)r.leg[s][i]+=t.leg[s][i]*e}for(const s of j1)r[s]+=t[s]*e}}function le(r,t){const e=t.length;r-=Math.floor(r);let s=0;for(let _=0;_<e;_++)t[_][0]<=r&&(s=_);const i=_=>[t[(_%e+e)%e][0]+Math.floor(_/e),t[(_%e+e)%e][1]],[n,o]=i(s-1),[a,h]=i(s),[c,f]=i(s+1),[l,p]=i(s+2),d=c-a,m=(r-a)/d,u=m*m,w=u*m,v=2*w-3*u+1,F=w-2*u+m,z=-2*w+3*u,T=w-u,k=d/(c-n),L=d/(l-a);return h.map((_,b)=>_*v+(f[b]-o[b])*k*F+f[b]*z+(p[b]-h[b])*L*T)}const We=(r,t)=>[r[0]*t,r[1],r[2]];function X1(r){const t=x0(),e=r*Math.PI*2*.7,s=Math.sin(e),i=Math.cos(e);for(const n of[0,1]){const o=n===0?1:-1,a=r*Math.PI*2*.55+n*Math.PI;t.hand[n]=[o*(.3+.08*s),-.27+.02*i,.2+.03*i],t.palm[n]=[o*.55*i,-1,0],t.curl[n]=.2,t.leg[n]=[.45+.12*Math.sin(a),.95+.28*Math.cos(a),.2,.35]}return t.arch=.02,t}const Z1=[[0,[.06,.46,.1]],[.14,[.3,.38,.14]],[.28,[.22,.08,.3]],[.38,[.05,.16,.26]],[.52,[.06,.46,.1]],[.8,[.06,.47,.1]]],J1=[[0,[0,.1,1]],[.14,[.8,0,.6]],[.28,[-.6,-.5,.6]],[.38,[-1,0,.2]],[.52,[0,.1,1]],[.8,[0,.1,1]]],Q1=[[0,[0,.06,-.06,1]],[.28,[.05,.25,-.03,.8]],[.42,[.45,1.9,.14,.1]],[.52,[.15,.9,.4,.2]],[.62,[0,.08,-.04,1]],[.8,[0,.06,-.06,1]]];function tc(r){const t=x0(),e=le(r,Z1),s=le(r,J1),i=le(r,Q1);for(const o of[0,1]){const a=o===0?1:-1;t.hand[o]=We(e,a),t.palm[o]=We(s,a),t.curl[o]=.15,t.leg[o]=[i[0],Math.max(.03,i[1]),i[2],i[3]]}const n=rn(r,.08,.42);return t.arch=.12+.18*n,t.pitch=-.16*n,t.headPitch=.1*n,t.lift=.05*n,t}const ec=[[0,[.1,.45,.12]],[.15,[.06,.32,.26]],[.32,[0,.04,.27]],[.45,[.13,-.38,.14]],[.55,[.24,-.3,-.08]],[.75,[.33,.06,-.18]],[.9,[.18,.38,-.02]]],sc=[[0,[.5,0,-1]],[.5,[.5,0,-1]]],nc=[[0,[0,0,1]],[.15,[0,-.5,.9]],[.45,[0,-1,.2]],[.55,[-.8,-.5,.2]],[.75,[-.25,-.95,.15]],[.9,[.15,-.3,1]]];function ic(r){const t=x0();for(const e of[0,1]){const s=e===0?1:-1,i=r+(e===0?0:.5),n=r*Math.PI*6+e*Math.PI;t.hand[e]=We(le(i,ec),s),t.palm[e]=We(le(i,nc),s),t.curl[e]=.12,t.elbow[e]=We(le(i,sc),s),t.leg[e]=[.04+.16*Math.sin(n),Math.max(.03,.18+.14*Math.sin(n+1.2)),-.05,1]}return t.roll=-.5*Math.sin(r*Math.PI*2),t.headYaw=-.7*rn(r,.12,.45),t.arch=.05,t.lift=-.12,t}function oc(r){const t=x0();for(const e of[0,1]){const s=e===0?1:-1,i=r*Math.PI*2*.32+e*.5,n=r*Math.PI*2*.4+e*Math.PI;t.hand[e]=[s*(.36+.05*Math.sin(i)),-.14+.04*Math.cos(i),.12],t.palm[e]=[s*.4*Math.cos(i),-1,0],t.curl[e]=.25,t.leg[e]=[.12+.1*Math.sin(n),.35+.12*Math.sin(n+1),-.02,.8]}return t.headPitch=.1,t}const ac=[[0,[.04,.47,-.01]],[.12,[.34,.3,.08]],[.24,[.3,-.04,.17]],[.34,[.14,-.45,.04]],[.6,[.14,-.46,.03]],[.71,[.08,.08,.2]],[.82,[.04,.47,-.01]]],rc=[[0,[0,0,1]],[.12,[.8,0,.6]],[.24,[0,-.8,.5]],[.34,[-1,0,.2]],[.6,[-1,0,.2]],[.71,[-.6,.3,.6]],[.82,[0,0,1]]],cc=[[0,[1]],[.1,[0]],[.72,[0]],[.82,[1]]],lc=[[0,[0,.05,-.06,1]],[.62,[0,.05,-.06,1]],[.72,[.45,1.85,.14,.15]],[.8,[.15,.8,.38,.25]],[.88,[0,.06,-.04,1]]];function hc(r){const t=x0(),e=le(r,ac),s=le(r,rc),i=le(r,lc);for(const n of[0,1]){const o=n===0?1:-1;t.hand[n]=We(e,o),t.palm[n]=We(s,o),t.curl[n]=.12,t.leg[n]=[i[0],Math.max(.03,i[1]),i[2],i[3]]}return t.over=U(le(r,cc)[0],0,1),t.arch=.05+.08*rn(r,.1,.4),t.headPitch=-.3+.3*rn(r,.05,.75),t}const fc=.75,pc=[.7,0,-.7];function ho(r,t){const e=x0(),s=r*Math.PI*2;for(const i of[0,1]){const n=i===0?1:-1;e.hand[i]=[n*.04,.47,-.01+.03*t*Math.sin(s)],e.palm[i]=[0,0,1],e.curl[i]=.1,e.elbow[i]=We(pc,n),e.over=1,e.leg[i]=[.1*t+.2*t*Math.sin(s),.06+.55*t*Math.max(0,Math.sin(s+1.1)),-.08,1]}return e.headPitch=-.3,e.hipPitch=-.1*t*Math.sin(s-.6),e.arch=.08*t*Math.sin(s-1.4),e.pitch=.06*t*Math.sin(s-2.2),e}function dc(r){const t=x0();for(const i of[0,1]){const n=i===0?1:-1,o=Math.sin(r*1.15+i*.7);t.hand[i]=[n*(.3+.015*o),-.33+.035*o,.13+.02*Math.sin(r*.8+i*1.9)],t.palm[i]=[-n*.15,-1,.12],t.curl[i]=.3}const e=Math.sin(r*.7),s=Math.sin(r*.7+1.3);return t.leg[0]=[.05+.04*e,.08,-.06,.85],t.leg[1]=[.38+.06*s,.8+.1*s,-.09,.95],t.arch=.05+.03*Math.sin(r*1.15),t.pitch=.04*Math.sin(r*.5),t.roll=.035*Math.sin(r*.37),t.lift=.035*Math.sin(r*1.25),t}function uc(r){const t=x0();for(const e of[0,1]){const s=e===0?1:-1,i=Math.sin(r*.9+e*.5);t.hand[e]=[s*.4,-.28+.02*i,-.08-.03*i],t.palm[e]=[0,-1,.25],t.curl[e]=.2}return t.leg[0]=[-.06,.07,-.065,1],t.leg[1]=[.08,.34,-.07,1],t.arch=.14,t}function hn(r,t){const e=x0();for(const s of[0,1]){const i=s===0?1:-1;e.hand[s]=[i*.15,-.47,-.1],e.palm[s]=[-i,0,.4],e.curl[s]=.15,e.leg[s]=[-.04+t*Math.sin(r*17+s*2),.03,-.075,1]}return e.arch=.08,e}function mc(r){const t=hn(r,.02);return t.hand[1]=[.05,.47,.1],t.palm[1]=[0,0,1],t.curl[1]=.2,t.grip[1]=1,t.arch=.06,t}function wc(){const r=x0();for(const t of[0,1]){const e=t===0?1:-1;r.hand[t]=[e*.17,-.36,.34],r.palm[t]=[-e*.6,-.2,-.8],r.curl[t]=.7,r.grip[t]=.5,r.leg[t]=[1.85,2.2,e*.02-.06,.9]}return r.arch=-.4,r.headPitch=.35,r.hipPitch=.2,r}function fo(r){const t=x0();for(const e of[0,1]){const s=e===0?1:-1,i=.012*Math.sin(r*7.3+e*2.1)+.008*Math.sin(r*11.1+e);t.hand[e]=[s*(.36+i),.36+i,.12],t.elbow[e]=[s*1,-.25,.1],t.palm[e]=[0,0,1],t.curl[e]=.15,t.leg[e]=[-.2,1.45+.04*Math.sin(r*5.1+e*1.3),-.17,.75]}return t.arch=.32,t.headPitch=-.35,t.hipPitch=-.08,t}function po(r){const t=hn(r,.02);for(const e of[0,1]){const s=e===0?1:-1;t.hand[e]=[s*.2,-.5,-.06+.01*Math.sin(r*9+e)],t.palm[e]=[s*.2,0,-1]}return t.arch=.1,t.headPitch=-.25,t}function bc(r,t,e,s,i,n,o,a,h=0,c=0){if(h>.999){const w=x0();return o0(w,fo(r),1-c),o0(w,po(r),c),w}const f=ut(1.5,8,t),l=ut(14,24,e)*f,p=U(i,0,1)*l;let d=x0();o0(d,dc(r),1-f),o0(d,uc(r),f-l),o0(d,hn(r,.012),l-p),o0(d,mc(r),p);const m=ut(1.75,2.3,o)*f*(1-p);if(m>0){const w=x0();o0(w,d,1-m),o0(w,hn(r,0),m),d=w}if(a>0)for(const w of[0,1]){const v=[.07*(1-f)+.03*Math.sin(r*1.3+w*1.7),.06+.16*(1-f),-.07,1];for(let F=0;F<4;F++)d.leg[w][F]+=(v[F]-d.leg[w][F])*a}const u=U(s/9,0,1)*f*(1-p);for(const w of[0,1]){const v=w===0?1:-1,F=v*n;d.hand[w][1]+=.14*u+.06*F,d.hand[w][0]+=v*.05*u,d.hand[w][2]+=.04*u-.12*F*f}if(d.arch+=.12*u,d.twist+=-n*.1,h>0){const w=x0();return o0(w,d,1-h),o0(w,fo(r),h*(1-c)),o0(w,po(r),h*c),w}return d}function Bn(r,t,e,s,i,n=0){const o=X(t,r);let a=zt(o);const h=e+s-n;n>0&&a>h&&(a=h+n*(1-Math.exp(-(a-h)/n))),a=U(a,1e-4,e+s-1e-4);const c=K(o),f=(e*e-s*s+a*a)/(2*a),l=Math.sqrt(Math.max(0,e*e-f*f));let p=Et(i,c);return zt(p)<1e-5&&(p=[0,1,0]),p=K(p),E(E(r,N(c,f)),N(p,l))}const vc=(r,t)=>({...r,palm:E(r.palm,t),tips:r.tips.map(e=>e&&E(e,t)),knuckles:r.knuckles&&E(r.knuckles,t),neck:r.neck&&{...r.neck,at:E(r.neck.at,t)}}),tn=(r,t)=>({...r,p:pt(r.p,r.h,t),t:pt(r.t,r.h,t)}),No=r=>1+((r.k??1)-1)*.25,Vo=r=>1+((r.k??1)-1)*.4,xc=9,gc=2.5,rs=(r,t)=>{const e=r.tipW?.[t];return e===void 0||!Number.isFinite(e)?1:e},yc=100,Ts=1.75,uo=2.05,Ro=1.48;function Dn(r,t,e){const s=Et(t,r),i=zt(s),n=K(N(Et(e,r),-1));let o=i>1e-5?ft(n,N(s,1/i),ut(.02,.2,i)):n;o=zt(o)>1e-4?K(o):n;const a=Lt(r,t),h=zt(a),c=h>1e-6?pt(o,N(a,1/h),Math.atan2(h,ct(r,t))):o;return[o,K(Et(c,t))]}function Co(r,t,e){const s=Et(t,e);return Math.atan2(ct(Lt(r,s),e),ct(r,s))}function ni(r,t){const e=ct(r,t.h);return[Math.atan2(-ct(r,t.p),e),Math.atan2(-ct(r,t.t),e)]}const Go=[1.22,1],Un=[.35,.56],Mc=[.5,.35],mo=[.14,.26],kc=.85,Ho=[1.22,1.54],_c=[.5,1.05];function wo(r,t,e){const s=(l,p,d)=>{const m=Math.max(0,l-p),u=Math.max(0,l-d);return 3*m*m+40*u*u},i=Co(t,e.t,r),[n,o]=ni(r,e),a=e.bear?Ho:Go,h=e.bear?_c:Mc,c=No(e),f=Vo(e);return s(Math.abs(i),kc*c,Ro*c)+.1*i*i+(n>=0?s(n,h[0]*f,a[0]*f):s(-n,h[1]*f,a[1]*f))+(e.bear?.05:.25)*n*n+(o>=0?s(o,mo[0]*f,Un[0]*f):s(-o,mo[1]*f,Un[1]*f))+.25*o*o}function zc(r,t){const[e,s]=ni(r,t),i=Vo(t),n=Math.hypot(e/((t.bear?Ho:Go)[e>=0?0:1]*i),s/(Un[s>=0?0:1]*i));if(n<=1)return{h:t.h,p:t.p,t:t.t};const o=Lt(r,t.h),a=zt(o);if(a<1e-5)return{h:t.h,p:t.p,t:t.t};const h=N(o,1/a),c=-Math.atan2(a,ct(r,t.h))*(1-1/n);return{h:pt(t.h,h,c),p:pt(t.p,h,c),t:pt(t.t,h,c)}}function Pc(r,t,e,s){const i=p=>[s*ct(p,r.x),ct(p,r.y),ct(p,r.z)],n=i(t),o=i(e),a=Lt([0,-1,0],n),h=zt(a),c=h>1e-5?pt([0,0,1],N(a,1/h),Math.atan2(h,-n[1])):[0,0,1],f=-Math.atan2(ct(Lt(c,o),n),ct(c,o)),l=(p,d,m)=>{const u=Math.max(0,p-d),w=Math.max(0,p-m);return 3*u*u+40*w*w};return f>=0?l(f,.78,1.66):l(-f,.61,1.4)}const bo={turn:.45,nod:.65};function Lc(r,t,e,s,i,n){const o=r.up[t],a=r.dir[t];let h=s;if(!i&&o&&a){const c=Lt(a,e),f=zt(c),l=K(Et(f>1e-6?pt(o,N(c,1/f),Math.atan2(f,ct(a,e))):o,e));zt(l)>.5&&(h=K(Et(ft(l,ct(s,l)<0?N(s,-1):s,1-Math.pow(.8,n*60)),e)))}return zt(h)>.5||(h=s),r.up[t]=h,r.dir[t]=e,h}function vo(r,t,e,s){let i=Lt(e,s);const n=Lt(t,r),o=zt(n);zt(i)<1e-5&&(i=o>1e-5?n:Lt(r,[0,0,1])),i=K(i);const a=ut(.15,.35,o);return a>0&&(i=K(ft(i,N(n,1/o),a))),[K(Lt(i,r)),K(Lt(i,t))]}function cs(r,t,e,s){const i=r[t],n=r[t+1],o=r[t+2],a=r[t+4],h=r[t+5],c=r[t+6],f=r[t+8],l=r[t+9],p=r[t+10];let d,m,u,w;const v=i+h+p;if(v>0){const L=Math.sqrt(v+1)*2;w=.25*L,d=(c-l)/L,m=(f-o)/L,u=(n-a)/L}else if(i>h&&i>p){const L=Math.sqrt(1+i-h-p)*2;w=(c-l)/L,d=.25*L,m=(a+n)/L,u=(f+o)/L}else if(h>p){const L=Math.sqrt(1+h-i-p)*2;w=(f-o)/L,d=(a+n)/L,m=.25*L,u=(l+c)/L}else{const L=Math.sqrt(1+p-i-h)*2;w=(n-a)/L,d=(f+o)/L,m=(l+c)/L,u=.25*L}const F=Math.hypot(d,m,u,w)||1;d/=F,m/=F,u/=F,w/=F;const z=r[t+12],T=r[t+13],k=r[t+14];e[s]=d,e[s+1]=m,e[s+2]=u,e[s+3]=w,e[s+4]=.5*(z*w+T*u-k*m),e[s+5]=.5*(-z*u+T*w+k*d),e[s+6]=.5*(z*m-T*d+k*w),e[s+7]=-.5*(z*d+T*m+k*u)}function xo(r,t,e,s,i){const n=r[0]*t[0]+r[1]*t[1]+r[2]*t[2]+r[3]*t[3]<0?-e:e,o=1-e;let a=r[0]*o+t[0]*n,h=r[1]*o+t[1]*n,c=r[2]*o+t[2]*n,f=r[3]*o+t[3]*n,l=r[4]*o+t[4]*n,p=r[5]*o+t[5]*n,d=r[6]*o+t[6]*n,m=r[7]*o+t[7]*n;const u=Math.hypot(a,h,c,f)||1;a/=u,h/=u,c/=u,f/=u,l/=u,p/=u,d/=u,m/=u,s[i]=1-2*(h*h+c*c),s[i+1]=2*(a*h+c*f),s[i+2]=2*(a*c-h*f),s[i+3]=0,s[i+4]=2*(a*h-c*f),s[i+5]=1-2*(a*a+c*c),s[i+6]=2*(h*c+a*f),s[i+7]=0,s[i+8]=2*(a*c+h*f),s[i+9]=2*(h*c-a*f),s[i+10]=1-2*(a*a+h*h),s[i+11]=0,s[i+12]=2*(-m*a+l*f-p*c+d*h),s[i+13]=2*(-m*h+l*c+p*f-d*a),s[i+14]=2*(-m*c-l*h+p*a+d*f),s[i+15]=1}const Ac=["smile","jaw","pucker","frown","brows","tender","browDown","squint","wide","closed"],Fc=["jaw","lipU","lipUL","lipUR","lipD","lipDL","lipDR","mouthL","mouthR","cheekL","cheekR","browInL","browInR","browOutL","browOutR"],Sc={lipU:{smile:[0,6e-4,-2e-4],jaw:[0,.0012,0],pucker:[0,-4e-4,.0034],frown:[0,-8e-4,0]},lipUS:{smile:[6e-4,.0012,-6e-4],jaw:[0,.001,0],pucker:[-.0022,0,.0026],frown:[0,-6e-4,0]},lipD:{smile:[0,3e-4,-2e-4],pucker:[0,4e-4,.0034],frown:[0,8e-4,.001]},lipDS:{smile:[4e-4,4e-4,-4e-4],pucker:[-.002,0,.0026],frown:[0,4e-4,0]},mouth:{smile:[.0018,.0026,-.0016],jaw:[.0012,0,0],pucker:[-.005,3e-4,.0028],frown:[4e-4,-.0034,-5e-4]},cheek:{smile:[7e-4,.003,.001],squint:[0,.0015,5e-4],pucker:[-.0012,-4e-4,-6e-4]},browIn:{brows:[0,.0035,4e-4],tender:[0,.003,0],browDown:[-.0015,-.0028,4e-4],smile:[0,4e-4,0]},browOut:{brows:[3e-4,.0034,3e-4],tender:[0,-.001,0],browDown:[0,-.001,0],smile:[0,4e-4,0]}},Wc=.16,qc={mouth:{smile:[.0045,.0055,-.002],frown:[5e-4,-.0045,0],spread:[.005,4e-4,-.0018],round:[-.0075,4e-4,.0035],press:[-5e-4,0,0],open:[-.0015,0,0]},lipU:{smile:[0,.0012,-4e-4],round:[0,5e-4,.0042],press:[0,-.0012,4e-4],teeth:[0,.0022,6e-4],tuck:[0,.0012,8e-4]},lipUS:{smile:[.0022,.0026,-.0012],spread:[.0028,6e-4,-.001],round:[-.0042,4e-4,.0032],press:[0,-.001,3e-4],teeth:[0,.0026,4e-4],tuck:[0,.001,6e-4]},lipD:{smile:[0,4e-4,-4e-4],frown:[0,.0012,.0015],round:[0,-4e-4,.004],press:[0,.0028,8e-4],tuck:[0,.0045,-.0035],teeth:[0,-.0012,0]},lipDS:{smile:[.0018,.0012,-.001],frown:[4e-4,-.001,0],spread:[.0026,-4e-4,-8e-4],round:[-.0038,0,.0032],press:[0,.0024,6e-4],tuck:[0,.0036,-.003],teeth:[0,-.0014,0]},cheek:{smile:[.0012,.0045,.0018],round:[-.0012,-4e-4,-6e-4],open:[-8e-4,-.0035,-4e-4]}},Tc=.24;function Yo(r,t,e){const s=t.a,i=t.b,n=i[0]-s[0],o=i[1]-s[1],a=i[2]-s[2],h=U(((r[0]-s[0])*n+(r[1]-s[1])*o+(r[2]-s[2])*a)/Math.max(n*n+o*o+a*a,1e-9),0,1),c=s[0]+n*h,f=s[1]+o*h,l=s[2]+a*h;let p=r[0]-c,d=r[1]-f,m=r[2]-l,u=Math.sqrt(p*p+d*d+m*m);if(!(u>=t.r)){if(e){const w=e[0]-c,v=e[1]-f,F=e[2]-l,z=Math.sqrt(w*w+v*v+F*F);w*p+v*d+F*m<0&&z>1e-6&&(p=w,d=v,m=F,u=z)}if(u>1e-6){const w=t.r/u;r[0]=c+p*w,r[1]=f+d*w,r[2]=l+m*w}}}class Oc{p;pp;rest;pi;constructor(t){this.p=t.map(e=>[...e]),this.pp=t.map(e=>[...e]),this.pi=t.map(e=>[...e]),this.rest=[];for(let e=0;e<t.length-1;e++)this.rest.push(zt(X(t[e+1],t[e])))}reset(t){for(let e=0;e<this.p.length;e++){const s=t[e],i=this.p[e],n=this.pp[e];i[0]=n[0]=s[0],i[1]=n[1]=s[1],i[2]=n[2]=s[2]}}shift(t){const e=t[0],s=t[1],i=t[2];for(let n=0;n<this.p.length;n++){const o=this.p[n],a=this.pp[n];o[0]+=e,o[1]+=s,o[2]+=i,a[0]+=e,a[1]+=s,a[2]+=i}}step(t,e,s,i,n,o,a=9.8,h=1,c=-1/0,f=0){const l=this.p,p=this.pp,d=l.length,m=Math.exp(-1.2*h*t),u=1-Math.exp(-2*h*t),w=i[0]*t,v=i[1]*t,F=i[2]*t,z=a*t*t;for(let W=1;W<d;W++){const P=l[W],y=p[W],M=W/(d-1),g=u*(.3+.7*M),S=(P[0]-y[0])*m,q=(P[1]-y[1])*m,D=(P[2]-y[2])*m;y[0]=P[0],y[1]=P[1],y[2]=P[2],P[0]+=S+(w-S)*g,P[1]+=q+(v-q)*g*.5-z,P[2]+=D+(F-D)*g;const B=s[W];if(B>0){const C=e[W];P[0]+=(C[0]-P[0])*B,P[1]+=(C[1]-P[1])*B,P[2]+=(C[2]-P[2])*B}}const T=e[0],k=l[0];k[0]=T[0],k[1]=T[1],k[2]=T[2];const L=this.pi;for(let W=1;W<d;W++){const P=L[W],y=l[W];P[0]=y[0],P[1]=y[1],P[2]=y[2]}const _=n.length;for(let W=0;W<5;W++){for(let P=0;P<d-1;P++){const y=l[P],M=l[P+1],g=M[0]-y[0],S=M[1]-y[1],q=M[2]-y[2],D=Math.sqrt(g*g+S*S+q*q)||1e-6,B=(D-this.rest[P])/D;if(P===0)M[0]-=g*B,M[1]-=S*B,M[2]-=q*B;else{const C=B*.5;y[0]+=g*C,y[1]+=S*C,y[2]+=q*C,M[0]-=g*C,M[1]-=S*C,M[2]-=q*C}}for(let P=1;P<d;P++){const y=l[P],M=p[P];for(let S=f;S<_;S++)Yo(y,n[S],M);const g=o(y[0],y[2])+.01;y[1]<g&&(y[1]=g),y[1]<c&&(y[1]+=(c-y[1])*.35)}}const b=Ec*t;for(let W=1;W<d;W++){const P=L[W],y=l[W],M=p[W],g=y[0]-P[0],S=y[1]-P[1],q=y[2]-P[2],D=Math.sqrt(g*g+S*S+q*q);if(D>b){const B=1-b/D;M[0]+=g*B,M[1]+=S*B,M[2]+=q*B}}}}const Ec=4;function Bc(r,t,e,s){return(t?e?r.tipBuiltPrior:r.tipBuilt:r.tip)[s]}function Dc(r,t,e){return t&&e?r.wTipBuilt:r.wTip}function Nc(r,t,e){return r?ut(.003,.009,e!=null&&Number.isFinite(e)?e:t):t>.006?1:0}class _0{asset;bones=new Float32Array(an*16);dq=new Float32Array(an*8);nBones;bind=[];bi;B;len=[];s;sk={};shinTilt=[0,0];seatShrug=0;climb=0;fit={shW:.17,arm:.52,foot:1.19};overAim=[[.7,0,-.7],[-.7,0,-.7]];ankA=[0,0];feet=[];phase=0;cadence=.9;runW=0;sprintF=0;gaitW=0;moving=!1;duty=.62;stride=1;catchUp=0;lastStep=1;accLean=0;lastFwdV=0;slopeList=0;slopeLean=0;turnLean=0;lastYaw=0;yawRateS=0;idleT=2;idleNext=6;idleSide=1;idleW=.8;armSw=[];elbAim=[[0,-1,0],[0,-1,0]];elbAimW=[0,0];pelY=0;pelYV=0;crouch=0;twist=0;lean=0;headYaw=0;headPitch=0;hands=[];seatW=0;face=new Ca;fx={smile:.2,jaw:0,pucker:0,frown:0,brows:0,tender:0,browDown:0,squint:0,wide:0,closed:0};fxBase=Ga();gaze=[0,0,1];blink=0;chains=[];props=[];propBone=new Map;propAt=new Map;lastCaps=null;graceSpeed=0;graceT=0;chainAcc=0;first=!0;armT=0;flowW=0;flowPh=0;prevMode="idle";palmV=[0,0];curlV=[.2,.2];gripV=[0,0];flyPd=[[0,0,1],[0,0,1]];flowPd=[[0,-1,0],[0,-1,0]];twPrev=[0,0];fdPrev=[[0,0,1],[0,0,1]];armStat=[{roll:0,want:0,flex:0,dev:0,elbow:0},{roll:0,want:0,flex:0,dev:0,elbow:0}];swPrev=[null,null];swVel=[0,0];torso=[.78,.5,.85];psi=[0,0];flyW=0;legLag=0;surfW=0;subW=0;sprintW=0;moveW=0;floatY=0;lastPos=[0,0,0];static bodyKit=null;static armContinuity=!0;static armSpring=0;female;flex=1;bodyM=null;bodyS=null;bodyPose=null;bodyWas=0;bodyNormal=null;bodyArm=null;tipsW=[[0,0,0,0,0],[0,0,0,0,0]];static handIters=[8,6];static keysHand={idle:[[.4,.35,.2],[.4,.35,.2],[.4,.35,.2],[.55,.45,.25]],tip:[[.6,.4,.2],[.6,.4,.2],[.6,.47,.24],[.65,.5,.3]],fan:[.08,.03,0,-.08],tipBuiltPrior:[[.45,.45,.2],[.45,.5,.22],[.2,.45,.2],[-.2,.25,.1]],tipBuilt:[[.15,.55,.25],[.15,.55,.25],[.15,.55,.25],[.2,.55,.25]],idleBuilt:[[.1,.45,.2],[.1,.45,.2],[.1,.45,.2],[.15,.45,.2]],thumbIdleBuilt:[-.44,.1,.6,.4],thumbIdle:[-.44,-.35,.95,.8],thumbTip:[-.44,-.35,.95,.8],thumbHigh:[-.28,-.31,.23,.1],wTip:3,wThumb:6,wTipBuilt:8,wPrior:1,restIdle:.25,restPlay:1,restThumb:4,lever:{mcp:.15,pip:.35,dip:.5,band:[.05,.5],mcpBand:[.05,.6],at:.1,letGo:.5,rest:[.2,.25],w:[1,4,4],hook:.6,wWeak:[1,8,8],weak:.7}};static SQUARE=Object.freeze([.75,1.35,.75]);static neckHand={thumb:[.35,.25,.3,.2],wThumb:1.5,hover:[[.45,.8,.4],[.45,.8,.4],[.5,.8,.4],[.5,.8,.4]],air:.012,joint:.009};handM=[null,null];clearV=[0,0];handS=[new ao,new ao];handQ=[no(),no()];palmX=[new Float64Array(6),new Float64Array(6)];palmAt=[new Float64Array(10),new Float64Array(10)];palmMiss=[new Float64Array(5),new Float64Array(5)];handMiss(t){return this.handS[t].miss}handIters(t){return this.handS[t].iters}handX(t){return this.handS[t].x}handSolve(t){return this.handS[t]}handPalm(t){return this.palmX[t]}onPlant;pedal=0;J={handL:[0,0,0],handR:[0,0,0],head:[0,0,0],chest:[0,0,0],pelvis:[0,0,0],footL:[0,0,0],footR:[0,0,0],headFwd:[0,0,1],headUp:[0,1,0],lip:[0,0,0]};expr=null;breath=null;anchor=null;lungs=.5;breathK=0;breathShrug=0;breathT=0;exertion=0;landK=0;landY=0;landYV=0;landNod=0;landNodV=0;inertLean=0;inertLeanV=0;turnLead=0;turnTilt=0;squash=0;squashV=0;spineLag=0;spineLagV=0;chestLag=0;chestLagV=0;clavDrop=0;clavDropV=0;wristFlex=[0,0];wristFlexV=[0,0];wristRoll=[0,0];wristRollV=[0,0];armSett=[0,0];armSettV=[0,0];lastSw=[0,0];landFlex=0;landFlexV=0;recentSpd=0;brakeSink=0;brakeSinkV=0;fdOmega=[0,0];airArmW=0;airLead=0;lastAirLoc=[[0,-.2,.1],[0,-.2,.1]];braidSway=0;get jawOpen(){return this.fx.jaw}get faceState(){return{gaze:this.gaze,blink:this.blink,face:this.fx,s:this.face.state}}constructor(t){if(this.asset=t,Bo(t.header))throw new Error(`HeroRig: ${t.header.char} is a ${t.header.kind}, not a person (pose it through its own rig)`);this.B=t.bones,this.bi=t.index,this.female=t.header.char==="hero",this.nBones=t.bones.length;for(const s of this.B){const i=K(X(s.tail,s.head));let n=Lt(s.up,i);zt(n)<1e-5&&(n=Lt([1,0,0],i)),n=K(n),this.bind.push({o:s.head,x:n,y:Lt(i,n),z:i}),this.len.push(zt(X(s.tail,s.head)))}this.handM=[ln.of(t,"L"),ln.of(t,"R")];const e=s=>this.B[this.bi[s]];this.sk={pelvis:e("pelvis").head,waist:e("pelvis").tail,chestBase:e("chest").head,neckBase:e("neck").head,headBase:e("head").head,headTop:e("head").tail,clavL:e("clavL").head,shoulderL:e("uarmL").head,clavR:e("clavR").head,shoulderR:e("uarmR").head,hipL:e("thighL").head,hipR:e("thighR").head,ankleL:e("footL").head,ankleR:e("footR").head,ballL:e("toeL").head,ballR:e("toeR").head},this.s=t.header.height/1.66;{const s=e("shinL"),i=e("footL"),n=K(X(s.tail,s.head)),o=K(X(i.tail,i.head));this.fit={shW:Math.abs(this.sk.shoulderL[0]-this.sk.shoulderR[0])/2,arm:this.len[this.bi.uarmL]+this.len[this.bi.farmL],foot:Math.acos(U(ct(n,o),-1,1))}}this.shinTilt=["L","R"].map(s=>{const i=e("shin"+s),n=K(X(i.tail,i.head)),o=this.sk["ankle"+s],a=this.sk["ball"+s],h=K([a[0]-o[0],0,a[2]-o[2]]);return Math.atan2(ct(n,h),-n[1])});for(let s=0;s<2;s++)this.hands.push(new Ti(2.4,.75,1.2,[0,0,0])),this.armSw.push(new Ti(1.9,.55,0,[0,0,0]));for(let s=0;s<an;s++){const i=s*16;this.bones[i]=this.bones[i+5]=this.bones[i+10]=this.bones[i+15]=1}for(const[s,i]of Object.entries(t.chains)){const n=this.bi[s+"0"];if(n===void 0||i.length<2)continue;const o=t.header.chainParents?.[s];if(o==="root"){this.props.push(n),this.propBone.set(s,n);continue}const a=/pony|braid|loop|hair|bead/i.test(s);let h=o&&this.bi[o]!==void 0?this.bi[o]:a?this.bi.head:/rib/i.test(s)?this.bi.chest:this.bi.pelvis;const c=h===this.bi.pelvis;c&&(h=L1(t,i));const f=i.length,l=/loop/i.test(s)?.35:/panel|flap|tunic/i.test(s)?.2:.12,p=i.map((d,m)=>m===0?1:l*Math.pow(1-m/f,1.5)+.01);this.chains.push({name:s,parent:h,bind:i,b0:n,ch:new Oc(i),pull:p,grav:/loop/i.test(s)?6:9.8,hips:c,roll:{up:[],dir:[]}})}}snap(){this.first=!0}shift(t){if(this.first)return;const e=s=>[s[0]+t[0],s[1]+t[1],s[2]+t[2]];this.lastPos=e(this.lastPos),this.pelY+=t[1];for(const s of this.feet)s.p=e(s.p),s.from=e(s.from),s.to=e(s.to);for(const s of this.hands)s.y=e(s.y),s.xp=e(s.xp);for(const s of this.chains)s.ch.shift(t),s.prev&&(s.prev=s.prev.map(e)),s.last&&(s.last=s.last.map(e));this.lastCaps&&(this.lastCaps=this.lastCaps.map(s=>({a:e(s.a),b:e(s.b),r:s.r}))),this.bodyS?.at&&(this.bodyS.at=e(this.bodyS.at)),this.bodyS?.x&&(this.bodyS.x[0]+=t[0],this.bodyS.x[1]+=t[1],this.bodyS.x[2]+=t[2])}relaxArms(){this.seatW=0,this.flowW=0;for(let t=0;t<2;t++)this.gripV[t]=0,this.curlV[t]=.2,this.palmV[t]=0,this.elbAimW[t]=0,this.twPrev[t]=0,this.swPrev[t]=null,this.swVel[t]=0,this.psi[t]=0,this.tipsW[t].fill(0),this.handS[t].ready=!1,this.palmX[t].fill(0),this.armSw[t]?.reset([0,0,0]),this.wristFlex[t]=0,this.wristFlexV[t]=0,this.wristRoll[t]=0,this.wristRollV[t]=0,this.armSett[t]=0,this.armSettV[t]=0,this.lastSw[t]=0,this.fdOmega[t]=0;this.squash=0,this.squashV=0,this.spineLag=0,this.spineLagV=0,this.chestLag=0,this.chestLagV=0,this.clavDrop=0,this.clavDropV=0,this.landFlex=0,this.landFlexV=0,this.recentSpd=0,this.brakeSink=0,this.brakeSinkV=0,this.airArmW=0,this.airLead=0,this.braidSway=0,this.sprintF=0,this.yawRateS=0,this.first=!0}carry(t,e){if(t===this||t.first){this.snap();return}const s=this.s/t.s,i=o=>[e[0]+(o[0]-e[0])*s,e[1]+(o[1]-e[1])*s,e[2]+(o[2]-e[2])*s],n=o=>[o[0],o[1],o[2]];this.phase=t.phase,this.cadence=t.cadence*Math.sqrt(t.s/this.s),this.runW=t.runW,this.sprintF=t.sprintF,this.gaitW=t.gaitW,this.moving=t.moving,this.duty=t.duty,this.stride=t.stride*s,this.lastStep=t.lastStep,this.accLean=t.accLean,this.lastFwdV=t.lastFwdV,this.slopeList=t.slopeList,this.slopeLean=t.slopeLean,this.turnLean=t.turnLean,this.lastYaw=t.lastYaw,this.yawRateS=t.yawRateS,this.climb=t.climb,this.idleT=t.idleT,this.idleNext=t.idleNext,this.idleSide=t.idleSide,this.idleW=t.idleW,this.catchUp=t.catchUp,this.pelY=e[1]+(t.pelY-e[1])*s,this.pelYV=t.pelYV*s,this.crouch=t.crouch*s,this.twist=t.twist,this.lean=t.lean,this.headYaw=t.headYaw,this.headPitch=t.headPitch,this.feet=t.feet.map(o=>({...o,p:i(o.p),from:i(o.from),to:i(o.to),lift:o.lift*s})),this.ankA=[...t.ankA],this.seatW=t.seatW,this.seatShrug=t.seatShrug,this.flyW=t.flyW,this.legLag=t.legLag,this.surfW=t.surfW,this.subW=t.subW,this.sprintW=t.sprintW,this.moveW=t.moveW,this.floatY=t.floatY*s,this.flowW=t.flowW,this.flowPh=t.flowPh,this.prevMode=t.prevMode,this.armT=t.armT;for(let o=0;o<2;o++){const a=this.armSw[o],h=t.armSw[o];a.y=n(h.y),a.yd=n(h.yd),a.xp=n(h.xp);const c=this.hands[o],f=t.hands[o];c.y=i(f.y),c.xp=i(f.xp),c.yd=[f.yd[0]*s,f.yd[1]*s,f.yd[2]*s],this.elbAim[o]=n(t.elbAim[o]),this.elbAimW[o]=t.elbAimW[o],this.palmV[o]=t.palmV[o],this.curlV[o]=t.curlV[o],this.gripV[o]=t.gripV[o],this.flyPd[o]=n(t.flyPd[o]),this.flowPd[o]=n(t.flowPd[o]),this.fdPrev[o]=n(t.fdPrev[o]),this.twPrev[o]=t.twPrev[o],this.psi[o]=t.psi[o],this.swVel[o]=t.swVel[o],this.swPrev[o]=t.swPrev[o]&&n(t.swPrev[o]),this.tipsW[o]=[...t.tipsW[o]],this.handS[o].x.set(t.handS[o].x),this.handS[o].ready=t.handS[o].ready;for(let l=0;l<6;l++)this.palmX[o][l]=t.palmX[o][l]*(l<3?s:1);Object.assign(this.armStat[o],t.armStat[o])}this.gaze=n(t.gaze),this.blink=t.blink,this.fx={...t.fx},this.lungs=t.lungs,this.breathK=t.breathK,this.breathShrug=t.breathShrug,this.breathT=t.breathT,this.exertion=t.exertion,this.landK=t.landK,this.landY=t.landY*s,this.landYV=t.landYV*s,this.landNod=t.landNod,this.landNodV=t.landNodV,this.inertLean=t.inertLean,this.inertLeanV=t.inertLeanV,this.turnLead=t.turnLead,this.turnTilt=t.turnTilt,this.squash=t.squash,this.squashV=t.squashV,this.spineLag=t.spineLag,this.spineLagV=t.spineLagV,this.chestLag=t.chestLag,this.chestLagV=t.chestLagV,this.clavDrop=t.clavDrop,this.clavDropV=t.clavDropV,this.landFlex=t.landFlex,this.landFlexV=t.landFlexV,this.recentSpd=t.recentSpd,this.brakeSink=t.brakeSink*s,this.brakeSinkV=t.brakeSinkV*s,this.airArmW=t.airArmW,this.airLead=t.airLead,this.braidSway=t.braidSway,this.lastAirLoc=[n(t.lastAirLoc[0]),n(t.lastAirLoc[1])];for(let o=0;o<2;o++)this.wristFlex[o]=t.wristFlex[o],this.wristFlexV[o]=t.wristFlexV[o],this.wristRoll[o]=t.wristRoll[o],this.wristRollV[o]=t.wristRollV[o],this.armSett[o]=t.armSett[o],this.armSettV[o]=t.armSettV[o],this.lastSw[o]=t.lastSw[o],this.fdOmega[o]=t.fdOmega[o];for(const o of this.chains)o.prev=void 0,o.last=void 0,o.swing=void 0,o.swingV=void 0,o.roll={up:[],dir:[]};this.lastCaps=null,this.graceSpeed=t.graceSpeed,this.graceT=t.graceT,this.chainAcc=0,this.bodyWas=0,this.bodyArm=null,this.bodyS?.reset(),this.lastPos=n(e),this.first=!1}armState(){const t=e=>+e.toFixed(3);return{seatW:t(this.seatW),flowW:t(this.flowW),flyW:t(this.flyW),surfW:t(this.surfW),subW:t(this.subW),runW:t(this.runW),gaitW:t(this.gaitW),curl:this.curlV.map(t),grip:this.gripV.map(t),palm:this.palmV.map(t),twist:this.twPrev.map(t),armSw:this.armSw.map(e=>t(e.y[0])),tips:this.tipsW.map(e=>e.map(t)),elbAim:this.elbAimW.map(t)}}leanBody(t,e,s,i,n,o){const a=m=>pt(pt(m,s,i),e,n),h=a([1,0,0]),c=a([0,1,0]),f=a([0,0,1]),l=E(X(t,a(t)),[0,o,0]),p=this.bones;for(let m=0;m<this.nBones;m++){const u=m*16;for(let w=0;w<4;w++){const v=p[u+w*4],F=p[u+w*4+1],z=p[u+w*4+2];p[u+w*4]=h[0]*v+c[0]*F+f[0]*z,p[u+w*4+1]=h[1]*v+c[1]*F+f[1]*z,p[u+w*4+2]=h[2]*v+c[2]*F+f[2]*z}p[u+12]+=l[0],p[u+13]+=l[1],p[u+14]+=l[2]}const d=this.J;for(const m of Object.keys(d))d[m]=E(a(d[m]),l)}setBone(t,e,s,i){if(t===void 0)return;const n=e[0],o=e[1],a=e[2];let h=s[0]-n,c=s[1]-o,f=s[2]-a;const l=Math.sqrt(h*h+c*c+f*f)||1;h/=l,c/=l,f/=l;const p=i[0],d=i[1],m=i[2];let u=d*f-m*c,w=m*h-p*f,v=p*c-d*h,F=Math.sqrt(u*u+w*w+v*v);F<1e-5&&(u=0,w=-f,v=c,F=Math.sqrt(w*w+v*v)||1),u/=F,w/=F,v/=F;const z=c*v-f*w,T=f*u-h*v,k=h*w-c*u,L=this.bind[t],_=L.x,b=L.y,W=L.z,P=L.o,y=-(_[0]*P[0]+_[1]*P[1]+_[2]*P[2]),M=-(b[0]*P[0]+b[1]*P[1]+b[2]*P[2]),g=-(W[0]*P[0]+W[1]*P[1]+W[2]*P[2]),S=this.bones,q=t*16,D=_[0],B=b[0],C=W[0];S[q]=u*D+z*B+h*C,S[q+1]=w*D+T*B+c*C,S[q+2]=v*D+k*B+f*C,S[q+3]=0;const $=_[1],j=b[1],H=W[1];S[q+4]=u*$+z*j+h*H,S[q+5]=w*$+T*j+c*H,S[q+6]=v*$+k*j+f*H,S[q+7]=0;const V=_[2],A=b[2],G=W[2];S[q+8]=u*V+z*A+h*G,S[q+9]=w*V+T*A+c*G,S[q+10]=v*V+k*A+f*G,S[q+11]=0,S[q+12]=u*y+z*M+h*g+n,S[q+13]=w*y+T*M+c*g+o,S[q+14]=v*y+k*M+f*g+a,S[q+15]=1}skinPoint(t,e){const s=this.bones,i=t*16;return[s[i]*e[0]+s[i+4]*e[1]+s[i+8]*e[2]+s[i+12],s[i+1]*e[0]+s[i+5]*e[1]+s[i+9]*e[2]+s[i+13],s[i+2]*e[0]+s[i+6]*e[1]+s[i+10]*e[2]+s[i+14]]}skinDir(t,e){const s=this.bones,i=t*16;return[s[i]*e[0]+s[i+4]*e[1]+s[i+8]*e[2],s[i+1]*e[0]+s[i+5]*e[1]+s[i+9]*e[2],s[i+2]*e[0]+s[i+6]*e[1]+s[i+10]*e[2]]}joint(t){const e=this.bi[t];return e===void 0?null:this.skinPoint(e,this.B[e].head)}jointTail(t){const e=this.bi[t];return e===void 0?null:this.skinPoint(e,this.B[e].tail)}get propNames(){return[...this.propBone.keys()]}propBase(t){const e=this.propBone.get(t);return e===void 0?null:this.B[e].head}placeProp(t,e){const s=this.propBone.get(t);if(s!==void 0){if(e)this.propAt.set(s,e),this.setProp(s,e);else{this.propAt.delete(s);const i=this.B[s];this.setBone(s,X(i.head,[0,500,0]),X(i.tail,[0,500,0]),i.up)}cs(this.bones,s*16,this.dq,s*8)}}propOut(t){const e=this.propBone.get(t);return e!==void 0&&this.propAt.has(e)}setProp(t,e){const s=this.B[t],i=K(e.up),n=K(Et(e.fwd,i)),o=Lt(i,n),a=h=>[o[0]*h[0]+i[0]*h[1]+n[0]*h[2],o[1]*h[0]+i[1]*h[1]+n[1]*h[2],o[2]*h[0]+i[2]*h[1]+n[2]*h[2]];this.setBone(t,e.at,E(e.at,a(X(s.tail,s.head))),a(s.up))}handFrame(t){const e=this.bi["hand"+t],s=this.B[e],i=this.bind[e],n=this.skinPoint(e,s.head),o=K(this.skinDir(e,i.z)),a=K(Et(this.skinDir(e,i.y),o)),h=t==="L"?1:-1;return{palm:E(n,N(o,this.len[e]*.55)),fwd:o,down:N(Lt(o,a),h),thumb:a}}update(t){const e=Math.max(1e-4,Math.min(t.dt,.05)),s=Math.max(1e-4,Math.min(t.dt,.25)),i=this.sk,n=this.s,o=[-Math.sin(t.yaw),0,-Math.cos(t.yaw)],a=[-Math.cos(t.yaw),0,Math.sin(t.yaw)],h={o:t.pos,x:a,y:[0,1,0],z:o},c=t.pose,f=c.intensity,l=c.mode;l!==this.prevMode&&(this.armT=0,this.prevMode=l),this.armT+=e,!this.first&&zt(X(t.pos,this.lastPos))>3+zt(t.vel)*e*2&&(this.first=!0),this.first&&this.resetFeet(h,t.yaw,t.ground);const p=X(t.pos,this.lastPos);if(this.lastPos=[...t.pos],t.carry)for(const O of this.feet)O.planted&&(O.p[0]+=t.carry[0],O.p[1]+=t.carry[1],O.p[2]+=t.carry[2]);const d=t.seat??null;this.seatW=d?d.w:_t(this.seatW,0,6,e);const m=this.seatW;this.seatShrug=d?m*(d.shrug??0):_t(this.seatShrug,0,6,e);const u=t.swim??0,w=[t.flying?1:0,u===1?1:0,u>=2?1:0];this.first&&(this.flyW=w[0],this.surfW=w[1],this.subW=w[2]),this.flyW=_t(this.flyW,w[0],(t.flip??0)>0?16:4,e),this.surfW=_t(this.surfW,w[1],3.5,e),this.subW=_t(this.subW,w[2],u===3?6:3.5,e);const v=Math.min(1,this.flyW+this.surfW+this.subW),F=this.airPose(t,o,e),z=((t.flyPitch??0)+F.pitch)*v,T=((t.flyRoll??0)+F.roll)*v;this.legLag=this.first?z:_t(this.legLag,z,4,e);const k=U(z-this.legLag,-.35,.35),L=[t.pos[0],t.pos[1]+i.waist[1],t.pos[2]],_=O=>pt(pt(O,a,z),o,T);let b=F.lift*v+this.floatY;const W=O=>E(pt(pt(X(X(O,[0,b,0]),L),o,-T),a,-z),L),P=O=>pt(pt(O,o,-T),a,-z),y=t.speed,M=y>.05?[t.vel[0]/y,0,t.vel[2]/y]:o,g=[M[2],0,-M[0]],S=U(t.wade/.9,0,1),q=ut(.55,1,t.wade),D=t.onGround&&!t.flying&&!u&&(!d||m<.02),B=this.moving,C=ct(t.vel,o),$=this.first?0:(C-this.lastFwdV)/e,j=this.moving&&this.recentSpd>2.6&&$<-1.5?.52:.1;this.moving=D&&(this.moving?y>j:y>.22);const H=Math.sqrt(n),V=ut(2*H,3.3*H,y)*(1-.7*S);this.runW=_t(this.runW,V,V>this.runW?11:5,e);const A=this.runW,G=ut(5.5*H,11*H,y)*A;this.sprintF=_t(this.sprintF,G,G>this.sprintF?8.5:4.2,e);const I=this.sprintF,tt=Math.max(y,.15),ot=.62+.26*Math.min(tt,2.4),Q=1.28+.075*Math.min(tt,7)+.028*Math.max(0,tt-7),Y=(t.ground(t.pos[0]+M[0]*.4*n,t.pos[2]+M[2]*.4*n)-t.ground(t.pos[0]-M[0]*.4*n,t.pos[2]-M[2]*.4*n))/(.8*n);this.climb=_t(this.climb,D&&y>.1?ut(.35,.9,Y):0,4,e);const Z=this.climb,ht=R(ot,Q,A)*(1-.12*S)*(1+.65*Z)/H;this.moving&&(this.cadence=_t(this.cadence,ht,9,e));const At=this.duty;this.moving&&(this.stride=R(tt/this.cadence,tt/ht,A));const yt=R(.76,.7,A)*n*(1+.12*I),gt=.62-.05*ut(.6,2.2,y),Dt=U(yt/Math.max(this.stride,.5*n),.21,.38);this.duty=R(gt,Dt,A);const Ft=this.duty,vt=this.stride*Ft,Wt=this.moving&&A>.05&&vt>yt?U(1-yt/Math.max(vt,.001),0,.72)*A:0;this.gaitW=_t(this.gaitW,this.moving?1:0,this.moving?6.5:6,e);const xt=this.gaitW,h0=(R(R(.058,.046,A),.095,1-xt)+.08*f)*n,E0=.12*(1-.55*A),Vt=(1-xt)*(1-f)*(1-v)*(1-m)*(t.onGround?1:0);this.idleT+=e,this.idleT>this.idleNext&&(this.idleT=0,this.idleNext=6+Math.random()*6,this.idleSide=-this.idleSide),this.idleW=_t(this.idleW,this.idleSide*Vt,1.8,e);const Xt=.18*f*n,Zt=R(Math.min(this.stride*Ft*.4,.33*n),U(Math.min(vt,yt)*.36,.17*n,.27*n)+.075*I*n,A),Qt=D&&(this.feet[0].air||this.feet[1].air);if(Qt)if(this.moving&&y>1.8*H){const O=[0,1].map(qt=>ct(X(this.feet[qt].p,t.pos),M)),x=O[0]>=O[1]?0:1,st=1-x,lt=x===0?1:-1,mt=this.feet[x],bt=this.feet[st],rt=U(O[x],-.06*n,Math.min(Zt,.26*n)),dt=E(E(t.pos,N(M,rt)),N(g,lt*h0));dt[1]=t.ground(dt[0],dt[2]),mt.air=!1,mt.planted=!0,mt.t=1,mt.p=dt,mt.from=[...dt],mt.to=[...dt],mt.settle=!1,bt.air=!1;const kt=[bt.p[0],Math.max(bt.p[1],t.ground(bt.p[0],bt.p[2])+.04*n),bt.p[2]];bt.p=kt,this.liftFoot(bt,(1-Ft)/Math.max(this.cadence,1),(.08+.18*A+.12*S)*n),this.phase=((.02-x*.5)%1+1)%1,this.onPlant?.(x,mt.p,y)}else for(let O=0;O<2;O++){const x=this.feet[O],st=O===0?1:-1,lt=E(t.pos,N(a,st*h0)),mt=x.p[0]-lt[0],bt=x.p[2]-lt[2],rt=Math.hypot(mt,bt),dt=.18*n,kt=rt>dt?lt[0]+mt/rt*dt:x.p[0],qt=rt>dt?lt[2]+bt/rt*dt:x.p[2];x.air=!1,x.planted=!0,x.t=1,x.p=[kt,t.ground(kt,qt),qt],x.from=[...x.p],x.to=[...x.p],x.settle=!1,this.onPlant?.(O,x.p,y)}if(this.moving){if(!B&&!Qt){const mt=[0,1].map(qt=>ct(X(this.feet[qt].p,t.pos),M)),bt=this.feet[0].planted!==this.feet[1].planted?this.feet[0].planted?1:0:mt[0]<=mt[1]?0:1;this.phase=((Ft-bt*.5-.001)%1+1)%1;for(const qt of this.feet)!qt.planted&&!qt.air&&(qt.planted=!0,qt.p=[...qt.to]);const rt=1-bt,dt=(this.phase+rt*.5)%1,kt=U((Zt-mt[rt])/Math.max(Math.min(vt,yt),.001),0,.8)*Ft;this.catchUp=ut(.8,1.5,y)*(dt>=Ft?1-dt+kt:Math.max(0,kt-dt))}const O=this.phase;let x=0,st=0;for(const mt of this.feet){if(!mt.planted)continue;const bt=mt.p[0]-t.pos[0],rt=mt.p[2]-t.pos[2],dt=Math.hypot(bt,rt),kt=-(bt*M[0]+rt*M[2]);A>.001&&(x=Math.max(x,ut(.45*n,.62*n,kt),ut(.52*n,.66*n,dt))),st=Math.max(st,ut(.4*n,.56*n,dt))}const lt=Math.min(this.catchUp,s*1.8);this.catchUp-=lt,this.phase=(this.phase+s*this.cadence*(1+2.4*x*A+2.5*st*(1-A))+lt)%1;for(let mt=0;mt<2;mt++){const bt=this.feet[mt],rt=(O+mt*.5)%1,dt=(this.phase+mt*.5)%1,kt=Math.hypot(bt.p[0]-t.pos[0],bt.p[2]-t.pos[2]),qt=bt.planted&&kt>.62*n&&this.feet[1-mt].planted===!1?!1:bt.planted&&kt>.64*n;bt.planted&&((rt<Ft||A>.001&&rt<At)&&dt>=Ft||qt)&&this.liftFoot(bt,(1-Ft)/this.cadence,(.055+.16*A+.12*S)*n)}}else if(D){B&&this.recentSpd>2.4&&(this.lastStep=Math.min(this.lastStep,.04));const x=(this.first?0:be(this.lastYaw,t.yaw))<-1e-4?[1,0]:[0,1];for(const st of x){const lt=this.feet[st],mt=this.feet[1-st],bt=st===0?1:-1,rt=bt*this.idleSide<0&&f<.1,dt=rt?h0*1.16:h0*.88,kt=f>.05?bt*Xt:rt?.055*n:-.025*n,qt=t.yaw+bt*(rt?.22:.1),r0=E(E(t.pos,N(a,bt*dt)),N(o,kt)),$t=Math.hypot(r0[0]-lt.p[0],r0[2]-lt.p[2]),It=Math.abs(be(lt.yaw,qt)),Ut=It>.24?.09:.12;if(lt.planted&&mt.planted&&($t>.12*n||It>.24)&&this.lastStep>Ut){this.liftFoot(lt,It>.24?.22:.28,(.045+.09*S)*n),lt.settle=!0,this.lastStep=0;break}}}this.lastStep+=s;const W0=R(.24,.03,A),Z0=R(-.78,-.95,A),ye=R(.06,-.45,A),a0=R(.55,.28,A);let Me=[t.vel[0],0,t.vel[2]];if(!this.first){Me=[(p[0]-(t.carry?.[0]??0))/s,0,(p[2]-(t.carry?.[2]??0))/s];const O=Math.hypot(Me[0],Me[2]);O>y&&(Me=N(Me,y/O))}const t0=!t.onGround&&!t.flying&&!u?(1-ut(.02,.22,t.jumpT??9))*ut(.4,3.2,t.vel[1]):0,Cs=!t.onGround&&!t.flying&&!u?U(1-(t.vel[1]+4.4)/10.6,0,1):0,he=!t.onGround&&!t.flying&&!u?ut(2,.15,Math.abs(t.vel[1]))*(1-t0):0,ne=!t.onGround&&!t.flying&&!u?ut(-.35,-4.2,t.vel[1])*(1-t0):0;for(let O=0;O<2;O++){const x=this.feet[O],st=O===0?1:-1,lt=(this.phase+O*.5)%1;if(t.flying||u){x.p=E(E(t.pos,N(a,st*h0)),[0,-.1*n,0]),x.planted=!1,x.air=!0,x.yaw=t.yaw+st*E0,x.pitch=0;continue}if(m>.001&&d){const rt=d.feet[O],dt=1-Math.exp(-e*(d.feetK??7)),kt=(1-Math.abs(m*2-1))*.05;x.p=ft(E(x.p,p),[rt[0],rt[1]+kt,rt[2]],dt),t.onGround&&(x.p[1]=R(t.ground(x.p[0],x.p[2]),x.p[1],ut(0,.3,m)));{const qt=t.ground(x.p[0],x.p[2]);x.p[1]<qt&&(x.p[1]=qt)}x.from=[...x.p],x.to=[...x.p],x.yaw+=be(x.yaw,d.yaw+st*.1)*dt,x.pitch=_t(x.pitch,O===1?-.12*this.pedal:0,12,e),x.planted=m>.98,x.air=!1,x.t=1;continue}if(!t.onGround){if(O===0&&!x.air)if(y>1.2*H){const N0=ct(X(this.feet[0].p,t.pos),o),Gt=ct(X(this.feet[1].p,t.pos),o);this.airLead=N0>=Gt?0:1}else this.airLead=0;const rt=ut(1.2,5,y),dt=O===this.airLead,kt=dt?ut(.38,.84,Cs):ut(.56,.94,Cs),qt=dt?R(.19,.38,rt):R(-.22,-.4,rt),r0=dt?R(.18,.34,rt):R(-.11,-.24,rt),$t=dt?R(.11,.22,rt):R(-.07,-.16,rt),It=R(R(r0,$t,kt),qt,t0),Ut=dt?R(.36,.34,rt):-.15,Q0=dt?R(.34,.34,rt):R(.2,.26,rt),u0=R(R(Q0,dt?.04:.02,kt*.92),Ut,t0),q0=R(.96,1.26,kt),U0=E(E(t.pos,N(a,st*h0*q0)),E(N(o,It*n),[0,u0*n,0]));x.p=ft(E(x.p,p),U0,1-Math.exp(-e*(11+5*t0))),x.planted=!1,x.air=!0,x.t=0,x.yaw+=be(x.yaw,t.yaw+st*E0)*(1-Math.exp(-e*8));const ee=dt?R(R(.06,-.24,kt),-.18,t0):R(R(-.3,-.28,kt),-.86,t0);x.pitch=_t(x.pitch,ee,11,e);continue}let mt=0;if(x.planted){if(Wt>.001&&(x.p[0]+=p[0]*Wt,x.p[2]+=p[2]*Wt),x.p[1]=t.ground(x.p[0],x.p[2]),this.moving){const rt=U(lt/Ft,0,1);mt=rt<.15?W0*(1-w0(rt/.15)):rt>a0?Z0*w0((rt-a0)/(1-a0))*.92:0}}else{x.t=this.moving&&!x.settle?lt>=Ft?U((lt-Ft)/Math.max(1-Ft,.05),x.t,1):1:Math.min(1,x.t+s/x.dur);const rt=x.t;let dt,kt=null;if(this.moving&&!x.settle){const Gt=(1-rt)*x.dur;kt=E(t.pos,N(Me,Gt));const V0=ct(t.vel,o),R0=this.first?0:(V0-this.lastFwdV)/e,ue=R0<-2.4&&this.recentSpd>2.6?U(-R0*.02,.06,.14)*n:0;dt=E(kt,E(N(M,Zt+ue),N(g,st*h0)))}else if(!x.settle&&this.recentSpd>2.4){const Gt=U((this.recentSpd-1.8)*.025,.08,.12)*n;dt=E(E(t.pos,N(o,Gt)),N(a,st*h0*1.12))}else{const Gt=st*this.idleSide<0&&f<.1,V0=Gt?h0*1.16:h0*.88,R0=f>.05?st*Xt:Gt?.055*n:-.025*n;dt=E(E(t.pos,N(a,st*V0)),N(o,R0))}if(dt[1]=t.ground(dt[0],dt[2]),kt){const Gt=kt,V0=dt,R0=t.ground(Gt[0],Gt[2]),ue=K0=>R0-K0[1]>.35*n+1.5*Math.hypot(K0[0]-Gt[0],K0[2]-Gt[2]);for(let K0=3;K0>=0&&ue(dt);K0--)dt=ft(Gt,V0,K0/4),dt[1]=t.ground(dt[0],dt[2])}x.to=ft(x.to,dt,1-Math.exp(-e*22));const qt=$a(Math.pow(rt,.88)),r0=R(qt,rt,A);let $t=ft(x.from,x.to,r0);if(A>.001&&this.moving&&!x.settle){const Gt=-.15*Math.sin(Math.PI*U(rt/.52,0,1)),V0=(.085+.032*I)*Math.sin(Math.PI*ut(.42,1,rt)),R0=(Gt+V0)*(1+.24*I)*A*n;$t=E($t,N(M,R0))}let It=0;for(const Gt of[.25,.5,.75])It=Math.max(It,t.ground(R(x.from[0],x.to[0],Gt),R(x.from[2],x.to[2],Gt))-R(x.from[1],x.to[1],Gt));const Ut=E($t,N(M,.12*n));$t[1]=Math.max(R(x.from[1],x.to[1],r0)+It*Math.sin(Math.PI*U(rt*1.15,0,1)),t.ground($t[0],$t[2]),t.ground(Ut[0],Ut[2]));const Q0=(.048+.014*Math.min(y,2.2))*n*Math.sin(Math.PI*Math.pow(rt,.85)),te=(.19+.09*I)*n*Math.pow(Math.sin(Math.PI*U(rt/.58,0,1)),1.7),u0=(.055+.02*I)*n*Math.sin(Math.PI*rt),q0=.12*S*n*Math.sin(Math.PI*rt),U0=x.settle?x.lift*Math.sin(Math.PI*rt):R(Q0,te+u0,A)+q0;x.p=E($t,[0,U0,0]);const ee=st*this.idleSide<0&&f<.1,N0=this.moving&&!x.settle?Math.atan2(-M[0],-M[2])+st*E0:t.yaw+st*(ee?.22:.1);x.yaw=x.yaw0+be(x.yaw0,N0)*w0(rt),mt=rt<.45?R(Math.min(x.pitch0,0),ye,w0(rt/.45)):R(ye,W0,w0((rt-.45)/.55)),x.settle&&(mt*=.35),rt>=1&&(x.planted=!0,x.settle=!1,x.p=[...x.to],this.onPlant?.(O,x.p,y))}const bt=st*this.idleW<0?Math.abs(this.idleW):0;x.pitch=x.planted&&!this.moving?_t(x.pitch,-.22*bt,6,e):R(x.pitch,mt,Math.min(1,xt*4+(x.planted?0:1)))}const bs=Math.sqrt(Math.max(zt(X(i.ballL,i.ankleL))**2-(i.ankleL[1]-i.ballL[1])**2,1e-6)),et=(O,x)=>{const st=this.feet[O],lt=[-Math.sin(st.yaw),0,-Math.cos(st.yaw)],mt=[Math.cos(st.yaw),0,-Math.sin(st.yaw)],bt=O===0?i.ankleL:i.ankleR,rt=O===0?i.ballL:i.ballR,dt=u0=>E(st.p,pt(X(u0,st.p),mt,st.slope)),kt=dt(E(st.p,E(N(lt,-bs*.5),[0,bt[1],0]))),qt=dt(E(st.p,E(N(lt,bs*.5),[0,rt[1],0]))),r0=x>=0?dt(E(st.p,N(lt,-bs*.5-.055*n))):qt,$t=u0=>E(r0,pt(X(u0,r0),mt,x)),It=$t(kt),Ut=$t(qt),Q0=pt(lt,mt,st.slope),te=st.planted||x>=0?Q0:K(ft(pt(Q0,mt,x),Q0,.35));return{ankle:It,fdir:X(Ut,It),toeDir:te,side:mt,ffwd:lt}},wt=[];for(let O=0;O<2;O++){const x=this.feet[O],st=[-Math.sin(x.yaw),0,-Math.cos(x.yaw)],lt=t.ground(x.p[0]-st[0]*.1*n,x.p[2]-st[2]*.1*n),mt=t.ground(x.p[0]+st[0]*.1*n,x.p[2]+st[2]*.1*n),bt=x.planted?1:1-ut(.02,.08,x.p[1]-t.ground(x.p[0],x.p[2])),rt=Math.abs(mt-lt)>.08*n?0:Math.atan2(mt-lt,.2*n);x.slope=_t(x.slope,U(rt,-.45,.45)*bt,12,e),wt.push(et(O,x.pitch))}const f0=this.len[this.bi.thighL]+this.len[this.bi.shinL],p0=i.pelvis[1];this.flowW=_t(this.flowW,l==="flow"?1:0,2.5,e);const Ht=l==="flow"?c.t*A0:this.flowPh;this.flowPh=Ht,this.crouch=_t(this.crouch,.1*f*n+(l==="push"||l==="throw"?.04*n:0)+(l==="wave"?.05*n:0)+.07*this.flowW*n+.2*(t.hold?.stoop??0)*(t.hold?.bend??1)*n,6,e);const Nt=this.phase,Kt=xt*Math.min(1,y/1.4),B0=R(.015,.15,A),Y0=Math.cos(A0*(Nt+B0)),ke=Math.sin(A0*(Nt+R(-.04,.12,A))),_e=ct(X(wt[0].ankle,wt[1].ankle),M),Ze=Math.max(.28*n,R(this.stride*Ft*.72,Math.min(this.stride*.32,1.05*n),A)),ze=U(_e/Ze,-1.15,1.15),vs=Kt*(t.onGround&&!t.flying&&!u&&m<.1?R(Y0,ze,.84):Y0),qe=Math.cos(A0*(Nt+B0-R(.085,.06,A))),J0=Math.cos(A0*(Nt+B0-R(.16,.13,A))),Je=U(this.flex,.78,1.22),Uo=-.042*Je*(1+.28*I)*Math.cos(2*A0*(Nt-Ft*.5))*xt*A*n,Ko=-.018*Math.cos(2*A0*(Nt-.08))*xt*(1-A)*n,ii=(Uo+Ko)*(1-v)*(1-m),Pe=t.groove;if(t.landImpact>0){const O=U(t.landImpact/7.5,0,1);this.pelYV-=Math.min(t.landImpact*.42,1.75),this.landK=Math.max(this.landK,O),this.landYV-=O*3.8*n,this.landFlexV+=O*8.2,this.squashV-=O*11.5,this.landNodV+=O*1.9,O>.35&&this.face.blink(),t.landImpact=0}this.landK=_t(this.landK,0,6,e),this.first||!t.onGround||t.flying?(this.landY=0,this.landYV=0,this.landFlex=0,this.landFlexV=0):([this.landY,this.landYV]=O0(this.landY,this.landYV,0,14.2,.33,e),this.landY=U(this.landY,-.18*n,.048*n),[this.landFlex,this.landFlexV]=O0(this.landFlex,this.landFlexV,0,11.8,.38,e),this.landFlex=U(this.landFlex,-.18,.56));const Te=(1-(t.hold?U(Math.max(t.hold.w[0]??0,t.hold.w[1]??0),0,1):0))*(this.anchor?0:1),$o=.016*n*Te*(1-m)*(1-v)*(1-xt),oi=Te*(1-m)*(1-v)*(t0*.95+he*.34-Math.cos(2*A0*(Nt-Ft*.5))*.36*xt*A-Math.cos(2*A0*(Nt-.07))*.16*xt*(1-A));this.first?(this.squash=oi,this.squashV=0):([this.squash,this.squashV]=O0(this.squash,this.squashV,oi,13.5,.46,e),this.squash=U(this.squash,-1,1));const ai=ct(t.vel,o),un=this.first?0:(ai-this.lastFwdV)/e;if(this.lastFwdV=ai,this.recentSpd=this.first||y>this.recentSpd?y:_t(this.recentSpd,y,2.2,e),this.accLean=_t(this.accLean,t.onGround&&!t.flying?U(un*.024,-.02,.16):0,5.5,e),this.first||!t.onGround||t.flying||m>.1)this.inertLean=0,this.inertLeanV=0,this.brakeSink=0,this.brakeSinkV=0;else{const O=Math.abs(ct(X(wt[0].ankle,wt[1].ankle),o)),x=ut(.14*n,.3*n,O),st=un<-2.6&&y>.4,lt=B&&!this.moving&&this.recentSpd>2.2?U((this.recentSpd-1.8)*.28,0,1.15):0;if(st){const mt=U((-un-2.6)*.1*e*30,0,.38);this.inertLeanV+=mt*Te,this.brakeSinkV-=mt*.08*n*Te*x}lt>0&&(this.inertLeanV+=lt*1.12*Te,this.brakeSinkV-=lt*.13*n*Te*x),[this.inertLean,this.inertLeanV]=O0(this.inertLean,this.inertLeanV,0,10.5,.36,e),this.inertLean=U(this.inertLean,-.14,.17),[this.brakeSink,this.brakeSinkV]=O0(this.brakeSink,this.brakeSinkV,0,14.5,.62,e),this.brakeSink=U(this.brakeSink,-.024*n,.012*n)*(.25+.75*x)}const Gs=t.jumpT??9,Io=!t.onGround&&!t.flying&&!u&&Gs<.18?(Gs<.055?-.024*Math.sin(Math.PI*Gs/.055):.038*Math.sin(Math.PI*U((Gs-.055)/.125,0,1)))*n*Te:0,jo=$o*(1-U((-this.brakeSink-Math.min(0,this.landY))/(.025*n),0,1));let z0=t.pos[1]+p0-jo-this.crouch+this.landY+this.brakeSink+Io-xt*(.018*A+.016*I)*n-Math.min(t.wade*.08,.06)-(Pe?.bounce??0);const ri=(O,x,st)=>(O+x-Math.sqrt((O-x)*(O-x)+st*st))*.5,Xo=p0-i.hipL[1],Zo=Math.max(0,this.landY),Jo=.996,ci=(O,x)=>{const st=b0(h,O===0?i.hipL:i.hipR),lt=Math.hypot(x[0]-st[0],x[2]-st[2]);return x[1]+Math.sqrt(Math.max(.01,(f0*Jo)**2-lt*lt))+Xo};if(!(t.flying||u)&&m<.5){let O=1/0;for(let x=0;x<2;x++){if(!this.feet[x].planted)continue;const lt=this.moving?U((this.phase+x*.5)%1/Ft,0,1):0,mt=1-ut(R(.55,.1,Z),R(.95,.45,Z),lt);if(mt<=.001)continue;const bt=ci(x,wt[x].ankle)+(1-mt)*.14*n;O=O===1/0?bt:ri(O,bt,.02*n)}if(O<1/0&&(z0=ri(z0,O-Math.min(0,ii)+Zo*.45,.012*n)),t.onGround&&!d){const x=t.pos[1]+p0-R(.085,.125,A)*n-this.crouch+Math.min(0,this.landY)+Math.min(0,this.brakeSink)-(Pe?.bounce??0);z0=Math.max(z0,x)}Z>.001&&(z0=Math.max(z0,R(z0,t.pos[1]+p0-this.crouch-.25*f0,Z)))}if(this.first&&(this.pelY=z0,this.pelYV=0),!t.onGround||t.flying)this.pelY=z0,this.pelYV=0;else{const O=Math.abs(this.landY)>.004||Math.abs(this.landYV)>.05||Math.abs(this.brakeSink)>.004?36:24;[this.pelY,this.pelYV]=Ue(this.pelY,this.pelYV,z0,O,e);const x=.008+Math.max(0,this.landY);this.pelY>z0+x&&(this.pelY=z0+x+(this.pelY-z0-x)*Math.exp(-e/.03)),this.pelY<z0-.2*n&&(this.pelY=z0-.2*n,this.pelYV=Math.max(this.pelYV,0))}const li=this.pelY+(t.onGround&&!t.flying?ii:0);if(!(t.flying||u)&&m<.5&&t.onGround)for(let O=0;O<2;O++){const x=this.feet[O];if(!x.planted||x.pitch>.001)continue;const st=li-.004;let lt=x.pitch;for(let mt=0;mt<10&&ci(O,wt[O].ankle)<st&&lt>-1.15;mt++)lt-=.08,wt[O]=et(O,lt);x.pitch=lt}{const O=b0(h,i.hipL),x=b0(h,i.hipR),st=Math.atan2(t.ground(O[0],O[2])-t.ground(x[0],x[2]),Math.hypot(O[0]-x[0],O[2]-x[2])),lt=Math.atan2(t.ground(t.pos[0]+o[0]*.4*n,t.pos[2]+o[2]*.4*n)-t.ground(t.pos[0]-o[0]*.4*n,t.pos[2]-o[2]*.4*n),.8*n);this.slopeList=_t(this.slopeList,t.onGround?U(st*.4,-.12,.12):0,6,e),this.slopeLean=_t(this.slopeLean,t.onGround?U(lt*.3,-.12,.15)*xt:0,4,e)}const Qo=this.first?0:be(this.lastYaw,t.yaw)/e;this.lastYaw=t.yaw,this.yawRateS=this.first?0:_t(this.yawRateS,U(Qo,-6,6),10,e),this.turnLean=_t(this.turnLean,t.onGround?U(-this.yawRateS*Math.min(y,9.5)*.052,-.35,.35)*xt:0,7,e),this.turnLead=_t(this.turnLead,t.onGround&&!d?U(this.yawRateS*.26,-.46,.46):0,8,e),this.turnTilt=_t(this.turnTilt,t.onGround&&!d?U(this.turnLead*.2,-.1,.1):0,7,e);const ta=Math.abs(this.turnLead)>1e-4?E(N(o,Math.cos(this.turnLead)),N(a,Math.sin(this.turnLead))):o;let d0=d&&m>.3?d.look:t.look??E(t.pos,E(N(ta,6),[0,1.5,0]));if(this.flowW>.01){const O=.529*Math.sin(Ht),x=E(t.pos,E(E(N(o,Math.cos(O)*1.6*n),N(a,Math.sin(O)*1.6*n)),[0,1.5*n,0]));d0=ft(d0,x,this.flowW)}const Oe=(1-this.gaitW)*(1-f)*(1-v)*(1-m),P0=(1-(t.hold?U(Math.max(t.hold.w[0]??0,t.hold.w[1]??0),0,1):0))*(this.anchor?0:1),Qe=Oe*P0;if(Oe>.01&&l==="idle")if(!t.look&&Qe>.01){const O=t.time/3.1,x=Math.floor(O),st=O-x,lt=$t=>{const It=Math.sin($t*127.1+311.7)*43758.5453;return It-Math.floor(It)},mt=(lt(x)*2-1)*.9,bt=(lt(x+1)*2-1)*.9,rt=(lt(x+37)*2-1)*.35,dt=(lt(x+38)*2-1)*.35,kt=ut(.76,1,st),qt=R(mt,bt,kt)+.06*Math.sin(t.time*.7),r0=R(rt,dt,kt)+.05*Math.sin(t.time*.45+1.1);d0=E(d0,N(E(N(a,qt*zt(X(d0,t.pos))*.16),[0,r0*.48,0]),Qe))}else{const O=t.time;d0=E(d0,N(E(N(a,(Math.sin(O*.21)*.9+Math.sin(O*.53+1)*.35)*zt(X(d0,t.pos))*.12),[0,Math.sin(O*.29+2)*.25,0]),Oe))}if(v>.001&&!(f>.2||l!=="idle")){const O=zt(t.vel),x=Math.hypot(t.vel[0],t.vel[2]),st=x>.5?[t.vel[0]/x,0,t.vel[2]/x]:o,lt=O>.8?U(Math.atan2(t.vel[1],x)-.42*Math.min(O/4,1),-.8,.3):0,mt=E(N(st,Math.cos(lt)),[0,Math.sin(lt),0]);d0=ft(d0,E(t.pos,E(N(mt,10),[0,1.45*n,0])),v)}{const O=X(d0,t.pos),x=Math.abs(be(0,Math.atan2(ct(O,a),ct(O,o))));d0=ft(d0,E(t.pos,E(N(o,6),[0,1.5,0])),ut(1,1.7,x))}const hi=d0;v>.001&&(d0=W(d0));const fi=X(d0,E(t.pos,[0,1.4*n,0])),ea=U(be(0,Math.atan2(ct(fi,a),ct(fi,o))),-1.4,1.4),xs=this.armT,pi=l==="push"||l==="throw"?xs<.12?-.45*w0(xs/.12):xs<.3?-.45+.95*w0((xs-.12)/.18):.5*(1-w0(U((xs-.3)/.5,0,1))):0,sa=this.flowW*.46*Math.sin(Ht);this.twist=_t(this.twist,U(ea*.55,-.7,.7)*Math.max(f,.3*(1-v))*(1-this.flowW)*(1-m)+sa+pi,pi!==0?18:6,e);const na=xt*(.055+.185*A+.17*I)*Math.min(1,y/1.8)+this.accLean+this.slopeLean+.06*S*xt+(l==="push"||l==="throw"?.22:0)+(l==="hold"?.06:0)-(l==="wave"?.08:0)+.5*(t.hold?.stoop??0);this.lean=_t(this.lean,R(na,d?.lean??.15,m),6,e);const mn=(U(-this.squash,-.9,1)*.14*P0*(1-m)*(1-v)+this.inertLean*1.15+this.landFlex*.68*P0)*(1-m)*(1-v);if(this.first)this.spineLag=mn,this.spineLagV=0,this.chestLag=mn,this.chestLagV=0,this.clavDrop=0,this.clavDropV=0;else{[this.spineLag,this.spineLagV]=O0(this.spineLag,this.spineLagV,mn,14.5,.56,e),this.spineLag=U(this.spineLag,-.28,.44),[this.chestLag,this.chestLagV]=O0(this.chestLag,this.chestLagV,this.spineLag,9,.44,e),this.chestLag=U(this.chestLag,-.34,.52);const O=U(this.squash*.15+t0*.28-this.chestLag*.55-this.landFlex*.16,-.34,.36)*P0*(1-m)*(1-v);[this.clavDrop,this.clavDropV]=O0(this.clavDrop,this.clavDropV,O,10.5,.48,e),this.clavDrop=U(this.clavDrop,-.34,.36)}const L0=P0*(1-m)*(1-v);this.braidSway=-ke*(1.3+2.9*A)*xt;const di=Math.sin(t.time*.45)+.35*Math.sin(t.time*.17+1.3),ia=R(.032,.014,A)*n*ke*Kt,oa=U(this.turnLead*.045,-.03,.03)*n*Oe*L0,ui=Oe*di*R(.009,.013,P0)*n+this.idleW*R(.036,.05,P0)*n+ia+oa+this.flowW*Math.sin(Ht)*.065*n+(Pe?.sway??0),mi=this.idleW*.075*Qe,wn=-Kt*R(.095,.145,A)*Y0-this.turnLead*.26*L0+mi,bn=Kt*R(.082,.052,A)*ke+Oe*di*R(.012,.016,P0)+this.idleW*R(.095,.125,P0)+this.slopeList*(1-v),wi=R(.125,.26,A)*vs+this.turnLead*.38*L0-mi*.7;let gs=[t.pos[0]+a[0]*ui,li,t.pos[2]+a[2]*ui],bi={o:gs,x:h.x,y:h.y,z:h.z};if(m>.001&&d){-Math.sin(d.yaw),-Math.cos(d.yaw),-Math.cos(d.yaw),Math.sin(d.yaw);const O=w0(m);gs=ft(gs,d.pelvis,O);const x=t.yaw+be(t.yaw,d.yaw)*O,st=[-Math.sin(x),0,-Math.cos(x)],lt=[-Math.cos(x),0,Math.sin(x)];bi={o:gs,x:lt,y:[0,1,0],z:st}}const vi=R(.4,.8,xt*A),xi=R(vi,R(.36,.58,xt*A),L0),gi=R((.7-vi)*.5,R(.28,.21,xt*A),L0),aa=1-xi-gi,ra=(-.02*t0+.04*he+.02*ne)*L0,ca=(-.05*t0+.07*he+.03*ne)*L0,la=(-.09*t0+.09*he+.02*ne)*L0,ha=this.landFlex*.28*L0,fa=this.landFlex*.42*L0,pa=this.landFlex*.16*L0,D0=qs(bi,wn*(1-m)+this.twist*.25+F.twist*v*.2,this.lean*xi+ha+ra+F.hipPitch*v+.1*m,(bn+this.turnLean)*(1-m)+F.bend*v*.3),yi=O=>X(O,i.pelvis),vn=b0(D0,yi(i.waist));this.setBone(this.bi.pelvis,D0.o,vn,D0.z);const Mi=U(A*xt*.85+(u?.65:0)+(t.flying&&y>15?.35:0),0,1);this.exertion=_t(this.exertion,Mi,Mi>this.exertion?.65:.18,e),this.breathT+=e*R(1.55,3.1,this.exertion);const Hs=(this.breathT/A0%1+1)%1,ki=(Hs<.38?ut(0,.38,Hs):Hs<.84?1-ut(.38,.84,Hs):0)-.42;this.lungs=_t(this.lungs,this.breath?U(this.breath.v,0,1):.5,7,e),this.breathK=_t(this.breathK,this.breath?U(this.breath.k,0,1):0,4,e);const _i=R(R(Math.sin(t.time*1.6)*.012,-ki*R(.022,.05,this.exertion),P0),-(this.lungs-.5)*.05,this.breathK);this.breathShrug=R(ki*R(.022,.048,this.exertion)*(1-m)*P0,(this.lungs-.45)*.1,this.breathK);const da=.038*Kt*Math.sin(2*A0*(Nt-.05))*(1-m)*(1-v),ua=-.034*Kt*Math.sin(2*A0*(Nt-.14))*(1-m)*(1-v),ma=(wi-wn)*.35*(1-m)+this.twist*.3+F.twist*v*.4,wa=this.lean*gi+fa+ca+this.spineLag*.45*(1-v)+da-F.arch*v*.4,ba=-bn*R(.6,.55,L0)*(1-m)+F.bend*v*.5,xn=qs(D0,ma,wa,ba),Ys=E(vn,l0(xn,X(i.chestBase,i.waist)));this.setBone(this.bi.spine,vn,Ys,xn.z);const va=(wi-wn)*.65*(1-m)+this.twist*.45+F.twist*v*.6+(Pe?.twist??0),xa=this.lean*aa+pa+la+(this.chestLag*.94+(this.chestLag-this.spineLag)*.58)*(1-v)+ua+_i-F.arch*v*.6-.06*m+(Pe?.rock??0),ga=-bn*R(.5,.65,L0)*(1-m)+F.bend*v*.5+(Pe?.roll??0),Yt=qs(xn,va,xa,ga),fe={o:Ys,x:Yt.x,y:Yt.y,z:Yt.z},Us=b0(fe,X(i.neckBase,i.chestBase));this.setBone(this.bi.chest,Ys,Us,Yt.z);const ys=as({o:Us,x:Yt.x,y:Yt.y,z:Yt.z},d0),ya=U(Math.atan2(ys[0],Math.max(ys[2],.05))+this.turnLead*.55*L0,-.85,.85)+F.headYaw*v,Ma=U(-Math.atan2(ys[1]-.15*n,Math.hypot(ys[0],ys[2])),-.6-.35*v,.55)-F.headPitch*v;if(this.headYaw=_t(this.headYaw,ya,7+7*xt,e),this.headPitch=_t(this.headPitch,Ma,7+5*xt+14*this.landK,e),this.first)this.landNod=0,this.landNodV=0;else{const O=U(-this.pelYV*.14-this.accLean*.2+this.chestLag*.54+this.landFlex*.1-t0*.14,-.22,.28)*(1-m)*(1-v);[this.landNod,this.landNodV]=Ue(this.landNod,this.landNodV,O,7.5,e)}const zi=U(this.landNod,-.24,.3),ka=Qe*(this.idleW*-.055+U(this.headYaw*.08,-.06,.06)),_a=-this.turnLean*.65*L0*xt,Pi=Pe?.nod??0,Li=(Pe?.tilt??0)+this.turnTilt+ka+_a,Ai=qs(Yt,this.headYaw*bo.turn,(this.headPitch+Pi+zi)*bo.nod,Li*.5),Ks=E(Us,l0(Ai,X(i.headBase,i.neckBase)));this.setBone(this.bi.neck,Us,Ks,Ai.z);const Ms=qs(Yt,this.headYaw,this.headPitch+Pi+zi,Li),za=E(Ks,l0(Ms,X(i.headTop,i.headBase)));this.setBone(this.bi.head,Ks,za,Ms.z),this.J.chest=Ys,this.J.pelvis=gs,this.J.head=E(Ks,N(Ms.y,.09*n)),this.J.headFwd=Ms.z,this.J.headUp=Ms.y;{const O=this.asset.header.face;this.J.lip=this.skinPoint(this.bi.head,[0,O.mouth_y-.007,(O.nose_tip?.[1]??this.asset.header.eye.z+.04)-.026])}const Pa=v>.001?W(c.target):c.target,gn=ut(.35,1,z)*this.flyW,pe=b0(fe,[0,(i.shoulderL[1]-i.chestBase[1])*.6,.05*n]),ts=K(X(Pa,pe)),Ee=K(Lt(ts,[0,1,0])),La=Lt(Ee,ts),ie=this.armT,Le=Kt*R(.44,.9,A)*(1+.14*I);for(const O of[1,-1]){const x=O>0?0:1,st=O>0?"L":"R",lt=O>0?i.shoulderL:i.shoulderR,mt=O>0?i.clavL:i.clavR,bt=xt*A,rt=-O*Le*vs-Le*.04,dt=-O*Le*vs-Le*(.09+.05*I),kt=R(rt,dt,bt);if(this.first)this.armSett[x]=kt,this.armSettV[x]=0,this.lastSw[x]=kt;else{const St=R(10.5,28,xt),Pt=R(.48,.88,xt);[this.armSett[x],this.armSettV[x]]=O0(this.armSett[x],this.armSettV[x],kt,St,Pt,e),this.armSett[x]=U(this.armSett[x],-1.3,1.35)}const qt=R(this.armSett[x],kt,ut(.3,.9,xt)),r0=this.first?0:U((qt-this.lastSw[x])/e,-10,10);this.lastSw[x]=qt;const $t=-O*Le*qe,It=U($t/Math.max(Le,.1),-1,1),Ut=R(.84,1.06,U((Je-.78)/.44,0,1)),Q0=(1.28+.12*I+.42*It)*Ut,te=U(this.chestLag*1.45+this.landFlex*.65,-.35,1.25)*P0*(1-m),u0=Math.max(0,te),q0=Qe*(O*this.idleW<0?Math.abs(this.idleW):0),U0=U(-O*this.turnLean*.42,-.03,.15),ee=P0*(1-m)*ut(2,4,this.recentSpd),N0=-O*U(this.yawRateS*.025,-.08,.08)*P0*(1-xt*.6)*(1-m),Gt=-this.inertLean*.65*(O>0?1.1:.9)*ee+N0,V0=-te*.34*(O>0?1.12:.86)*(1-xt*.7),R0=.29*Qe+.1*q0,ue=R(R0,.22+ut(-.45,.72,It)*.5*Kt,xt),K0=R(ue,Q0,bt)+.025*_i*35*Oe+.3*u0+Math.max(0,this.inertLean)*.18*ee,$s=(.036-.04*Math.max(0,qt/Math.max(Le,.1)))*Kt,Is=R(.086,.138,bt)+$s+.5*q+.2*u0+U0+.022*q0,ks=pt([O*Math.sin(Is),-Math.cos(Is),0],[1,0,0],-qt-Gt-V0-.08*q);let _s=pt(ks,[1,0,0],-K0);this.elbAim[x]=K(ft(l0(Yt,ks),l0(Yt,[O*.34,-.52,-.78]),.55*bt)),_s=K(E(_s,[-O*R(.1,.28,bt)*Math.max(0,$t)/Math.max(Le,.1),0,0]));const m0=this.len[this.bi["uarm"+st]],$0=this.len[this.bi["farm"+st]];let g0=b0(fe,X(E(lt,E(N(ks,m0),N(_s,$0*.97))),i.chestBase));const es=U(-this.fdOmega[x]*.048,-.36,.36),Aa=-O*Kt*R(.26,.2,bt)*J0+es*.8-U(r0*.025,-.18,.18)*(1-.5*bt),Fa=U(-this.pelYV*.14+t0*.44-Math.max(0,this.chestLag)*.46+this.inertLean*.65,-.48,.5),Sa=U((Aa+Fa)*(1-m)*(1-v),-.54,.54),Wa=U(O*(.14*Kt*qe+.12*u0-.1*t0)*(1-m)*(1-v),-.28,.28);if(this.first?(this.wristFlex[x]=0,this.wristFlexV[x]=0,this.wristRoll[x]=0,this.wristRollV[x]=0):([this.wristFlex[x],this.wristFlexV[x]]=O0(this.wristFlex[x],this.wristFlexV[x],Sa,14.5,.48,e),this.wristFlex[x]=U(this.wristFlex[x],-.55,.55),[this.wristRoll[x],this.wristRollV[x]]=O0(this.wristRoll[x],this.wristRollV[x],Wa,14.5,.48,e),this.wristRoll[x]=U(this.wristRoll[x],-.32,.32)),x===0&&(this.airArmW=this.first||v>.5?0:t.onGround?_t(this.airArmW,0,14,e):1),v>.001){const St=b0(fe,X(lt,i.chestBase));let Pt=N(F.hand[x],n);if(Pt=this.capArm(Pt),F.over>.001){const jt=this.overArm(O,Pt[2]),Rt=zt(Pt),c0=zt(jt.t),s0=F.over;if(Rt>1e-4){const k0=N(Pt,1/Rt),G0=N(jt.t,1/c0),we=4*s0*(1-s0)*(1-ct(k0,G0))*.5;Pt=N(K(E(E(N(k0,1-s0),N(G0,s0)),[O*we,0,0])),R(Rt,c0,s0))}else Pt=ft(Pt,jt.t,s0);this.overAim[x]=jt.aim,F.palm[x]=K(E(ft(F.palm[x],jt.palm,F.over),[0,-4*F.over*(1-F.over),0]))}g0=ft(g0,E(St,l0(Yt,Pt)),v)}else if(!t.onGround||this.airArmW>.01){const St=b0(fe,X(lt,i.chestBase));if(!t.onGround){const Rt=ut(1.2,5,y),c0=ut(-6.5,-13,t.vel[1]),s0=this.airLead===0?-1:1,k0=O===s0,G0=[O*(.125+.015*he)*n,(-.265+.02*he+(k0?.028:-.025))*n,(k0?R(.2,.24,Rt):R(.11,.06,Rt))*n],we=[O*(.145+.025*ne+.055*c0)*n,(-.185+.068*ne+.16*c0+(k0?.032:-.028)*ne)*n,((k0?.19:.1)-.03*ne)*n];let Ne=ft(G0,we,ne);if(t0>.001){const Oa=[O*(k0?.13:.15)*n,(k0?.16:-.14)*n,(k0?R(.23,.27,Rt):R(-.15,-.22,Rt))*n];Ne=ft(Ne,Oa,t0)}const Ps=t.jumpT??9,Ve=t.jump===2?ut(0,.12,Ps)*(1-ut(.4,.75,Ps)):0;Ve>0&&(Ne=ft(Ne,[O*.26*n,.44*n,.08*n],Ve)),this.lastAirLoc[x]=Ne}const Pt=E(St,E(N(a,this.lastAirLoc[x][0]),E(N(o,this.lastAirLoc[x][2]),[0,this.lastAirLoc[x][1],0]))),jt=K(l0(Yt,[O*.4,-.78,-.48]));this.elbAim[x]=K(ft(this.elbAim[x],jt,this.airArmW)),g0=ft(g0,Pt,.92*this.airArmW)}let C0=g0;const qa=(.1*It*Kt-.16*he-.14*te+.08*t0)*(1-v)*(1-m)*P0;let I0=0,y0=R(U(.4+.2*A+qa,.1,.78),F.curl[x],v),De=R(.1*A,F.grip[x],v),j0=0;const kn=N(Ee,-O*.17*n),oe=St=>E(E(pe,N(ts,St*n)),kn);if(f>.01||l!=="idle"){let St=C0;switch(l){case"draw":{const Pt=w0(U(ie/.8,0,1)),jt=E(E(pe,[0,-.42*n,0]),E(N(ts,.3*n),kn));St=ft(jt,oe(.42),Pt),I0=1,y0=.35;break}case"hold":case"wave":{if(l==="hold"&&c.flame){O<0&&(St=E(oe(.3),E(N(Ee,-.07*n),[0,(-.1+.008*Math.sin(t.time*1.6))*n,0])),I0=1,y0=.08);break}const Pt=1.7,jt=x*Math.PI,Rt=O<0,c0=(Rt?.12:.09)*n,s0=E(N(Ee,Math.cos(t.time*Pt+jt)*c0*.9),N(La,Math.sin(t.time*Pt+jt)*c0)),k0=Rt?oe(.36+.06*Math.sin(t.time*Pt*.5)):E(oe(.12),E(N(Ee,-O*.06*n),[0,-.1*n,0]));if(St=E(k0,s0),I0=Rt?-.35:.25,y0=Rt?.15:.35,l==="wave"){const G0=w0(U(ie/.9,0,1));St=ft(St,E(pe,E(E([0,.55*n,0],N(o,.15*n)),N(a,O*.25*n))),G0),I0=-1,y0=.1}break}case"swirl":{const Pt=t.time*2.6+(x===0?0:Math.PI);St=E(pe,E(E(N(o,(.33+.13*Math.cos(Pt))*n),N(a,Math.sin(Pt)*.36*n)),[0,(-.1+.07*Math.sin(Pt*2+.6))*n,0])),I0=-.55,y0=.15;break}case"push":case"throw":{const Pt=O<0,jt=E(pe,E(N(ts,-.12*n),E(kn,[0,.05*n,0]))),Rt=Pt?E(oe(.7),N(Ee,.12*n)):E(pe,E(N(ts,-.2*n),E(N(Ee,-O*.3*n),[0,-.25*n,0])));St=ie<.12?ft(oe(.35),jt,w0(ie/.12)):ie<.22?ft(jt,Rt,w0((ie-.12)/.1)):ft(Rt,g0,w0(U((ie-.5)/.6,0,1))),I0=Pt?-.05:.3,y0=ie<.22?-.15:.35;break}case"freeze":{const Pt=[Math.sin(t.time*41+x)*.004,Math.sin(t.time*37)*.004,0];St=E(oe(.3),E(Pt,[0,.02*n,0])),I0=-.6,y0=.5,De=1;break}case"melt":{const Pt=w0(U(ie/.5,0,1));St=ft(oe(.25),oe(.55),Pt),I0=-.15,y0=-.2;break}case"carryIce":{St=E(oe(.5),[0,.08*n,0]),I0=-.2,y0=.35,De=.3;break}case"flow":{if((c.orb??0)>0){const s0=c.orb+.03*n,k0=.45*Math.sin(Ht),G0=(O>0?.35:Math.PI+.35)+k0,we=[.05*Math.sin(Ht)*n,(-.2+.03*Math.cos(Ht*2))*n,.4*n],Ne=[we[0]+Math.cos(G0)*s0,we[1]+Math.sin(G0)*s0,we[2]],Ps=l0(Yt,[Math.cos(G0),Math.sin(G0),0]);let Ve=Et(this.fdPrev[x],Ps);Ve=zt(Ve)>.001?K(Ve):l0(Yt,[0,0,1]),St=X(E(pe,l0(Yt,Ne)),N(Ve,this.len[this.bi["hand"+st]]*.5)),this.flowPd[x]=N(Ps,-1),I0=0,y0=.3;break}const Pt=(O>0?Math.PI/2:-Math.PI/2)-Ht,jt=Math.cos(Pt),Rt=Math.sin(Pt);St=E(pe,l0(Yt,[O*(.11+.13*jt)*n,(-.05+.25*Rt)*n,(.3+.06*Rt)*n]));const c0=ut(-.35,.45,Rt);this.flowPd[x]=K(ft([0,-1,0],K(E(N(Yt.z,-1),N(Yt.x,-O*.35))),c0)),I0=0,y0=.16;break}default:St=C0}if(j0=l==="push"||l==="throw"||l==="melt"||l==="freeze"||l==="draw"?1:l==="flow"?this.flowW:U(f*1.2,0,1),gn>.001&&(l==="hold"||l==="draw"||l==="wave"||l==="swirl"||l==="idle")){const Pt=O<0,jt=b0(fe,X(lt,i.chestBase)),Rt=(k0,G0,we)=>E(jt,l0(Yt,[O*k0*n,G0*n,we*n])),c0=t.time*1.7+x*Math.PI;let s0=Pt?Rt(.19+.05*Math.cos(c0),.47+.04*Math.sin(c0*.5),.19+.07*Math.sin(c0)):Rt(.44+.04*Math.sin(c0),-.03+.05*Math.cos(c0),.13+.07*Math.cos(c0));l==="draw"&&Pt&&(s0=ft(Rt(.12,.12,.47),Rt(.15,.3,.25),w0(U(ie/.8,0,1)))),St=ft(St,s0,gn),this.flyPd[x]=l0(Yt,Pt?[O*.1,.25,1]:[O*.45,-.1,1]),l!=="idle"&&(j0=Math.max(j0,U(f*1.2,0,1)))}C0=ft(C0,St,j0)}const M0=d?null:t.hold?.hands[x]??null;let e0=d?d.hands[x]:M0&&t.hold?.leaned&&v>.001?{...M0,palm:W(M0.palm),fwd:P(M0.fwd),down:P(M0.down),tips:M0.tips.map(St=>St&&W(St)),elbow:M0.elbow&&P(M0.elbow),knuckles:M0.knuckles&&W(M0.knuckles),neck:M0.neck&&{...M0.neck,at:W(M0.neck.at),axis:P(M0.neck.axis),up:P(M0.neck.up)}}:M0;const ss=this.anchor;if(e0&&ss&&ss.k[x]>.001){const St=N(X(this.skinPoint(ss.bone,ss.local),ss.was),ss.k[x]);zt(St)<.25*n&&(e0=vc(e0,St))}let T0=0;const Fi=d?m*1.4-.4:t.hold?.w[x]??0;if(e0&&Fi>.001){T0=w0(U(Fi,0,1)),(e0.palmFree??0)>0&&!e0.exact&&this.handM[x]&&e0.tips.some(jt=>jt)&&(e0=this.chordPalm(x,O,st,e0,T0,e));const St=this.len[this.bi["hand"+st]],Pt=e0.knuckles?X(e0.knuckles,N(e0.fwd,this.knuckleLen(st))):X(e0.palm,N(e0.fwd,St*.55));C0=ft(C0,Pt,T0),y0=R(y0,Number.isFinite(e0.curl)?e0.curl:.55,T0),De=R(De,0,T0)}this.palmV[x]=_t(this.palmV[x],I0,10,e),Number.isFinite(y0)||(y0=Number.isFinite(this.curlV[x])?this.curlV[x]:.2),Number.isFinite(De)||(De=Number.isFinite(this.gripV[x])?this.gripV[x]:0),this.curlV[x]=_t(this.curlV[x],y0,10,e),this.gripV[x]=_t(this.gripV[x],De,12,e),this.first&&this.hands[x].reset(C0),this.hands[x].shift(p);const Ta=Math.max(R(.94,.99,A)*xt*(1-v)*(1-.55*this.landK),.55*t0,T0,.8*Math.min(1,this.surfW+this.subW));if(C0=ft(this.hands[x].update(e,C0),C0,Ta*(1-j0)+j0*0),T0<.01&&j0<.01&&v<.01&&m<.01){const St=as(fe,C0);if(St[1]<.18*n){const Pt=Math.max(.115*n,this.fit.shW*.8),jt=.115*n,Rt=St[0]/Pt,c0=St[2]/jt,s0=Math.hypot(Rt,c0);s0<1&&(s0>1e-4?(St[0]=Rt/s0*Pt,St[2]=c0/s0*jt):St[0]=O*Pt,C0=b0(fe,St))}}this.elbAimW[x]=Math.max(bt,.95*this.airArmW)*(1-j0)*(1-T0)*(1-v);const Si=F.over>.001?ft(F.elbow[x],this.overAim[x],F.over):F.elbow[x],Wi=zt(Si);v>.001&&Wi>.05&&(this.elbAim[x]=K(l0(Yt,Si)),this.elbAimW[x]=Math.max(this.elbAimW[x],v*Math.min(1,Wi)*(1-j0)*(1-T0)));const _n=gn*j0;let me=Math.max(v*(1-j0),_n),zs=_n>.001?K(ft(l0(Yt,F.palm[x]),this.flyPd[x],_n/Math.max(me,1e-4))):l0(Yt,F.palm[x]);const zn=l==="flow"?this.flowW*j0:0;zn>.001&&(zs=K(ft(me>.001?zs:this.flowPd[x],this.flowPd[x],zn)),me=Math.max(me,zn)),e0&&T0>.001&&(zs=K(ft(me>.001?zs:e0.down,e0.down,T0)),me=Math.max(me,T0)),this.armIK(O,st,fe,Yt,mt,lt,C0,this.palmV[x],this.curlV[x],this.gripV[x],me>.001?zs:null,me,e0&&T0>.001?e0:null,T0,e)}for(const O of[1,-1]){const x=O>0?0:1,st=O>0?"L":"R",lt=wt[x],mt=O>0?i.hipL:i.hipR,bt=b0(D0,yi(mt)),rt=lt.ffwd,dt=lt.side;let kt=lt.fdir;const qt=zt(kt);let r0=lt.ankle;const $t=this.len[this.bi["thigh"+st]],It=this.len[this.bi["shin"+st]],Ut=this.feet[x];if(!Ut.planted&&!Ut.air&&this.moving&&!Ut.settle&&Ut.t<.44){const m0=R(.45,.75,A)*xt*ut(0,.14,Ut.t)*(1-ut(.24,.44,Ut.t)),$0=X(r0,bt),g0=zt($0),es=($t+It)*(1-.06*m0);g0>es&&(r0=E(bt,N($0,es/g0)))}const Q0=K(X(r0,bt)),te=K(E(Lt(Q0,N(dt,-1)),N(rt,.25)));let u0=ct(te,rt)>0?te:rt;m>.001&&(u0=K(ft(u0,d?.knees?.[x]??K(E(rt,[0,.6,0])),m)));let q0=Bn(bt,r0,$t,It,u0,.02*($t+It)),U0=K(X(r0,q0)),ee=N(dt,-1);if(v>.001){const m0=F.leg[x],$0=pt(pt(N(D0.y,-1),D0.z,O*m0[2]),D0.x,-(m0[0]+k*.8)),g0=pt($0,D0.x,Math.max(m0[1]+Math.abs(k)*.4,.02)),es=pt(g0,D0.x,-(this.fit.foot-fc*this.flex*U(m0[3],0,1)));q0=ft(q0,E(bt,N($0,$t)),v),U0=K(ft(U0,g0,v)),kt=N(K(ft(K(kt),es,v)),qt),u0=K(ft(u0,pt(D0.z,D0.x,-m0[0]),v)),ee=K(ft(ee,D0.x,v))}const N0=E(q0,N(U0,It));let Gt=lt.toeDir;const V0=Math.atan2(ct(U0,rt),-U0[1])-this.shinTilt[x],R0=m0=>{for(let $0=0;$0<6&&m0<0;$0++){const g0=E(E(N0,pt(kt,dt,m0)),N(pt(Gt,dt,m0),this.len[this.bi["toe"+st]]));if(g0[1]>t.ground(g0[0],g0[2])+.012*n)break;m0*=.6}kt=pt(kt,dt,m0),Gt=pt(Gt,dt,m0)};if(Ut.planted||Ut.air)this.ankA[x]=Ut.pitch-V0;else if(v<.999){const m0=ut(0,.05,Ut.t)*(1-ut(.72,.97,Ut.t))*(1-v),$0=R(this.ankA[x],R(.03,.08,A),ut(0,.35,Ut.t));R0(m0*(V0+$0-Ut.pitch))}m>.001&&d&&v<.999&&R0(-Math.max(0,Ut.pitch-V0-.22)*m*(1-v));const ue=E(N0,kt),K0=K(kt),$s=K(ft(Gt,K0,v)),Is=E(ue,N($s,this.len[this.bi["toe"+st]])),[ks,_s]=vo(K(X(q0,bt)),U0,X(N0,bt),u0);this.setBone(this.bi["thigh"+st],bt,q0,ks),this.setBone(this.bi["shin"+st],q0,N0,_s),this.setBone(this.bi["foot"+st],N0,ue,K(Lt(K0,ee))),this.setBone(this.bi["toe"+st],ue,Is,K(Lt($s,ee))),O>0?this.J.footL=N0:this.J.footR=N0}if(this.setBone(this.bi.root,t.pos,E(t.pos,o),[0,1,0]),t.waterLevel!=null&&this.surfW>.01){const O=L[1]+_(X(this.J.head,L))[1],x=U(t.waterLevel+.19*n-O,-.6,1.2)*this.surfW;this.floatY=this.first?x:_t(this.floatY,x,5,e)}else this.floatY=_t(this.floatY,0,5,e);b=F.lift*v+this.floatY,v>.001&&this.leanBody(L,o,a,z,T,b);const Ae=t.body&&t.body.w>.001&&_0.bodyKit?Math.min(1,t.body.w):0;Ae>0?this.bodyPass(t,t.body.goal,Ae,e):this.bodyWas>0&&this.bodyRelease(t);const Be=Ae>.5?t.body.goal.tumble:null;Be&&(Be.pitch||Be.roll||Be.lift)&&this.leanBody(N(E(this.J.pelvis,this.J.chest),.5),o,a,Be.pitch,Be.roll,Be.lift);const yn=t.flip??0;yn>0&&this.leanBody(N(E(this.J.pelvis,this.J.chest),.5),o,a,2*Math.PI*yn-Math.sin(2*Math.PI*yn),0,0),this.bodyWas=Ae;const de=t.posed&&t.posed.w>.001?t.posed:null;de&&this.blendPosed(de.bones,Math.min(1,de.w));let Mn=Ae>0&&t.body.goal.look?ft(hi,t.body.goal.look,Ae):hi;de?.look&&(Mn=ft(Mn,de.look,ut(0,1,de.w))),this.rigFace(e,Mn,f*(1-Ae)*(1-Math.min(1,de?.w??0)),l),this.graceSpeed=zt(t.vel),this.graceT+=e,this.posedW=Math.max(Ae,de?Math.min(1,de.w):0),this.hangK=_1(this.asset,this.bones,e),this.rigChains(e,t,p,v);for(const O of this.props){const x=this.propAt.get(O);if(x){this.setProp(O,x);continue}const st=this.B[O];this.setBone(O,X(st.head,[0,500,0]),X(st.tail,[0,500,0]),st.up)}this.first=!1;for(let O=0;O<this.nBones;O++)cs(this.bones,O*16,this.dq,O*8)}bodyPass(t,e,s,i){const n=_0.bodyKit,o=this.bodyM??=new n.BodyModel(this.asset,this.female),a=this.bodyS??=new n.BodyState,h=s<.999?this.bodyNormal??=new Float32Array(this.bones.length):null;h&&h.set(this.bones),(this.bodyWas<=0||this.first)&&a.reset(),a.dt=i;const c=this.bodyPose=n.solveBody(o,e,a,a.x?4:40),f=this.bi,l=this.sk;this.setBone(f.pelvis,c.pel.o,c.waist,c.pel.z),this.setBone(f.spine,c.waist,c.chestBase,c.mid.z),this.setBone(f.chest,c.chestBase,c.neckBase,c.ch.z),this.setBone(f.neck,c.neckBase,c.headBase,c.nk.z),this.setBone(f.head,c.headBase,c.headTop,c.hd.z);for(let m=0;m<2;m++){const u=c.legs[m],w=m===0?"L":"R",[v,F]=vo(K(X(u.knee,u.hip)),K(X(u.ankle,u.knee)),X(u.ankle,u.hip),u.pole);this.setBone(f["thigh"+w],u.hip,u.knee,v),this.setBone(f["shin"+w],u.knee,u.ankle,F),this.setBone(f["foot"+w],u.ankle,u.ball,u.footUp),this.setBone(f["toe"+w],u.ball,u.toe,u.toeUp)}this.swapArmState();const p={o:c.chestBase,x:c.ch.x,y:c.ch.y,z:c.ch.z};for(const m of[1,-1]){const u=m>0?0:1,w=m>0?"L":"R",v=m>0?l.shoulderL:l.shoulderR,F=m>0?l.clavL:l.clavR,z=c.hands[u];if(z){const T={...z.goal,bear:z.bear,shoulder:!0};this.armIK(m,w,p,c.ch,F,v,z.wrist,0,T.curl??.55,0,T.down,1,T,1,i)}else{const k=pt([m*Math.sin(.13),-Math.cos(.13),0],[1,0,0],-.05),L=pt(k,[1,0,0],-.32),_=this.len[f["uarm"+w]],b=this.len[f["farm"+w]],W=b0(p,X(E(v,E(N(k,_),N(L,b*.97))),l.chestBase));this.armIK(m,w,p,c.ch,F,v,W,0,.42,0,null,0,null,0,i)}}const d=this.armStat.map(m=>({...m}));if(this.swapArmState(),s>=.5&&this.armStat.forEach((m,u)=>Object.assign(m,d[u])),h){const m=this.chainBones();for(let u=0;u<this.nBones;u++){if(m.has(u))continue;const w=u*16;cs(h,w,this.dqA,0),cs(this.bones,w,this.dqB,0),xo(this.dqA,this.dqB,s,this.bones,w)}}this.jointsFromBones()}bodyRelease(t){const e=this.bodyPose,s=U(this.bodyWas,0,1);if(e)for(let i=0;i<2;i++){const n=this.feet[i],o=e.legs[i];if(!n||!o||!n.planted&&s<.5)continue;const a=ft(n.p,ft(o.ankle,o.ball,.5),s);n.p=[a[0],t.ground(a[0],a[2]),a[2]],n.planted=!0,n.air=!1,n.t=1,n.pitch=R(n.pitch,0,s)}this.bodyS?.reset()}swapArmState(){const t=this.bodyArm??={tw:[0,0],sw:[null,null],swv:[0,0],psi:[0,0],tips:[[0,0,0,0,0],[0,0,0,0,0]],fd:[[0,0,1],[0,0,1]]};[t.tw,this.twPrev]=[this.twPrev,t.tw],[t.sw,this.swPrev]=[this.swPrev,t.sw],[t.swv,this.swVel]=[this.swVel,t.swv],[t.psi,this.psi]=[this.psi,t.psi],[t.tips,this.tipsW]=[this.tipsW,t.tips],[t.fd,this.fdPrev]=[this.fdPrev,t.fd]}chainSkip=null;chainBones(){return this.chainSkip??=new Set([...this.chains.flatMap(t=>Array.from({length:t.bind.length-1},(e,s)=>t.b0+s)),...this.props])}hangK=0;posedW=0;dqA=new Float32Array(8);dqB=new Float32Array(8);blendPosed(t,e){const s=this.chainBones(),i=this.bones;for(let n=0;n<this.nBones;n++){if(s.has(n))continue;const o=n*16;if(e>=.999){for(let a=0;a<16;a++)i[o+a]=t[o+a];continue}cs(i,o,this.dqA,0),cs(t,o,this.dqB,0),xo(this.dqA,this.dqB,e,i,o)}this.jointsFromBones()}jointsFromBones(){const t=this.B,e=this.bi,s=(n,o=.5)=>{const a=t[e[n]];return this.skinPoint(e[n],ft(a.head,a.tail,o))};this.J.handL=s("handL"),this.J.handR=s("handR"),this.J.chest=s("chest",0),this.J.pelvis=s("pelvis",0),this.J.footL=s("footL",0),this.J.footR=s("footR",0),this.J.head=this.skinPoint(e.head,E(t[e.head].head,[0,.09*this.s,0])),this.J.headFwd=K(this.skinDir(e.head,[0,0,1])),this.J.headUp=K(this.skinDir(e.head,[0,1,0]));const i=this.asset.header.face;this.J.lip=this.skinPoint(e.head,[0,i.mouth_y-.007,(i.nose_tip?.[1]??this.asset.header.eye.z+.04)-.026])}liftFoot(t,e,s){t.planted=!1,t.from=[...t.p],t.to=[...t.p],t.t=0,t.dur=Math.max(e,.12),t.yaw0=t.yaw,t.pitch0=t.pitch,t.lift=s,t.settle=!1}airPose(t,e,s){let i=x0();const n=this.flyW+this.surfW+this.subW;if(n<1e-4)return i;const o=t.time,a=t.swimPhase??0,h=t.swim??0,c=zt(t.vel),f=ct(t.vel,e);this.moveW=_t(this.moveW,ut(.15,.9,h===1?t.speed:c),4,s),this.sprintW=_t(this.sprintW,t.running&&this.moveW>.3?1:0,3,s),this.flyW>1e-4&&o0(i,bc(o,f,c,t.vel[1],t.boost??0,t.flyRoll??0,t.flyPitch??0,t.glider??0,t.skydive??0,t.diveDown??0),this.flyW/n);const l=this.moveW,p=this.sprintW;if(this.surfW>1e-4){const u=this.surfW/n;o0(i,X1(o),u*(1-l)),o0(i,tc(a),u*l*(1-p)),o0(i,ic(a),u*l*p)}if(this.subW>1e-4){const u=this.subW/n,w=h===3?1:0;o0(i,oc(o),u*(1-l)*(1-w)),o0(i,hc(a),u*l*(1-p)*(1-w)),o0(i,ho(a,1),u*l*p*(1-w)),o0(i,ho(a,0),u*w)}const d=t.flip??0,m=d>0?ut(0,.12,d)*(1-ut(.72,1,d)):0;if(m>0){const u=x0();o0(u,i,1-m),o0(u,wc(),m),i=u}for(const u of[0,1]){const w=zt(i.palm[u]);i.palm[u]=w>.001?N(i.palm[u],1/w):[0,-1,0]}return i}capArm(t){const e=zt(t),s=Math.min(Math.PI,2.993*(1+(this.flex-1)*.8)),i=-e*Math.cos(s);return e<1e-4||t[1]<=i?t:[t[0],i,Math.max(t[2],Math.sqrt(Math.max(0,e*e-t[0]*t[0]-i*i)))]}overArm(t,e){const s=this.sk,i=this.s,n=t>0?"L":"R",o=this.fit.arm,a=Math.PI/180,h=X(s["shoulder"+n],s["clav"+n]),c=X(pt(h,[0,0,1],t*.45),h),f=-t*this.fit.shW-c[0];let l=e,p=Math.sqrt(Math.max(.01,o*o-f*f-l*l));const d=Math.min(Math.PI,2.993*(1+(this.flex-1)*.8)),m=-o*Math.cos(d);p>m&&(p=m,l=Math.max(l,Math.sqrt(Math.max(0,o*o-f*f-p*p))));const u=g=>t>0?g:[-g[0],g[1],g[2]],w=K([c[0]+f,c[1]+p,l]),v=u(w),F=Math.acos(U(-w[1],-1,1)),z=Lt([0,-1,0],v),T=zt(z),k=T>1e-4?pt([0,0,1],N(z,1/T),F):[0,0,-1];let L=K(Et(u([t*.7,0,-.7]),v)),_=u([0,0,1]);const b=-Math.atan2(ct(Lt(k,N(L,-1)),v),ct(k,N(L,-1))),W=2*U((F-150*a)/(20*a),0,1),P=1+(this.flex-1)*.7,y=U(b,(-80*a-W)*P*.85,(95*a+W)*P*.85);y!==b&&(L=pt(L,v,b-y),_=pt(_,v,b-y)),L=u(L),_=u(_);const M=N(_,t*.012*i);return{t:[c[0]+f+M[0],c[1]+p+M[1],l+M[2]],aim:L,palm:_}}resetFeet(t,e,s){this.feet=[0,1].map(i=>{const n=i===0?1:-1,o=n*this.idleSide<0,a=b0(t,[n*(o?.11:.084)*this.s,0,(o?.055:-.025)*this.s]);return a[1]=s(a[0],a[2]),{p:a,planted:!0,from:[...a],to:[...a],t:1,dur:.3,yaw:e+n*(o?.22:.1),yaw0:e,lift:0,air:!1,pitch:0,pitch0:0,slope:0,settle:!1}}),this.moving=!1,this.gaitW=0}armIK(t,e,s,i,n,o,a,h,c,f,l,p,d,m,u){a=[...a];const w=this.sk,v=this.s,F=b0(s,X(n,w.chestBase)),z=[0,o[1],o[2]],T={o:b0(s,X(z,w.chestBase)),x:i.x,y:i.y,z:i.z},k=d?.exact?ut(.85,1,m):0;if(k<1){const Vt=a,Xt=as(T,a),Zt=t*Xt[0];let Qt=-.22*v-.24*v*ut(.05*v,.18*v,Zt);Zt<0&&(Qt=Math.max(Qt,.1*v-Zt*.6));const W0=.08*v,Z0=Xt[2]-Qt;Xt[2]=Qt+(Z0+Math.sqrt(Z0*Z0+W0*W0))*.5,a=ft(b0(T,Xt),Vt,k)}const L=as(T,a),_=U((L[1]+.05*v)/(.45*v),0,1),b=U((L[2]-.15*v)/(.35*v),0,1);let W=l0(s,X(o,n));const P=(1-m)*(this.anchor?0:1);W=pt(W,i.z,t*(_*.45+this.seatShrug*.3+this.breathShrug+this.clavDrop*.42*P)),W=pt(W,i.y,-t*(b*.24+U(L[2]/Math.max(.36*v,.1),-.65,.65)*.18*P));const y=E(F,W),M=this.bi["clav"+e],g=this.bi["uarm"+e],S=this.bi["farm"+e],q=this.bi["hand"+e];this.setBone(M,F,y,i.y);const D=this.len[g],B=this.len[S];let C=K(ft(l0(i,[t*.7,-.5,-.55]),l0(i,[t*.3,-1,-.12]),this.flowW));const $=this.elbAimW[t>0?0:1];$>.001&&(C=K(ft(C,this.elbAim[t>0?0:1],$))),d&&(C=K(ft(C,d.elbow??l0(i,[t*.55,-.8,-.1]),m)));const j=.015*(D+B),H=t>0?0:1;let V=null;if(d&&m>.001){const Vt=K(d.fwd),Xt=Et(d.down,Vt);if(zt(Xt)>.2){const Zt=K(Xt);V={h:Vt,p:Zt,t:K(N(Lt(Zt,Vt),t)),turn:d.turn,bear:d.bear,hum:d.bear||d.shoulder,k:this.flex,ew:d.elbowW}}}if(V&&d?.elbow&&(d.elbowW??0)>=yc)this.swPrev[H]=null,this.swVel[H]=0,V.turn&&(V=tn(V,this.psi[H]));else if(V){const Vt=this.armFit(t,H,y,a,D,B,j,C,V,T,o,u);C=K(ft(C,Vt,m)),V.turn&&(V=tn(V,this.psi[H]))}else this.swPrev[H]=null,this.swVel[H]=0,this.psi[H]=0;const A=Bn(y,a,D,B,C,j),G=K(X(a,A)),I=this.fdPrev[H];this.fdPrev[H]=G;const tt=E(A,N(G,B)),ot=K(X(A,y)),Q=N(i.x,-t);let Y=h<0?ft(Q,[0,-1,0],-h):ft(Q,[0,1,0],h);l&&(Y=ft(Y,l,p));let Z=Et(Y,G);zt(Z)<.001&&(Z=Et(i.z,G)),Z=K(Z),this.first?this.fdOmega[H]=0:this.fdOmega[H]=U(ct(X(G,I),Z)/Math.max(u,1e-4),-14,14);const ht=(1-m)*(1-k)*(this.anchor?0:1),At=this.wristFlex[H]*ht,yt=this.wristRoll[H]*ht;Math.abs(yt)>1e-4&&(Z=K(pt(Z,G,yt)));let gt=K(E(G,N(Z,c*.5-.08+At)));d&&(gt=K(ft(gt,K(Et(d.fwd,Z)),m))),k>0&&(gt=K(ft(gt,d.fwd,k)),Z=K(Et(ft(Z,d.down,k),gt)));let Dt=K(N(Lt(Z,gt),t));const[Ft,vt]=Dn(ot,G,C);if(V&&k<1){const Vt=zc(G,V);let Xt=Co(vt,Vt.t,G);this.armStat[H].want=Xt;const Zt=Ro*No(V);if(Math.abs(Xt)>Zt){const W0=Math.sign(Xt)*Zt-Xt;Vt.h=pt(Vt.h,G,W0),Vt.t=pt(Vt.t,G,W0)}const Qt=m*(1-k);gt=K(ft(gt,Vt.h,Qt)),Dt=K(Et(ft(Dt,Vt.t,Qt),gt))}const Wt=K(Et(Dt,G));let xt=Math.atan2(ct(Lt(vt,Wt),G),ct(vt,Wt));const h0=this.twPrev[H];if(!this.first&&!V){for(;xt-h0>Math.PI;)xt-=Math.PI*2;for(;xt-h0<-Math.PI;)xt+=Math.PI*2}Math.abs(xt)>Math.PI*1.25&&(xt-=Math.sign(xt)*Math.PI*2),this.twPrev[H]=xt;const E0=Math.abs(xt)<=Ts||k>0?xt:Math.sign(xt)*(Ts+(uo-Ts)*Math.tanh((Math.abs(xt)-Ts)/(uo-Ts)));E0!==xt&&(Dt=K(pt(Dt,gt,E0-xt))),this.setBone(g,y,A,Ft),this.setBone(S,A,tt,pt(vt,G,.5*E0)),this.setBone(q,tt,E(tt,N(gt,this.len[q])),Dt);{const Vt=K(Et(Dt,gt)),[Xt,Zt]=ni(G,{h:gt,p:N(Lt(gt,Vt),t),t:Vt}),Qt=this.armStat[H];Qt.roll=xt,Qt.flex=Xt,Qt.dev=Zt,Qt.elbow=Math.acos(U(ct(ot,G),-1,1))}t>0?this.J.handL=E(tt,N(gt,this.len[q]*.5)):this.J.handR=E(tt,N(gt,this.len[q]*.5)),this.rigFingers(t,c,f,d,m,u)}knuckleLen(t){const e=this.bi["hand"+t],s=this.bi["middle1"+t];if(e===void 0)return .09;if(s===void 0)return this.len[e]*.5;const i=this.B[e],n=K(X(i.tail,i.head));return Math.max(.02,ct(X(this.B[s].head,i.head),n))}armFit(t,e,s,i,n,o,a,h,c,f,l,p=1/60){const d=K(X(i,s));let m=Et(h,d);zt(m)<1e-4&&(m=Et(f.y,d)),m=K(m);const u=Lt(d,m),w=this.swPrev[e],v=w?Et(w,d):null,F=v?zt(v):0,z=Math.abs(l[0])||.17,T=Math.max(0,c.turn??0),k=T>0&&this.psi[e]?tn(c,this.psi[e]):c,L=g=>{const S=E(N(m,Math.cos(g)),N(u,Math.sin(g))),q=Bn(s,i,n,o,S,a),D=K(X(i,q)),B=K(X(q,s)),[,C]=Dn(B,D,S);let $=wo(D,C,k)+.4*this.psi[e]*this.psi[e];c.hum&&($+=Pc(f,B,Dn(B,D,S)[0],t));const j=as(f,q),[H,V,A]=this.torso,G=I=>{const tt=I[0]/(H*z),ot=I[2]/((I[2]>0?V:A)*z),Q=Math.hypot(tt,ot);return Q<1?8*(1-Q)*(1-Q):0};$+=G(j);{const I=as(f,ft(s,q,.5));I[1]<0&&($+=G(I))}{const I=Math.max(0,j[1]+.05*z)/z;$+=2*I*I}return $+=(c.ew??.35)*(1-Math.cos(g)),v&&F>.001&&($+=1.5*(1-ct(S,N(v,1/F)))),{c:$,pole:S,fd:D,faUp:C}},_=36;let b=0,W=1/0;for(let g=0;g<_;g++){const S=L(g/_*A0);S.c<W&&(W=S.c,b=g)}const P=(g,S)=>{let D=g+.381966*(S-g),B=S-.381966*(S-g),C=L(D).c,$=L(B).c;for(let j=0;j<12;j++)C<$?(S=B,B=D,$=C,D=g+.381966*(S-g),C=L(D).c):(g=D,D=B,C=$,B=S-.381966*(S-g),$=L(B).c);return L((g+S)/2)},y=P((b-1)/_*A0,(b+1)/_*A0);let M=y;if(v&&F>.001&&p>0&&p<.25){const g=N(v,1/F),S=Math.atan2(ct(g,u),ct(g,m)),q=xc*p+.01;let D=P(S-q,S+q);for(let B=2;B<=3&&D.c>y.c+gc*(1+.05*y.c);B++){const C=Math.min(Math.PI,q*B);D=P(S-C,S+C)}M=D}else this.swVel[e]=0;if(T>0){let g=1/0,S=0;for(let q=0;q<=8;q++){const D=-T+2*T*q/8,B=wo(M.fd,M.faUp,tn(c,D))+.4*D*D;B<g&&(g=B,S=D)}this.psi[e]+=(S-this.psi[e])*.35}return this.swPrev[e]=M.pole,M.pole}rigFingers(t,e,s,i,n,o){const a=t>0?"L":"R",h=!!i&&i.grip!==void 0&&n>.001;h&&Number.isFinite(i.grip)&&(s=R(s,i.grip,n));const c=t>0?0:1,f=this.bi["hand"+a],l=this.B,p=l[f],d=K(X(p.tail,p.head)),m=K(Et([0,0,1],d)),u=N(Lt(d,m),t),w=U(e,-.3,1.2),v=this.bi["fingers"+a],F=this.bi["tips"+a],z=this.bi["thumb"+a],T=(V,A)=>{const G=ct(V,d),I=ct(V,u),tt=X(V,E(N(d,G),N(u,I))),ot=Math.cos(A),Q=Math.sin(A);return E(tt,E(N(d,G*ot-I*Q),N(u,G*Q+I*ot)))};if(v!==void 0&&F!==void 0){const V=.12+w*.75+s*1.05,A=.18+w*.7+s*.9,G=l[v],I=l[F],tt=G.head,ot=E(tt,T(X(G.tail,tt),V)),Q=E(ot,T(X(I.tail,I.head),V+A)),Y=this.skinDir(f,m);this.setBone(v,this.skinPoint(f,tt),this.skinPoint(f,ot),Y),this.setBone(F,this.skinPoint(f,ot),this.skinPoint(f,Q),Y)}if(z!==void 0){const V=l[z],A=X(V.tail,V.head),G=s*.7+Math.max(0,w)*.25,I=E(N(A,Math.cos(G)),N(u,zt(A)*Math.sin(G)*.8));this.setBone(z,this.skinPoint(f,V.head),this.skinPoint(f,E(V.head,I)),this.skinDir(f,Et(m,K(I))))}if(this.bi["index1"+a]===void 0)return;if(i&&n>.001&&this.handM[c]&&i.tips.some(V=>V)){this.chordFingers(c,t,Re(w),Re(s),h,i,Re(n),o);return}if((this.asset.header.hand||i?.pose&&n>.001)&&this.handM[c]){this.restFingers(c,Re(w),Re(s),h,i,Re(n),o);return}const k=[.06,.02,-.03,-.08],L=[0,.04,.1,.16],_=[-.14,-.02,.1,.2],b=Math.max(0,w)*(1-s),W=["index","middle","ring","pinky"],P=K(Lt(d,m));for(let V=0;V<4;V++){const A=[1,2,3].map(At=>this.bi[W[V]+At+a]);if(A.some(At=>At===void 0))continue;const G=[l[A[0]].head,l[A[0]].tail,l[A[1]].tail,l[A[2]].tail];let I=k[V]*(1-s)*(w<0?2.5:1),tt=[w*.45+s*(1.25+L[V])+_[V]*b*1.1,-.05+w*.33+s*(1.22+L[V])+_[V]*b,-.12+w*.1+s*.87+_[V]*b*.4];const ot=i?.tips[V+1]??null,Q=this.tipsW[c];if(Q[V+1]=_t(Q[V+1],ot?1:0,ot?30:14,o),ot&&n>.001){const At=this.fingerIK(f,G,ot,P,u,d),yt=n*Q[V+1];I=R(I,At.ab,yt),tt=tt.map((gt,Dt)=>R(gt,At.ang[Dt],yt))}else i&&n>.001&&!h&&!i.loose&&(tt=tt.map((At,yt)=>R(At,[.32,.55,.32][yt],n)));const Y=K(Lt(pt(d,P,I),pt(u,P,I)));let Z=G[0],ht=0;for(let At=0;At<3;At++){ht+=tt[At];const yt=pt(pt(X(G[At+1],G[At]),P,I),Y,ht),gt=E(Z,yt),Dt=pt(pt(u,P,I),Y,ht);this.setBone(A[At],this.skinPoint(f,Z),this.skinPoint(f,gt),this.skinDir(f,Dt)),Z=gt}}for(const V of["ring0","pinky0"]){const A=this.bi[V+a];if(A!==void 0){const G=l[A];this.setBone(A,this.skinPoint(f,G.head),this.skinPoint(f,G.tail),this.skinDir(f,G.up))}}const y=[1,2,3].map(V=>this.bi["thumb"+V+a]);if(y.some(V=>V===void 0))return;const M=[l[y[0]].head,l[y[0]].tail,l[y[1]].tail,l[y[2]].tail],g=K(X(M[1],M[0])),S=K(Lt(g,u)),q=K(Lt(g,d));let D=.52*U((w+.1)/.5,0,1)*(1-s),B=[.2+s*.63+Math.max(0,w)*.25,.08+s*.49+w*.2,.06+s*.44+w*.16];const C=i?.tips[0]??null,$=this.tipsW[c];if($[0]=_t($[0],C?1:0,C?30:14,o),i&&n>.001&&(!h||C)&&!(i.loose&&!C)){let V=h?D:.3,A=h?B:[.25,.12,.1];if(C){const G=this.thumbIK(f,M,C,q,S);V=R(V,G.tin,$[0]),A=A.map((I,tt)=>R(I,G.ang[tt],$[0]))}D=R(D,V,n),B=B.map((G,I)=>R(G,A[I],n))}let j=M[0],H=0;for(let V=0;V<3;V++){H+=B[V];const A=pt(pt(X(M[V+1],M[V]),q,D),S,H),G=E(j,A);this.setBone(y[V],this.skinPoint(f,j),this.skinPoint(f,G),this.skinDir(f,pt(pt(u,q,D),S,H))),j=G}}askHand(t,e,s,i,n,o,a,h){const c=this.handQ[t],f=this.tipsW[t],l=[0,.04,.1,.16],p=[-.14,-.02,.1,.2],d=Math.max(0,e)*(1-s),m=!i&&!n.loose&&!!n.neck,u=!i&&!n.loose&&!m,w=_0.keysHand,v=!!this.asset.header.hand,F=u?w.fan:[.06,.02,-.03,-.08];for(let _=0;_<5;_++){const b=n.tips[_]??null;f[_]=Ha(f[_],b?1:0,b?30:14,a);let W=b?o*f[_]*rs(n,_):0,P=b?1:0;if(b){h(b,c.tgt,_*3);const A=this.handM[t];if(A&&!n.palmFree){const G=c.tgt[_*3]-A.base[_*3],I=c.tgt[_*3+1]-A.base[_*3+1],tt=c.tgt[_*3+2]-A.base[_*3+2],ot=Math.sqrt(G*G+I*I+tt*tt),Q=A.lens[_];P=1-ut(1.05*Q,1.5*Q,ot),W*=P}}c.w[_]=W;const y=i0(_),M=.3+.9*(1-Math.min(1,W));if(c.resting[_]=b?0:1,_===0){const A=n.floor,G=b&&A?(b[0]-A.at[0])*A.n[0]+(b[1]-A.at[1])*A.n[1]+(b[2]-A.at[2])*A.n[2]:0,I=rs(n,0),tt=u&&I<.5,ot=u&&v&&!!n.prior,Q=_0.neckHand,Y=Nc(ot,G,n.keyTop?.[0]),Z=ot?w.thumbTip.map((vt,Wt)=>R(vt,w.thumbHigh[Wt],Y)):Y?w.thumbHigh:w.thumbTip,ht=v?w.thumbIdleBuilt:w.thumbIdle,At=ut(0,1,U((I-.04)/.96,0,1)),yt=u?ot?ht.map((vt,Wt)=>R(vt,Z[Wt],At)):tt?ht:Z:m?Q.thumb:[.25,.1,.35,.2],gt=v?[.25*U(e,0,1),-.3,.15+.2*e,.1+.16*e]:[.25*U(e,0,1),0,.1+.2*e,.06+.16*e],Dt=u?v&&n.prior?w.thumbIdleBuilt.map((vt,Wt)=>R(gt[Wt],vt,o)):v?w.thumbIdleBuilt:w.thumbIdle:i?v?[.3-.28*s,-.1-.25*s,.2+.35*s,.1+.9*s]:[.3+.4*s,.2*s,.2+.5*s,.1+.45*s]:gt,Ft=u&&v&&n.prior?P*o:P;for(let vt=0;vt<4;vt++)c.rest[y+vt]=R(Dt[vt],yt[vt],Ft),c.wr[y+vt]=R(M,u?w.wThumb:m?Q.wThumb:.6,Ft);continue}const g=_-1;let S=F[g]*(1-s)*(e<0?2.5:1),q=[e*.45+s*(1.25+l[g])+p[g]*d*1.1,-.05+e*.33+s*(1.22+l[g])+p[g]*d,-.12+e*.1+s*.87+p[g]*d*.4],D=u?Bc(w,v,!!n.prior,g):[.4,.6,.42];const B=u&&v&&!!n.prior,C=this.lever[t][_]=B?b?U((1-rs(n,_))/(1-w.lever.at),0,1):1:0;C>0&&(D=D.map((A,G)=>R(A,this.leverRest(t,n,G),C)));const $=v?q.map((A,G)=>A+[.35,.5,.2][G]*(1+.15*g)*(1-s)):q;u?q=(B?$:q).map((A,G)=>R(A,B?D[G]:(v?w.idleBuilt:w.idle)[g][G],o)):q=$,m&&b&&(D=rs(n,_)<.5?_0.neckHand.hover[g]:D);const j=B?P*o:P;j>0&&(S=R(S,F[g],j),q=q.map((A,G)=>R(A,D[G],j)));const H=P>0?n.square?.[_]??0:0;if(H>0){const A=n.stopRest?.[_];q=q.map((G,I)=>{const tt=A?.[I];return R(G,tt!==void 0&&Number.isFinite(tt)?tt:_0.SQUARE[I],H)})}c.rest[y]=S,c.wr[y]=R(M*1.5,1.2,P);for(let A=0;A<3;A++)c.rest[y+1+A]=q[A],c.wr[y+1+A]=P>0&&u?Math.max(M,Dc(w,v,!!n.prior)):H>0?R(M,n.stopW??1.5,H):M;if(C>0)for(let A=0;A<3;A++)c.wr[y+1+A]=b?R(c.wr[y+1+A],w.lever.wWeak[A],C*w.lever.weak):w.lever.w[A];const V=n.lay?.[_]??0;if(c.lay[_]=V,V>0)for(const A of[2,3])c.rest[y+A]=R(c.rest[y+A],0,V),c.wr[y+A]=R(c.wr[y+A],6,V)}c.rest[S0]=.15,c.wr[S0]=1;const z=u&&v&&n.prior?U(n.prior,0,1)*o:0;if(c.wp=z*w.wPrior,c.priorMu=Ws.mu,c.priorP=Ws.P,z>0&&this.lever[t].some(_=>_>0)){const _=this.priorBuf[t];_.set(Ws.P);for(let b=1;b<=4;b++)N1(_,b,this.lever[t][b]*w.lever.letGo);c.priorP=_}if(z>0)for(let _=0;_<5;_++){const b=c.resting[_]||_===0&&rs(n,0)<.5,W=i0(_),P=R(1,b?w.restIdle*(_===0?w.restThumb:1):w.restPlay,z),y=_>0&&!n.tips[_]?this.lever[t][_]:0;for(let M=0;M<4;M++)c.wr[W+M]*=M>0?R(P,1,y):P;_===4&&(c.wr[S0]*=R(1,w.restIdle,z))}const T=n.ref?.x?n.ref:null;if(T&&v){const _=(T.w??6)*o;for(let b=6;b<Bt;b++){const W=T.x[b];Number.isFinite(W)&&(c.rest[b]=R(c.rest[b],W,o),c.wr[b]=Math.max(c.wr[b]*(1-o),_))}}c.clear=0;const k=n.floor;if(k&&k.clear>0){const _=this.fl,b=this.fl2;h(k.at,_,0),h(E(k.at,k.n),b,0);const W=b[0]-_[0],P=b[1]-_[1],y=b[2]-_[2],M=Math.hypot(W,P,y)||1;c.floor[0]=W/M,c.floor[1]=P/M,c.floor[2]=y/M,c.floor[3]=(W*_[0]+P*_[1]+y*_[2])/M;const g=this.handM[t],S=g?6:-1,q=g?c.floor[0]*g.base[S]+c.floor[1]*g.base[S+1]+c.floor[2]*g.base[S+2]-c.floor[3]:1;if(n.prior&&!n.neck){const D=U(q/.03,0,1);this.clearV[t]=this.first||D<this.clearV[t]?D:_t(this.clearV[t],D,6,a);const B=this.clearV[t];c.clear=k.clear*B*B*(3-2*B)}else c.clear=k.clear}const L=n.neck;if(L){const _=c.neck??=new Float64Array(19),b=this.fl,W=this.fl2;h(L.at,b,0),_.set(b,0),h(E(L.at,L.axis),W,0);let P=Math.hypot(W[0]-b[0],W[1]-b[1],W[2]-b[2])||1;for(let B=0;B<3;B++)_[3+B]=(W[B]-b[B])/P;h(E(L.at,L.up),W,0);let y=W[0]-b[0],M=W[1]-b[1],g=W[2]-b[2];const S=y*_[3]+M*_[4]+g*_[5];y-=S*_[3],M-=S*_[4],g-=S*_[5],P=Math.hypot(y,M,g)||1,_[6]=y/P,_[7]=M/P,_[8]=g/P,_[9]=_[7]*_[5]-_[8]*_[4],_[10]=_[8]*_[3]-_[6]*_[5],_[11]=_[6]*_[4]-_[7]*_[3];const q=this.handM[t],D=q?q.width/.048:1;_[12]=L.half,_[13]=L.depth,_[14]=L.air??_0.neckHand.air,_[15]=_0.neckHand.joint*D,_[16]=(L.w??1)*o,_[17]=L.rest??0,_[18]=U(Number.isFinite(L.restAt)?L.restAt:0,0,1)}else c.neck&&(c.neck[16]=0)}fl=new Float64Array(3);fl2=new Float64Array(3);lever=[[0,0,0,0,0],[0,0,0,0,0]];priorBuf=[new Float64Array(Ws.P.length),new Float64Array(Ws.P.length)];unhook(t){const e=_0.keysHand.lever,s=this.handQ[t],i=this.handS[t].x;for(let n=1;n<=4;n++){if(this.lever[t][n]<.5)continue;const o=i0(n);if(i[o+2]-s.rest[o+2]>e.hook)for(let a=1;a<=3;a++)i[o+a]=s.rest[o+a]}}leverRest(t,e,s){const i=_0.keysHand,n=i.lever,o=this.handS[t].x;let a=0,h=0,c=0;for(let m=1;m<=4;m++)if(e.tips[m]&&this.handS[t].ready){const u=ut(.3,.8,rs(e,m)),w=i0(m);h+=u*o[w+1],c+=u*o[w+2],a+=u}const f=s===0?n.rest[0]:s===1?n.rest[1]:n.rest[1]*n.dip;if(a<1e-6)return f;const l=h/a,p=c/a,d=U(p-n.pip,n.band[0],n.band[1]);return R(f,s===0?U(l-n.mcp,n.mcpBand[0],n.mcpBand[1]):s===1?d:d*n.dip,Math.min(1,a))}chordPalm(t,e,s,i,n,o){n=Re(n);const a=this.handM[t],h=this.handS[t],c=this.handQ[t],f=K(i.fwd),l=K(Et(i.down,f)),p=K(N(Lt(l,f),e)),d=this.len[this.bi["hand"+s]],m=this.knuckleLen(s),u=i.knuckles?X(i.knuckles,N(i.fwd,m)):X(i.palm,N(i.fwd,d*.55));this.askHand(t,U(i.curl??.55,-.3,1.2),0,i.grip!==void 0,i,n,0,(b,W,P)=>{const y=b[0]-u[0],M=b[1]-u[1],g=b[2]-u[2];W[P]=y*f[0]+M*f[1]+g*f[2],W[P+1]=y*p[0]+M*p[1]+g*p[2],W[P+2]=y*l[0]+M*l[1]+g*l[2]}),c.free=U(i.palmFree??0,0,1)*n,h.x.set(this.palmX[t],0),this.unhook(t),lo(a,h,c,_0.handIters[0]),this.palmX[t].set(h.x.subarray(0,6)),this.palmMiss[t].set(h.miss);const w=h.x,v=Math.hypot(w[3],w[4],w[5]),F=(b,W,P)=>[f[0]*b+p[0]*W+l[0]*P,f[1]*b+p[1]*W+l[1]*P,f[2]*b+p[2]*W+l[2]*P],z=b=>v<1e-9?b:Ka(b,[w[3]/v,w[4]/v,w[5]/v],v),T=F(...z([1,0,0])),k=F(...z([0,0,1])),L=E(u,F(w[0],w[1],w[2])),_=this.palmAt[t];return _.set(L,0),_.set(T,3),_.set(k,6),_[9]=1,{...i,palm:E(L,N(T,d*.55)),knuckles:i.knuckles?E(L,N(T,m)):void 0,fwd:T,down:k,exact:!0,turn:0}}chordFingers(t,e,s,i,n,o,a,h){const c=this.handM[t],f=this.handS[t],l=this.handQ[t],p=this.bones,d=c.hb*16,m=c.wrist,u=c.X,w=c.Y,v=c.Z;this.askHand(t,s,i,n,o,a,h,(S,q,D)=>{const B=S[0]-p[d+12],C=S[1]-p[d+13],$=S[2]-p[d+14],j=p[d]*B+p[d+1]*C+p[d+2]*$-m[0],H=p[d+4]*B+p[d+5]*C+p[d+6]*$-m[1],V=p[d+8]*B+p[d+9]*C+p[d+10]*$-m[2];q[D]=j*u[0]+H*u[1]+V*u[2],q[D+1]=j*w[0]+H*w[1]+V*w[2],q[D+2]=j*v[0]+H*v[1]+V*v[2]}),l.free=0;for(let S=0;S<6;S++)f.x[S]=0;const F=this.palmAt[t],z=this.skinPoint(c.hb,c.wrist),T=this.skinDir(c.hb,u),k=this.skinDir(c.hb,v),L=F[9]===1&&Math.hypot(z[0]-F[0],z[1]-F[1],z[2]-F[2])<1e-4&&T[0]*F[3]+T[1]*F[4]+T[2]*F[5]>.9999995&&k[0]*F[6]+k[1]*F[7]+k[2]*F[8]>.9999995;F[9]=0,L||(this.unhook(t),lo(c,f,l,_0.handIters[1]));const _=new Float64Array(12),b=new Float64Array(9),W=new Float64Array(3),P=new Float64Array(3),y=[0,0,0],M=[0,0,0],g=[0,0,0];for(let S=0;S<5;S++){c.fk(f.x,S,_,b,W,P);for(let q=0;q<3;q++)c.bindOf(_,q*3,y),c.bindOf(_,q*3+3,M),c.bindOf(b,q*3,g,!0),this.setBone(c.bones[S][q],this.skinPoint(c.hb,y),this.skinPoint(c.hb,M),this.skinDir(c.hb,g));if(c.mc[S]>=0){const q=this.mcq;c.mcPose(f.x,S,q),c.bindOf(q,0,y),c.bindOf(q,3,M),c.bindOf(q,6,g,!0),this.setBone(c.mc[S],this.skinPoint(c.hb,y),this.skinPoint(c.hb,M),this.skinDir(c.hb,g))}}}mcq=new Float64Array(9);static NO_TIPS={palm:[0,0,0],fwd:[0,0,1],down:[0,-1,0],tips:[null,null,null,null,null],loose:!0};restFingers(t,e,s,i,n,o,a){const h=this.handM[t],c=this.handS[t],f=this.handQ[t],l=c.x;this.askHand(t,e,s,i,n??_0.NO_TIPS,n?o:0,a,()=>{});for(let k=0;k<6;k++)l[k]=0;for(let k=6;k<l.length;k++)l[k]=Math.min(h.hi[k],Math.max(h.lo[k],Number.isFinite(f.rest[k])?f.rest[k]:(h.lo[k]+h.hi[k])/2));const p=Math.min(h.hi[S0],.15+.5*U(s,0,1)+.15*U(e,0,1)),d=n?.ref?.x?.[S0];if(l[S0]=d!==void 0&&Number.isFinite(d)?Math.min(h.hi[S0],Math.max(h.lo[S0],R(p,d,o))):p,n?.pose&&o>.001){const k=n.pose;for(let L=6;L<l.length;L++){const _=k[L];_!==void 0&&Number.isFinite(_)&&(l[L]=Math.min(h.hi[L],Math.max(h.lo[L],l[L]+(_-l[L])*o)))}}else i&&n?.around&&o>.001&&this.closeAround(t,e,n,o,a);c.ready=!0;const m=this.fkP,u=this.fkU,w=this.fkK,v=this.fkZ,F=[0,0,0],z=[0,0,0],T=[0,0,0];for(let k=0;k<5;k++){h.fk(l,k,m,u,w,v);for(let L=0;L<3;L++)h.bindOf(m,L*3,F),h.bindOf(m,L*3+3,z),h.bindOf(u,L*3,T,!0),this.setBone(h.bones[k][L],this.skinPoint(h.hb,F),this.skinPoint(h.hb,z),this.skinDir(h.hb,T));if(h.mc[k]>=0){const L=this.mcq;h.mcPose(l,k,L),h.bindOf(L,0,F),h.bindOf(L,3,z),h.bindOf(L,6,T,!0),this.setBone(h.mc[k],this.skinPoint(h.hb,F),this.skinPoint(h.hb,z),this.skinDir(h.hb,T))}}}arnd=new Float64Array(9);xOpen=new Float64Array(Bt);xOpen2=new Float64Array(Bt);fkP2=new Float64Array(12);closeAround(t,e,s,i,n){const o=this.handM[t],a=this.handS[t],h=this.handQ[t],c=a.x,f=s.around,l=this.bones,p=o.hb*16,d=o.wrist,m=o.X,u=o.Y,w=o.Z,v=this.arnd,F=(g,S,q)=>{const D=g[0]-(S?0:l[p+12]),B=g[1]-(S?0:l[p+13]),C=g[2]-(S?0:l[p+14]),$=l[p]*D+l[p+1]*B+l[p+2]*C-(S?0:d[0]),j=l[p+4]*D+l[p+5]*B+l[p+6]*C-(S?0:d[1]),H=l[p+8]*D+l[p+9]*B+l[p+10]*C-(S?0:d[2]);v[q]=$*m[0]+j*m[1]+H*m[2],v[q+1]=$*u[0]+j*u[1]+H*u[2],v[q+2]=$*w[0]+j*w[1]+H*w[2]};F(f.at,!1,0),F(f.axis,!0,3);const z=Math.hypot(v[3],v[4],v[5]);z>1e-9?(v[3]/=z,v[4]/=z,v[5]/=z):(v[3]=0,v[4]=0,v[5]=0);const T=o.width/.048;v[6]=f.r,v[7]=f.len!==void 0?f.len/2:-1,v[8]=(f.pad??.0085)*T;const k=this.xOpen;k.set(c),this.askHand(t,-.1,0,!0,{...s,grip:0},i,0,()=>{});const L=this.xOpen2;for(let g=6;g<Bt;g++)L[g]=Math.min(o.hi[g],Math.max(o.lo[g],h.rest[g]));for(let g=1;g<=4;g++)for(let S=1;S<=3;S++)L[i0(g)+S]=Math.max(o.lo[i0(g)+S],0);L[23]=Math.max(o.lo[23],-.3),L[24]=Math.min(o.hi[24],.3),L[25]=0,L[26]=0,this.askHand(t,e,Number.isFinite(s.grip)?s.grip:0,!0,s,i,0,()=>{});const _=this.fkP2,b=null,W=this.fkK,P=this.fkZ,y=g=>v[8]*(g===0?1.15:g===4?.85:1),M=(g,S)=>{o.fk(c,g,_,b,W,P);const q=_[S*3]-v[0],D=_[S*3+1]-v[1],B=_[S*3+2]-v[2],C=q*v[3]+D*v[4]+B*v[5];return v[7]>=0&&Math.abs(C)>v[7]+y(g)?1:Math.sqrt(Math.max(0,q*q+D*D+B*B-C*C))-(v[6]+y(g))};for(let g=0;g<5;g++){const S=g===0?[[23,24],[25],[26]]:[[i0(g)+1],[i0(g)+2],[i0(g)+3]];g>0&&(c[i0(g)]=k[i0(g)]);for(const D of S)for(const B of D)c[B]=L[B];const q=this.from;for(let D=0;D<3;D++){const B=S[D],C=g===0&&D===0?3:D+1,$=D===0&&g===0?0:Math.hypot(...[0,1,2].map(Q=>o.seg[g*9+D*3+Q])),j=v[6]+y(g),H=$>0&&$<2*j?j-Math.sqrt(j*j-$*$/4):0;for(const Q of B)q[Q]=c[Q];const V=Q=>{for(const Z of B)c[Z]=q[Z]+(k[Z]-q[Z])*Q;let Y=M(g,C)-H;for(let Z=C+1;Z<=3;Z++)Y=Math.min(Y,M(g,Z));return Y};if(V(0)<=0){V(0);continue}let A=-1,G=1,I=1/0;for(let Q=1;Q<=16;Q++){const Y=V(Q/16);if(Y<=0){A=Q;break}Y<I&&(I=Y,G=Q/16)}if(A<0){V(I<.03*T?G:1);continue}let tt=(A-1)/16,ot=A/16;for(let Q=0;Q<10;Q++){const Y=(tt+ot)/2;V(Y)>0?tt=Y:ot=Y}V(tt)}}}pen=new Float64Array(3);from=new Float64Array(Bt);fkP=new Float64Array(12);fkU=new Float64Array(9);fkK=new Float64Array(3);fkZ=new Float64Array(3);fingerIK(t,e,s,i,n,o){const a=this.bones,h=t*16,c=X(s,[a[h+12],a[h+13],a[h+14]]),f=[a[h]*c[0]+a[h+1]*c[1]+a[h+2]*c[2],a[h+4]*c[0]+a[h+5]*c[1]+a[h+6]*c[2],a[h+8]*c[0]+a[h+9]*c[1]+a[h+10]*c[2]],l=e[0],p=X(f,l),d=K(X(e[3],e[0])),m=K(Lt(i,d)),u=U(Math.atan2(ct(p,m),Math.max(ct(p,d),.001))*.85,-.35,.35),w=K(Lt(pt(o,i,u),pt(n,i,u))),v=[X(e[1],e[0]),X(e[2],e[1]),X(e[3],e[2])].map(M=>pt(M,i,u)),F=(M,g)=>{const S=[M,M+g,M+g+g*.66];let q=[0,0,0];for(let D=0;D<3;D++)q=E(q,pt(v[D],w,S[D]));return q},z=zt(p);let T=-.1,k=1.6;for(let M=0;M<14;M++){const g=(T+k)/2;zt(F(0,g))>z?T=g:k=g}const L=(T+k)/2,_=F(0,L),b=M=>Et(M,w),W=b(_),P=b(p),y=Math.atan2(ct(Lt(W,P),w),ct(W,P));return{ab:u,ang:[U(y,-.4,1.5),L,L*.66]}}thumbIK(t,e,s,i,n){const o=this.bones,a=t*16,h=X(s,[o[a+12],o[a+13],o[a+14]]),c=[o[a]*h[0]+o[a+1]*h[1]+o[a+2]*h[2],o[a+4]*h[0]+o[a+5]*h[1]+o[a+6]*h[2],o[a+8]*h[0]+o[a+9]*h[1]+o[a+10]*h[2]],f=X(c,e[0]),l=(d,m)=>{let u=[0,0,0],w=0;for(let v=0;v<3;v++)w+=m*[1,.7,.6][v],u=E(u,pt(pt(X(e[v+1],e[v]),i,d),n,w));return u};let p={tin:.3,c:.2,e:1/0};for(let d=0;d<=8;d++)for(let m=0;m<=8;m++){const u=-.1+d*.12,w=-.1+m*.09,v=zt(X(l(u,w),f));v<p.e&&(p={tin:u,c:w,e:v})}return{tin:p.tin,ang:[p.c,p.c*.7,p.c*.6]}}rigFace(t,e,s,i){const n=this.asset.header.eye,o=this.bi.head,a=this.bi.eyeL,h=this.bi.eyeR,c=i==="push"||i==="throw"?1-ut(.2,.6,this.armT):0,f=this.landK*.65,l=i==="freeze"?1:0,p={smile:U(.28-.3*s+.15*c-.18*f,0,1),jaw:U(.25*c+.06*s+.06*f-.12*(1-c),-.12,.6),pucker:0,frown:.1*l,brows:.2*c,tender:0,browDown:.5*s+.3*l+.2*f,squint:.2*l+.18*f,wide:.3*c,closed:0},d=this.expr;if(d&&d.k>0)for(const A of Ac)p[A]+=((d.face[A]??0)-p[A])*d.k;const m=K(this.skinDir(o,[1,0,0])),u=K(this.skinDir(o,[0,1,0])),w=K(this.skinDir(o,[0,0,1])),v=this.skinPoint(o,[0,n.y,n.z]),F=K(ft(w,K(X(e,v)),.9));this.face.attend=this.asset.header.faceRig?.attend??0;const z=this.face.update(t,Ya(p,this.fxBase),[ct(F,m),ct(F,u),ct(F,w)]);if(Ua(z,this.fx),this.gaze=z.gaze,this.blink=z.blink,a===void 0||h===void 0)return;const T=this.gaze,k=K(Et([0,1,0],T));for(const[A,G]of[[a,1],[h,-1]]){const I=[G*n.x,n.y,n.z];this.setBone(A,this.skinPoint(o,I),this.skinPoint(o,E(I,N(T,n.r))),this.skinDir(o,k))}const L=this.fx,_=this.blink,b=Math.asin(U(T[1],-1,1)),W=Math.max(0,z.lidUp),P=this.asset.header.faceRig?.lidOpen??0,y=-b*.6+L.squint*.12-L.wide*.22+W*.35-P*.2,M=-b*.25-L.smile*.1-L.squint*.22+L.wide*.08+P*.07,g=U(y+(.6-y)*_,-.2,.85),S=U(M+(-.23-M)*_,-.45,.3),q=(A,G)=>[A[0],A[1]*Math.cos(G)-A[2]*Math.sin(G),A[1]*Math.sin(G)+A[2]*Math.cos(G)];for(const[A,G]of[["L",1],["R",-1]]){const I=[G*n.x,n.y,n.z],tt=this.skinPoint(o,I);for(const[ot,Q,Y]of[["lidU",g,.004],["lidD",S,-.004]]){const Z=this.bi[ot+A];Z!==void 0&&this.setBone(Z,tt,this.skinPoint(o,E(I,q([0,Y,n.r],Q))),this.skinDir(o,q([0,1,0],Q)))}}const D=this.bi.jaw;if(D===void 0)return;const B=this.s,C=this.B[D].head,$=this.asset.header.faceRig??null,j=($?$.jaw??Tc:Wc)*L.jaw,H=(A,G)=>{const I=A[1]-C[1],tt=A[2]-C[2],ot=Math.cos(G),Q=Math.sin(G);return[A[0],C[1]+I*ot-tt*Q,C[2]+I*Q+tt*ot]},V=(A,G)=>[A[0],A[1]*Math.cos(G)-A[2]*Math.sin(G),A[1]*Math.sin(G)+A[2]*Math.cos(G)];for(const A of Fc){const G=this.bi[A];if(G===void 0)continue;const I=this.B[G];if(A==="jaw"){this.setBone(G,this.skinPoint(o,I.head),this.skinPoint(o,H(I.tail,j)),this.skinDir(o,V(I.up,j)));continue}const tt=A.endsWith("L")?1:A.endsWith("R")?-1:0,ot=A.startsWith("lipU")?tt?"lipUS":"lipU":A.startsWith("lipD")?tt?"lipDS":"lipD":A.replace(/[LR]$/,""),Q=Sc[ot],Y=[0,0,0],Z=$?qc[ot]:void 0;if(Z){const yt=$.gain??1,gt={smile:z.smile,frown:z.frown,spread:z.spread,round:z.round,press:z.press,tuck:z.tuck,teeth:z.teeth,open:z.open,smirk:0},Dt=tt?Math.max(0,z.smirk*tt):0;gt.smile=Math.min(1.2,gt.smile+Dt);for(const Ft in Z){const vt=Z[Ft],Wt=gt[Ft]*($.shapes?.[Ft]??1);Y[0]+=(tt||1)*vt[0]*Wt*B*yt,Y[1]+=vt[1]*Wt*B*yt,Y[2]+=vt[2]*Wt*B*yt}}else if(ot==="browIn"||ot==="browOut"){const yt=ot==="browIn"?tt>0?z.browInL:z.browInR:tt>0?z.browOutL:z.browOutR,gt=$?1.6*($.gain??1):1;Y[0]=tt*-.0015*z.knit*(ot==="browIn"?1:.3)*B*gt,Y[1]=(.0035*yt-.0012*z.knit)*B*gt,Y[2]=4e-4*Math.abs(yt)*B*gt}else for(const yt in Q){const gt=Q[yt],Dt=L[yt];Y[0]+=(tt||1)*gt[0]*Dt*B,Y[1]+=gt[1]*Dt*B,Y[2]+=gt[2]*Dt*B}const ht=A.startsWith("lipD")?j:A.startsWith("mouth")?j*.5:0,At=H(E(I.head,Y),ht);this.setBone(G,this.skinPoint(o,At),this.skinPoint(o,E(At,V(X(I.tail,I.head),ht))),this.skinDir(o,V(I.up,ht)))}}chainLastCaps=null;chainStepCaps=[];rigChains(t,e,s,i){if(!this.chains.length)return;const n=this.s,o=this.flyW,a=Math.min(1,this.surfW+this.subW),h=(1-o)*(1-a),c=-(1.7*o+.9*a+.22*h),f=-(1.7*o+.9*a+.85*h);let l=[e.wind[0]+e.vel[0]*c,e.wind[1]+e.vel[1]*c,e.wind[2]+e.vel[2]*c],p=[e.wind[0]+e.vel[0]*f,e.wind[1]+e.vel[1]*f-this.pelYV*.45*h,e.wind[2]+e.vel[2]*f];const d=Math.sqrt(l[0]*l[0]+l[1]*l[1]+l[2]*l[2]);if(d>45){const Q=45/d;l[0]*=Q,l[1]*=Q,l[2]*=Q}const m=Math.sqrt(p[0]*p[0]+p[1]*p[1]+p[2]*p[2]);if(m>45){const Q=45/m;p[0]*=Q,p[1]*=Q,p[2]*=Q}const u=e.time,w=(1-o)*(1-a)*(.55+.35*Math.sin(u*.37)+.2*Math.sin(u*.83+1.3)),v=.35*Math.sin(u*.21+.4),F=Math.cos(v),z=Math.sin(v),T=1-o,k=(l[0]*F-l[2]*z)*w*1.6,L=(l[2]*F+l[0]*z)*w*1.6;l[0]=l[0]+(k-l[0])*T+Math.sin(u*.7)*.3*a,l[1]=l[1]+Math.sin(u*.5)*.2*a,l[2]=l[2]+(L-l[2])*T+Math.cos(u*.6)*.3*a;const _=s[0]*i,b=s[1]*i,W=s[2]*i,P=[_,b,W],y=Q=>this.skinPoint(Q,this.B[Q].head),M=this.skinPoint(this.bi.head,this.B[this.bi.head].head);M[1]+=.09*n;const g=y(this.bi.neck),S=y(this.bi.chest),q=y(this.bi.pelvis),D=K(this.skinDir(this.bi.chest,[0,0,1])),B=K(this.skinDir(this.bi.chest,[1,0,0])),C=this.braidSway*h;p[0]+=B[0]*C,p[1]+=B[1]*C,p[2]+=B[2]*C;const $=-.01*n,j=[{a:M,b:[M[0],M[1]+.05*n,M[2]],r:.1*n},{a:[g[0]+D[0]*$,g[1]+D[1]*$,g[2]+D[2]*$],b:[S[0]+D[0]*$,S[1]+D[1]*$,S[2]+D[2]*$],r:.1*n},{a:S,b:q,r:.12*n},{a:y(this.bi.thighL),b:y(this.bi.shinL),r:.125*n},{a:y(this.bi.thighR),b:y(this.bi.shinR),r:.125*n},{a:y(this.bi.shinL),b:y(this.bi.footL),r:.105*n},{a:y(this.bi.shinR),b:y(this.bi.footR),r:.105*n},{a:y(this.bi.footL),b:y(this.bi.toeL),r:.095*n},{a:y(this.bi.footR),b:y(this.bi.toeR),r:.095*n}],H=1/180;this.chainAcc=Math.min(this.chainAcc+t,.1);const V=Math.floor(this.chainAcc/H+1e-6);this.chainAcc-=V*H;const A=this.chainAcc/H,G=this.first||!this.lastCaps,I=j.length;let tt=this.chainLastCaps;if((!tt||tt.length!==I)&&(tt=this.chainLastCaps=Array.from({length:I},()=>({a:[0,0,0],b:[0,0,0],r:0}))),G)for(let Q=0;Q<I;Q++){const Y=j[Q],Z=tt[Q];Z.a[0]=Y.a[0],Z.a[1]=Y.a[1],Z.a[2]=Y.a[2],Z.b[0]=Y.b[0],Z.b[1]=Y.b[1],Z.b[2]=Y.b[2],Z.r=Y.r}else{const Q=this.lastCaps;for(let Y=0;Y<I;Y++){const Z=Q[Y],ht=tt[Y];ht.a[0]=Z.a[0]+_,ht.a[1]=Z.a[1]+b,ht.a[2]=Z.a[2]+W,ht.b[0]=Z.b[0]+_,ht.b[1]=Z.b[1]+b,ht.b[2]=Z.b[2]+W,ht.r=Z.r}}const ot=this.chainStepCaps;for(ot.length>0&&ot[0].length!==I&&(ot.length=0);ot.length<V;)ot.push(Array.from({length:I},()=>({a:[0,0,0],b:[0,0,0],r:0})));for(let Q=0;Q<V;Q++){const Y=(Q+1)/V,Z=ot[Q];for(let ht=0;ht<I;ht++){const At=tt[ht].a,yt=tt[ht].b,gt=j[ht].a,Dt=j[ht].b,Ft=Z[ht];Ft.a[0]=At[0]+(gt[0]-At[0])*Y,Ft.a[1]=At[1]+(gt[1]-At[1])*Y,Ft.a[2]=At[2]+(gt[2]-At[2])*Y,Ft.b[0]=yt[0]+(Dt[0]-yt[0])*Y,Ft.b[1]=yt[1]+(Dt[1]-yt[1])*Y,Ft.b[2]=yt[2]+(Dt[2]-yt[2])*Y,Ft.r=j[ht].r}}this.lastCaps=j;for(let Q=0;Q<this.chains.length;Q++){const Y=this.chains[Q],Z=Y.bind.length;let ht=Y.tg;if((!ht||ht.length!==Z)&&(ht=Y.tg=Array.from({length:Z},()=>[0,0,0])),Y.hips)for(let et=0;et<Z;et++){const wt=P1(this.asset,this.bones,Y.bind[et]),f0=ht[et];f0[0]=wt[0],f0[1]=wt[1],f0[2]=wt[2]}else{const et=this.bones,wt=Y.parent*16,f0=et[wt],p0=et[wt+1],Ht=et[wt+2],Nt=et[wt+4],Kt=et[wt+5],B0=et[wt+6],Y0=et[wt+8],ke=et[wt+9],_e=et[wt+10],Ze=et[wt+12],ze=et[wt+13],vs=et[wt+14];for(let qe=0;qe<Z;qe++){const J0=Y.bind[qe],Je=ht[qe];Je[0]=f0*J0[0]+Nt*J0[1]+Y0*J0[2]+Ze,Je[1]=p0*J0[0]+Kt*J0[1]+ke*J0[2]+ze,Je[2]=Ht*J0[0]+B0*J0[1]+_e*J0[2]+vs}}const At=this.first||!Y.prev;if(At)Y.ch.reset(ht),Y.prev=Array.from({length:Z},(et,wt)=>[Y.ch.p[wt][0],Y.ch.p[wt][1],Y.ch.p[wt][2]]),Y.last=Array.from({length:Z},(et,wt)=>[ht[wt][0],ht[wt][1],ht[wt][2]]);else if(i>.001){Y.ch.shift(P);for(let et=0;et<Z;et++){const wt=Y.prev[et];wt[0]+=_,wt[1]+=b,wt[2]+=W}}let yt=Y.from;if((!yt||yt.length!==Z)&&(yt=Y.from=Array.from({length:Z},()=>[0,0,0])),G||!Y.last)for(let et=0;et<Z;et++)yt[et][0]=ht[et][0],yt[et][1]=ht[et][1],yt[et][2]=ht[et][2];else for(let et=0;et<Z;et++){const wt=Y.last[et];yt[et][0]=wt[0]+_,yt[et][1]=wt[1]+b,yt[et][2]=wt[2]+W}(!Y.last||Y.last.length!==Z)&&(Y.last=Array.from({length:Z},()=>[0,0,0]));for(let et=0;et<Z;et++)Y.last[et][0]=ht[et][0],Y.last[et][1]=ht[et][1],Y.last[et][2]=ht[et][2];const gt=this.skinDir(Y.parent,[0,1,0]),Dt=Math.sqrt(gt[0]*gt[0]+gt[1]*gt[1]+gt[2]*gt[2])||1;Y.drape=this.posedW*ut(.55,1.5,Math.acos(U(gt[1]/Dt,-1,1)));const Ft=Y.hips?z1*this.hangK:0,vt=Y.parent===this.bi.head,Wt=/braid/i.test(Y.name);let xt=Y.pullBuf;(!xt||xt.length!==Z)&&(xt=Y.pullBuf=new Array(Z));const h0=1-.88*Y.drape,E0=H*60;for(let et=0;et<Z;et++){const wt=Y.pull[et];xt[et]=1-Math.pow(1-(et===0?wt:Math.max(wt*(Wt&&et>=2?.5:1)*h0,Ft)),E0)}const Vt=vt?this.subW:Math.min(1,this.subW+this.surfW),Xt=vt&&e.waterLevel!=null&&this.surfW>.5?e.waterLevel-.02:-1/0,Zt=vt?p:l,Qt=vt?1:3,W0=R(Y.grav,-.8,Vt),Z0=1+3.5*Vt;let ye=Y.tk;(!ye||ye.length!==Z)&&(ye=Y.tk=Array.from({length:Z},()=>[0,0,0]));for(let et=0;et<V;et++){const wt=Y.prev,f0=Y.ch.p;for(let Ht=0;Ht<Z;Ht++){const Nt=wt[Ht],Kt=f0[Ht];Nt[0]=Kt[0],Nt[1]=Kt[1],Nt[2]=Kt[2]}const p0=(et+1)/V;for(let Ht=0;Ht<Z;Ht++){const Nt=yt[Ht],Kt=ht[Ht],B0=ye[Ht];B0[0]=Nt[0]+(Kt[0]-Nt[0])*p0,B0[1]=Nt[1]+(Kt[1]-Nt[1])*p0,B0[2]=Nt[2]+(Kt[2]-Nt[2])*p0}if(Y.ch.step(H,ye,xt,Zt,ot[et],e.ground,W0,Z0,Xt,Qt),Wt){const Ht=S[0],Nt=S[1],Kt=S[2];for(let B0=1;B0<Z;B0++){const Y0=f0[B0],ke=Y0[0]-Ht,_e=Y0[1]-Nt,Ze=Y0[2]-Kt,ze=ke*D[0]+_e*D[1]+Ze*D[2]+.04*n;ze>0&&Math.abs(ke*B[0]+_e*B[1]+Ze*B[2])<.2*n&&_e<.12*n&&_e>-.5*n&&(Y0[0]-=D[0]*ze,Y0[1]-=D[1]*ze,Y0[2]-=D[2]*ze)}}}let a0=Y.outP;(!a0||a0.length!==Z)&&(a0=Y.outP=Array.from({length:Z},()=>[0,0,0]));const Me=Y.prev,t0=Y.ch.p;for(let et=0;et<Z;et++){const wt=Me[et],f0=t0[et],p0=a0[et];p0[0]=wt[0]+(f0[0]-wt[0])*A,p0[1]=wt[1]+(f0[1]-wt[1])*A,p0[2]=wt[2]+(f0[2]-wt[2])*A}const Cs=ht[0][0]-a0[0][0],he=ht[0][1]-a0[0][1],ne=ht[0][2]-a0[0][2];for(let et=0;et<Z;et++)a0[et][0]+=Cs,a0[et][1]+=he,a0[et][2]+=ne;/loop/i.test(Y.name)||(a0=this.grace(Y,a0,ht,t,Zt,j,vt));const bs=this.skinDir(Y.parent,[0,0,1]);for(let et=0;et<Z-1;et++){const wt=K(X(ht[et+1],ht[et])),f0=K(X(a0[et+1],a0[et]));let p0=K(Et(bs,wt));const Ht=Lt(wt,f0),Nt=zt(Ht);Nt>1e-6&&(p0=pt(p0,N(Ht,1/Nt),Math.atan2(Nt,ct(wt,f0)))),this.setBone(Y.b0+et,a0[et],a0[et+1],Lc(Y.roll,et,f0,p0,At,t))}}}grace(t,e,s,i,n,o,a){const h=e.length,c=this.flyW,f=this.graceSpeed,l=t.swing??=Array.from({length:h-1},()=>[0,0,0]),p=t.swingV??=Array.from({length:h-1},()=>[0,0,0]),d=this.first,m=R(R(a?1.3:1,a?.6:.42,c),3,t.drape??0),u=zt(n),w=u>1e-4?N(n,1/u):[0,0,0],v=Math.min(.09,.025+.0012*u+15e-5*f),F=1+.1*c*Math.min(1,f/300),z=this.graceT,T=K(this.skinDir(t.parent,[1,0,0])),k=K(this.skinDir(t.parent,[0,1,0])),L=K(this.skinDir(t.parent,[0,0,1])),_=this.skinDir(t.parent,[1,0,0]);let b=t.graceQ;(!b||b.length!==h)&&(b=t.graceQ=Array.from({length:h},()=>[0,0,0])),b[0][0]=s[0][0],b[0][1]=s[0][1],b[0][2]=s[0][2];const W=z*(2*Math.PI/2.6);for(let M=0;M<h-1;M++){const g=s[M+1][0]-s[M][0],S=s[M+1][1]-s[M][1],q=s[M+1][2]-s[M][2],D=Math.sqrt(g*g+S*S+q*q),B=D||1,C=[g/B,S/B,q/B],$=K(X(e[M+1],e[M])),j=Lt(C,$),H=zt(j);let V=Math.atan2(H,ct(C,$));V=Math.min(V,m);const A=H>1e-6?j[0]*(V/H):0,G=H>1e-6?j[1]*(V/H):0,I=H>1e-6?j[2]*(V/H):0,tt=Lt(C,w),ot=K(zt(tt)>.2?tt:_),Q=v*Math.sin(W-M*.7+t.b0),Y=A+ot[0]*Q,Z=G+ot[1]*Q,ht=I+ot[2]*Q,At=Y*T[0]+Z*T[1]+ht*T[2],yt=Y*k[0]+Z*k[1]+ht*k[2],gt=Y*L[0]+Z*L[1]+ht*L[2],Dt=h>2?M/(h-2):0,Ft=R(21,14,Dt),vt=l[M],Wt=p[M];d?(vt[0]=At,vt[1]=yt,vt[2]=gt,Wt[0]=0,Wt[1]=0,Wt[2]=0):a?([vt[0],Wt[0]]=O0(vt[0],Wt[0],At,Ft,.56,i),[vt[1],Wt[1]]=O0(vt[1],Wt[1],yt,Ft,.56,i),[vt[2],Wt[2]]=O0(vt[2],Wt[2],gt,Ft,.56,i)):([vt[0],Wt[0]]=Ue(vt[0],Wt[0],At,3.8,i),[vt[1],Wt[1]]=Ue(vt[1],Wt[1],yt,3.8,i),[vt[2],Wt[2]]=Ue(vt[2],Wt[2],gt,3.8,i));const xt=T[0]*vt[0]+k[0]*vt[1]+L[0]*vt[2],h0=T[1]*vt[0]+k[1]*vt[1]+L[1]*vt[2],E0=T[2]*vt[0]+k[2]*vt[1]+L[2]*vt[2],Vt=Math.sqrt(xt*xt+h0*h0+E0*E0),Xt=Vt>1e-6?1/Vt:0,Zt=Vt>1e-6?pt(C,[xt*Xt,h0*Xt,E0*Xt],Math.min(Vt,m+.1)):C,Qt=D*F,W0=b[M],Z0=b[M+1];Z0[0]=W0[0]+Zt[0]*Qt,Z0[1]=W0[1]+Zt[1]*Qt,Z0[2]=W0[2]+Zt[2]*Qt}const P=a?1:2,y=o.length;for(let M=1;M<h;M++){const g=b[M],S=b[M-1];for(let G=P;G<y;G++)Yo(g,o[G]);const q=s[M][0]-s[M-1][0],D=s[M][1]-s[M-1][1],B=s[M][2]-s[M-1][2],C=Math.sqrt(q*q+D*D+B*B)*F,$=g[0]-S[0],j=g[1]-S[1],H=g[2]-S[2],V=Math.sqrt($*$+j*j+H*H)||1,A=C/V;g[0]=S[0]+$*A,g[1]=S[1]+j*A,g[2]=S[2]+H*A}return b}}function Vc(r,t){const e=r.axes,s=Math.atan2(-r.facing[0],-r.facing[2]),i=h=>[h[0],r.seat[1]-.5,h[2]],n=E(E(r.seat,N(e.up,.125)),N(e.toward,-.06)),o=i(E(E(r.keyboard,N(e.along,-.17)),N(e.toward,.12))),a=E(r.pedalTop,N(e.toward,.07));return{name:"piano",seat:{pelvis:n,yaw:s,feet:[o,a]},stand:i(X(r.seat,N(e.toward,.2))),leave:[-1,1].map(h=>i(E(r.seat,N(e.along,h*.8)))),notePoint:h=>h>=21&&h<=108?r.touch(h):null,pressDir:N(e.up,-1),pressDepth:.0095,state:t.state,low:21,high:108,axes:e,look:r.look,pedal:()=>t.pedalState.sustain?1:0}}const ls=[-.05,-.024,0,.0235,.046],hs=[-.05,-.0245,0,.0235,.046],go=.014,Fe=.1,en=.2,ms=.075,yo=.08,Rc=.3,Os=.19,Cc=.004,Gc=.004,Mo=.012,Nn=.015,Hc=.15,fs=.25,ps=ms+.22,Yc=.12,Uc=.18,Kc=.4,$c=.32,Ic=[0,1,2,3,4,5].map(r=>{const t=[],e=(s,i)=>{if(i.length===r){t.push(i);return}for(let n=s;n<5;n++)e(n+1,[...i,n])};return e(0,[]),t});class jc{inst=null;w=0;state="idle";score=null;scoreT=0;scoreNext=0;offs=[];pedalNext=0;hands=[{x:-.18,xv:0,notes:new Map},{x:.12,xv:0,notes:new Map}];tipDown=new Float32Array(128);approachFrom=null;approachYaw=0;t=0;freedom=null;openHeading=null;leaveFrom=null;leaveTo=null;leaveYaw=0;leaveOut=0;out=0;reach=[.01,.038];forHand(t){const e=t/.178;return this.prior=1,this.idleRelease=!0,this.reach=[.25*t,.25*t],this.pitch=.12,this.idleHover=.004,this.hover=.008,this.fingerIn=[-.007,.014,.028,.018,0].map(s=>s*e),this.deepIn=[.025,.045,.06,.055,.045].map(s=>s*e),this.handK=e,this.fallExp=3.5,this.blackAlong=[0,.02,.03,.03,0].map(s=>s*e),this.blackIn=.03*e,this.blackExtra=[0,0,0,.012*e,0],this.idleW=.04,this.idleLift=[.015,0,0,0,0],this.idleClear=.018,this}idleClear=.006;idleHover=go;idleRelease=!1;prior=0;idleLift=[0,0,0,0,0];hover=go;strokeLift=null;fingerIn=[0,0,0,0,0];blackIn=0;deepIn=null;blackAlong=null;blackExtra=[0,0,0,0,0];idleW=Hc;pitch=-.18;span=.135;turn=.3;onAt=new Float32Array(128).fill(-1);fix=[[0,0,0],[0,0,0]];planned=[[null,null,null,null,null],[null,null,null,null,null]];palms=[[0,0,0],[0,0,0]];noteOn=null;noteOff=null;pedalSet=null;struck=[];simplified=[];active=[[!1,!1,!1,!1,!1],[!1,!1,!1,!1,!1]];clock=null;byFinger=[[[],[],[],[],[]],[[],[],[],[],[]]];path=[[],[]];sit(t,e,s){this.inst=t,this.after=null,this.state="approach",this.approachFrom=[...e],this.approachYaw=s,this.t=0;const i=this.centre();this.hands[0].x=i-.2,this.hands[1].x=i+.14}stand(){if(this.state==="idle"||this.state==="leaving")return;const t=this.body();this.leaveFrom=t.pos,this.leaveYaw=t.yaw,this.leaveTo=this.away();const e=Math.atan2(-(this.leaveTo[0]-t.pos[0]),-(this.leaveTo[2]-t.pos[2]));this.leaveOut=this.openHeading?.(this.leaveTo,e)??e,this.out=0,this.state="leaving",this.stopScore()}away(){const t=this.inst,e=this.approachFrom?[...t.leave,this.approachFrom]:[...t.leave];let s=e[0],i=-1;for(const n of e){const o=(this.freedom?.(n)??16)-(n===this.approachFrom?3:0);if(o>=5&&n!==this.approachFrom)return n;o>i&&(i=o,s=n)}return s}playScore(t,e={}){this.score=t,this.scoreT=-.6,this.scoreNext=0,this.pedalNext=0,this.clock=e.clock??null,this.struck=[],this.after=null,this.clock&&this.planScore(t)}after=null;stopScore(){if(this.score){this.offs.length=0;for(let t=21;t<=108;t++)this.noteOff?.(t);if(this.pedalSet?.(!1),this.score=null,this.clock&&this.struck.length){let t=this.scoreT;for(const e of this.struck)t=Math.max(t,e.up+ps+.01);this.after=t}this.clock=null,this.struck=[]}}get playingScore(){return!!this.score}centre(){const t=this.inst,e=t.notePoint(60)??t.look;return ct(e,t.axes.along)}get rising(){return this.state==="leaving"?this.leaveOut:null}body(){const t=this.inst;if(!t||this.state==="idle")return null;if(this.state==="leaving"&&this.leaveFrom&&this.leaveTo){const o=this.leaveFrom,a=this.leaveTo,h=this.out*this.out*(3-2*this.out),c=Math.atan2(Math.sin(this.leaveOut-this.leaveYaw),Math.cos(this.leaveOut-this.leaveYaw)),f=U((this.out-.4)/.6,0,1);return{pos:[R(o[0],a[0],h),R(o[1],a[1],h),R(o[2],a[2],h)],yaw:this.leaveYaw+c*f*f*(3-2*f)}}const e=this.state==="approach"?U(this.t/.7,0,1):1,s=this.approachFrom??t.stand,i=e*e*(3-2*e),n=this.approachYaw+Math.atan2(Math.sin(t.seat.yaw-this.approachYaw),Math.cos(t.seat.yaw-this.approachYaw))*i;return{pos:[R(s[0],t.stand[0],i),R(s[1],t.stand[1],i),R(s[2],t.stand[2],i)],yaw:n}}update(t,e){const s=this.inst;if(!s||this.state==="idle")return null;if(this.t+=t,this.state==="approach"&&this.t>.55&&(this.w=Math.min(1,this.w+t/.75)),this.state==="approach"&&this.w>=1&&(this.state="seated"),this.state==="leaving"&&(this.w=Math.max(0,this.w-t/.6),this.w<.45&&(this.out=Math.min(1,this.out+t/.6)),this.w<=0&&this.out>=1))return this.state="idle",this.inst=null,this.after=null,null;const i=this.clock&&this.struck.length?this.clock():null;return this.score&&this.state==="seated"&&this.stepScore(t,e,i),this.after!==null&&i===null&&this.targets().length&&(this.after=null),{pelvis:s.seat.pelvis,yaw:s.seat.yaw,feet:s.seat.feet,hands:i!==null?this.planAt(i):this.after!==null&&!this.targets().length?this.planAt(this.after):this.plan(t),look:s.look,lean:.2,w:this.w}}stepScore(t,e,s=null){const i=this.score;for(this.scoreT=s??this.scoreT+t;this.scoreNext<i.notes.length&&i.notes[this.scoreNext].t0<=this.scoreT;){const n=i.notes[this.scoreNext++];this.noteOn?.(n.note,n.vel),this.offs.push({t:n.t0+Math.max(.06,n.t1-n.t0),note:n.note})}for(let n=this.offs.length-1;n>=0;n--)this.offs[n].t<=this.scoreT&&(this.noteOff?.(this.offs[n].note),this.offs.splice(n,1));for(;this.pedalNext<i.pedal.length&&i.pedal[this.pedalNext].t<=this.scoreT;){const n=i.pedal[this.pedalNext++];this.pedalSet?.(n.down)}this.scoreT>i.duration&&this.stopScore()}feedback(t,e){for(let s=0;s<2;s++){let i=0;const n=[0,0,0];for(let f=0;f<5;f++){const l=this.planned[s][f],p=t[s][f];!l||!p||this.clock&&!this.active[s][f]||(n[0]+=l[0]-p[0],n[1]+=l[1]-p[1],n[2]+=l[2]-p[2],i++)}const o=this.fix[s],a=this.clock?3:12,h=this.clock?.05:.035,c=i?1-Math.exp(-e*a):1-Math.exp(-e*2);for(let f=0;f<3;f++)o[f]=U(i?o[f]+n[f]/i*c:o[f]*(1-c),-h,h)}}targets(){const t=this.inst,e=[];for(let i=t.low;i<=t.high;i++){const n=t.state[i-t.low];n>.02?(this.onAt[i]<0&&(this.onAt[i]=this.t),e.push({note:i,down:n,soon:0,at:this.onAt[i]})):this.onAt[i]=-1}const s=this.score;if(s)for(let i=this.scoreNext;i<s.notes.length&&s.notes[i].t0<this.scoreT+.35;i++){const n=s.notes[i];e.some(o=>o.note===n.note)||e.push({note:n.note,down:0,soon:1-(n.t0-this.scoreT)/.35,at:this.t+1})}return e}holdable(t){if(t.length<2||t[t.length-1].x-t[0].x<=this.span)return t;const e=[...t].sort((o,a)=>a.at-o.at),s=[];let i=1/0,n=-1/0;for(const o of e){const a=Math.min(i,o.x),h=Math.max(n,o.x);s.length&&h-a>this.span||(s.push(o),i=a,n=h)}return s.sort((o,a)=>o.x-a.x)}plan(t){const e=this.inst,s=e.axes,n=this.targets().map(c=>({...c,x:ct(e.notePoint(c.note),s.along)})).sort((c,f)=>c.x-f.x);let o=this.centre();if(n.length>=2){let c=0;for(let f=1;f<n.length;f++){const l=n[f].x-n[f-1].x;l>c&&(c=l,o=(n[f].x+n[f-1].x)/2)}c<.04&&n[n.length-1].x-n[0].x<.2&&(o=n[0].x>this.centre()?n[0].x-1:n[n.length-1].x+1)}else n.length===1&&(o=n[0].x<this.centre()?n[0].x+.5:n[0].x-.5);const a=[this.holdable(n.filter(c=>c.x<o)),this.holdable(n.filter(c=>c.x>=o))],h=[];for(let c=0;c<2;c++){const f=this.hands[c],l=a[c],p=c===0?-1:1,d=[null,null,null,null,null],m=p>0?[0,1,2,3,4]:[4,3,2,1,0],u=m.map(_=>f.x+ls[_]*p),w=[];let v=0;for(const _ of l){for(;v<4&&Math.abs(u[v+1]-_.x)<Math.abs(u[v]-_.x);)v++;w.push(v),v=Math.min(4,v+1)}if(l.length){const _=l[0].x,b=l[l.length-1].x,W=[f.x+ls[0]*(p>0?1:-1),f.x+ls[4]*(p>0?1:-1)].sort((g,S)=>g-S),P=_<W[0]-.004||b>W[1]+.004;let y=0;l.forEach((g,S)=>{y+=g.x-ls[m[w[S]]]*p}),y/=l.length;const M=b-_>ls[4]-ls[0]?(_+b)/2:y;[f.x,f.xv]=Ue(f.x,f.xv,M,P?38:14,t)}else[f.x,f.xv]=Ue(f.x,f.xv,this.centre()+(c===0?-.2:.14),4,t);let F=0;for(const _ of l){F=w[l.indexOf(_)];const b=m[F],W=e.notePoint(_.note),P=this.tipDown[_.note]=_t(this.tipDown[_.note],_.down,_.down>this.tipDown[_.note]?60:25,t),y=_.down>0?0:.012*(1-_.soon);d[b]=E(E(W,N(e.pressDir,e.pressDepth*P)),N(s.up,y+.004))}const z=e.notePoint(60),T=E(E(z,N(s.along,f.x-ct(z,s.along))),N(s.toward,this.reach[0])),k=E(E(T,N(s.up,this.reach[1])),this.fix[c]);this.planned[c]=d,this.palms[c]=k;const L=K(E(N(s.toward,-1),N(s.up,this.pitch)));h.push({palm:k,fwd:L,down:N(s.up,-1),tips:d,turn:this.turn})}return[h[0],h[1]]}along(t){return ct(this.inst.notePoint(t),this.inst.axes.along)}deepness(t,e){let s=0;for(let i=0;i<5;i++){const n=this.byFinger[t][i];let o=0,a=n.length;for(;o<a;){const h=o+a>>1;n[h].up+fs<e?o=h+1:a=h}for(let h=o;h<n.length;h++){const c=n[h],f=c.t0-Fe-en-this.approachOf(t,i,c);if(f-fs>e)break;if(!this.black(c.note)||e>c.up+fs)continue;const l=e<f?(e-(f-fs))/fs:e<=c.up?1:1-(e-c.up)/fs;l>s&&(s=l)}}return s=U(s,0,1),s*s*(3-2*s)}narrowShift(t,e){const s=this.inst,i=this.handK,n=U((e-.008*i)/(.01*i),0,1);if(!(n>0))return 0;const o=this.along(t);let a=0;for(const u of[1,-1,2,-2]){const w=t+u;if(s.notePoint(w)&&!this.black(w)){a=Math.abs(this.along(w)-o);break}}if(!(a>0))return 0;const h=.58*a;let c=o-a/2,f=o+a/2;const l=t-1,p=t+1,d=s.notePoint(l)&&this.black(l)?this.along(l):null,m=s.notePoint(p)&&this.black(p)?this.along(p):null;return d!==null&&(c=Math.max(c,d+h/2)),m!==null&&(f=Math.min(f,m-h/2)),f>c?((c+f)/2-o)*n*n*(3-2*n):0}handK=1;fallExp=3;black(t){const e=this.inst,s=e.notePoint(60),i=e.notePoint(t);return!!i&&ct(X(i,s),e.axes.up)>.004}planScore(t){const e=this.inst;if(!e)throw new Error("Pianist: sit() before playScore() on a clock");this.simplified=[];const s=t.notes.filter(l=>e.notePoint(l.note));for(const l of t.notes)e.notePoint(l.note)||this.simplified.push(`${l.t0.toFixed(2)} ${l.note}: off the keyboard`);const i=[];for(const l of[...s].sort((p,d)=>p.t0-d.t0||p.note-d.note)){const p=i[i.length-1];p&&l.t0-p[0].t0<.03?p.push(l):i.push([l])}const n=this.centre(),o=n-.012,a=l=>{const p=s.find(d=>this.along(d.note)<o===l);return p?this.along(p.note)-hs[2]*(l?-1:1):l?n-.2:n+.14},h=[a(!0),a(!1)];this.path=[[{t:-1/0,x:h[0]}],[{t:-1/0,x:h[1]}]];const c=[],f=l=>l.length?l[l.length-1].x-l[0].x:0;for(const l of i){const p=l.map(m=>({n:m,x:this.along(m.note)})).sort((m,u)=>m.x-u.x),d=[p.filter(m=>m.x<o),p.filter(m=>m.x>=o)];for(let m=0;m<4;m++)f(d[0])>Os&&f([...d[1],d[0][d[0].length-1]].sort((u,w)=>u.x-w.x))<=Os?d[1].unshift(d[0].pop()):f(d[1])>Os&&f([d[1][0],...d[0]].sort((u,w)=>u.x-w.x))<=Os&&d[0].push(d[1].shift());for(const m of[0,1]){const u=d[m];if(!u.length)continue;f(u)>Os&&this.simplified.push(`${u[0].n.t0.toFixed(2)} ${u.map(L=>L.n.note).join(",")}: wider than a hand, stretched for`);const w=m===0?-1:1,v=h[m],F=w>0?u:[...u].reverse();let z=[],T=v,k=1/0;for(const L of Ic[Math.min(5,F.length)]){const _=F.reduce((g,S,q)=>g+S.x-hs[L[q]]*w,0)/F.length,b=F.every((g,S)=>Math.abs(v+hs[L[S]]*w-g.x)<.015),W=b?v:_;let P=0;F.forEach((g,S)=>{P+=Math.max(0,Math.abs(g.x-hs[L[S]]*w-W)-.006)});let y=0;F.forEach((g,S)=>{(L[S]===0||L[S]===4)&&this.black(g.n.note)&&(y+=.03)});const M=(b?0:.02+Math.abs(_-v))+2*P+y+(F.length===1&&(L[0]===0||L[0]===4)?.004:0);M<k&&(k=M,z=L,T=b?v:_)}w<0&&(z=[...z].reverse()),T!==v&&this.path[m].push({t:u[0].n.t0,x:T}),h[m]=T,u.forEach((L,_)=>c.push({note:L.n.note,t0:L.n.t0,t1:L.n.t1,hand:m,finger:z[_],x:L.x,up:L.n.t1}))}}this.byFinger=[[[],[],[],[],[]],[[],[],[],[],[]]];for(const l of c.sort((p,d)=>p.t0-d.t0))this.byFinger[l.hand][l.finger].push(l);for(const l of this.byFinger)for(const p of l)for(let d=0;d+1<p.length;d++){const m=p[d],u=p[d+1];m.up=Math.max(m.t0+.03,Math.min(m.t1,u.t0-Fe-ms*(m.note===u.note?.6:1)))}this.struck=c}handAt(t,e){const s=this.path[t];let i=0;for(;i+1<s.length&&s[i+1].t-yo<=e;)i++;const n=s[i],o=s[i+1];if(!o)return n.x;const a=o.t-yo,h=Math.max(Number.isFinite(n.t)?n.t+.02:-1/0,a-Rc);if(e<=h)return n.x;const c=U((e-h)/Math.max(.001,a-h),0,1);return R(n.x,o.x,c*c*(3-2*c))}approachOf(t,e,s){const i=s.t0-Fe-en,n=t===0?-1:1,o=Math.abs(s.x-(this.handAt(t,i)+hs[e]*n));return Math.min($c,Uc+o/Kc)}stroke(t,e,s){const i=this.hover+(this.strokeLift??this.idleLift)[e];let n=null,o=null;for(const T of this.byFinger[t][e]){const k=T.t0-Fe-en,L=n?k-n.up>=ps+this.approachOf(t,e,T)?this.approachOf(t,e,T):k-n.up:this.approachOf(t,e,T);if(k-L>s||n&&s<n.up)break;o=n,n=T}if(!n)return{st:null,dy:this.idleHover+this.idleLift[e],from:null,u:1,w:this.idleW};const a=this.inst.pressDepth,h=n.t0-Gc;if(s>=h){if(s<n.up)return{st:n,dy:-a*Math.min(1,(s-h)/.012),from:null,u:1,w:1};const T=U((s-n.up)/ms,0,1),k=U((s-n.up-ms)/(ps-ms),0,1),L=k*k*(3-2*k);return this.idleRelease?{st:s-n.up>ps?null:n,dy:-a+(a+i)*Math.sin(Math.PI/2*T),from:null,u:1,w:1+(this.idleW-1)*L,idle:L}:{st:s-n.up>ps?null:n,dy:-a+(a+i)*Math.sin(Math.PI/2*T),from:null,u:1,w:1}}const c=T=>{const k=U((h-s)/(Fe*T),0,1);return i*(1-(1-k)**this.fallExp)},f=n.t0-Fe-en,l=this.approachOf(t,e,n);if(!o||f-o.up>=ps+l){const T=U((s-f+l)/l,0,1),k=T*T*(3-2*T);return{st:n,dy:c(1),from:null,u:1,w:this.idleW+(1-this.idleW)*k,idle:1-k}}if(s<o.up)return{st:n,dy:c(1),from:null,u:1,w:1};const p=ms*(o.note===n.note?.6:1),d=Math.min(1,(h-o.up)/(Fe+p)),m=Math.max(p*d,h-o.up-Fe*d),u=Math.max(p*.5*d,Math.min(.6*m,Yc)),w=.35*u,v=s-o.up;if(v>=m)return{st:n,dy:c(d),from:null,u:1,w:1};const F=m-Math.min(.04,.3*m),z=U((v-w)/Math.max(.001,F-w),0,1);return{st:n,dy:v<u?-a+(a+i)*Math.sin(Math.PI/2*(v/u)):i,from:o,u:z*z*(3-2*z),w:1}}planAt(t){const e=this.inst,s=e.axes,i=e.notePoint(60)??e.look,n=[];for(let o=0;o<2;o++){const a=o===0?-1:1,h=this.handAt(o,t),c=[null,null,null,null,null],f=[1,1,1,1,1],l=[0,0,0,0,0];let p=!1;for(let w=0;w<5;w++){const v=this.stroke(o,w,t).st;v&&this.black(v.note)&&(p=!0)}const d=this.deepIn?this.deepness(o,t):p?1:0;for(let w=0;w<5;w++){const{st:v,dy:F,from:z,u:T,w:k,idle:L=0}=this.stroke(o,w,t);this.active[o][w]=!!v;const _=g=>{const S=e.notePoint(g);if(ct(X(S,i),s.up)>=.004)return this.blackAlong?E(S,N(s.toward,-(this.blackAlong[w]+(this.blackExtra[w]??0)))):this.blackIn>0?E(S,N(s.toward,-(Math.min(this.blackIn,Math.max(0,this.fingerIn[w]-this.fingerIn[0]))+(this.blackExtra[w]??0)))):S;if(this.deepIn){const q=R((w===0?Mo:0)-this.fingerIn[w],-(this.deepIn[w]+(this.blackExtra[w]??0)),d);return E(E(S,N(s.toward,q)),N(s.along,this.narrowShift(g,-q)))}return E(S,N(s.toward,p?-(Math.max(Nn,this.fingerIn[w])+(this.blackExtra[w]??0)):(w===0?Mo:0)-this.fingerIn[w]))},b=this.deepIn?R(this.fingerIn[w],Math.max(Nn,this.deepIn[w])+this.deepIn[w]*.6,d):p&&this.fingerIn[w]>0?Math.max(Nn,this.fingerIn[w])+this.fingerIn[w]*.6:this.fingerIn[w],W=E(E(i,N(s.along,h+hs[w]*a-ct(i,s.along))),N(s.toward,-b));let P=v?_(v.note):W,y=F;if(v&&z&&z.note!==v.note){const g=_(z.note);P=[g[0]+(P[0]-g[0])*T,g[1]+(P[1]-g[1])*T,g[2]+(P[2]-g[2])*T]}v&&L>0&&(P=[P[0]+(W[0]-P[0])*L,P[1]+(W[1]-P[1])*L,P[2]+(W[2]-P[2])*L],y+=(this.idleHover+this.idleLift[w]-y)*L),c[w]=E(P,N(s.up,Cc+y)),f[w]=k;const M=g=>Math.max(0,ct(X(e.notePoint(g),i),s.up));v&&(l[w]=z&&z.note!==v.note?R(M(z.note),M(v.note),T):M(v.note))}const m=E(E(i,N(s.along,h-ct(i,s.along))),N(s.toward,this.reach[0])),u=E(E(m,N(s.up,this.reach[1])),this.fix[o]);this.planned[o]=c,this.palms[o]=u,n.push({palm:u,fwd:K(E(N(s.toward,-1),N(s.up,this.pitch))),down:N(s.up,-1),tips:c,turn:0,palmFree:1,tipW:f,keyTop:l,floor:{at:i,n:s.up,clear:this.idleClear},prior:this.prior})}return[n[0],n[1]]}}const Xc={name:"SkinDQ",size:48,align:16,fields:[{name:"r",offset:0,size:16,type:"vec4f"},{name:"d",offset:16,size:16,type:"vec4f"},{name:"lin",offset:32,size:4,type:"f32"}]},Zc={name:"PianistU",size:288,align:16,fields:[{name:"pal",offset:0,size:256,type:"array",array:{count:16,stride:16,elem:"vec4f"}},{name:"qmin",offset:256,size:16,type:"vec4f"},{name:"qmax",offset:272,size:16,type:"vec4f"}]},Jc={name:"VIn",size:80,align:16,fields:[{name:"pm",offset:0,size:16,type:"vec4u"},{name:"nrm",offset:16,size:16,type:"vec4f"},{name:"flow",offset:32,size:16,type:"vec4f"},{name:"bones",offset:48,size:16,type:"vec4u"},{name:"weights",offset:64,size:16,type:"vec4f"}]},Qc={name:"VOut",size:96,align:16,fields:[{name:"pos",offset:0,size:16,type:"vec4f"},{name:"world",offset:16,size:12,type:"vec3f"},{name:"n",offset:32,size:12,type:"vec3f"},{name:"flow",offset:48,size:12,type:"vec3f"},{name:"mat",offset:60,size:4,type:"u32"},{name:"across",offset:64,size:16,type:"vec4f"},{name:"ao",offset:80,size:4,type:"f32"}]},tl=`struct Frame {
  _p0: mat4x4f,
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
  _p15: vec2f, _p16: vec2f,
  _p17: vec2f, _p18: f32, _p19: f32,
  _p20: vec4f,
  _p21: vec4f,
  viewProjRel: mat4x4f,
  _p23: mat4x4f,
  _p24: mat4x4f,
  camLo: vec3f,
}`,el=`fn skinBlend(bones: vec4u, weights: vec4f) -> SkinDQ {
  let b = bones * 2u;
  let r0 = DQ[b.x]; let r1 = DQ[b.y]; let r2 = DQ[b.z]; let r3 = DQ[b.w];
  let w = weights * vec4f(1.0, select(1.0, -1.0, dot(r1, r0) < 0.0), select(1.0, -1.0, dot(r2, r0) < 0.0), select(1.0, -1.0, dot(r3, r0) < 0.0));
  let r = r0 * w.x + r1 * w.y + r2 * w.z + r3 * w.w;
  let d = DQ[b.x + 1u] * w.x + DQ[b.y + 1u] * w.y + DQ[b.z + 1u] * w.z + DQ[b.w + 1u] * w.w;
  let n = 1.0 / max(length(r), 1e-6);
  let c = abs(vec3f(dot(r1, r0), dot(r2, r0), dot(r3, r0)));
  let near = select(vec3f(1.0), c, weights.yzw > vec3f(0.04));
  return SkinDQ(r * n, d * n, 1.0 - smoothstep(0.08, 0.3, min(near.x, min(near.y, near.z))));
}`,sl=`fn dqPoint(q: SkinDQ, p: vec3f) -> vec3f {
  let t = 2.0 * (q.r.w * q.d.xyz - q.d.w * q.r.xyz + cross(q.r.xyz, q.d.xyz));
  return dqDir(q, p) + t;
}`,nl=`fn skinLinear(bones: vec4u, weights: vec4f, p: vec3f) -> vec3f {
  let b = bones * 2u;
  let s = dqPoint(SkinDQ(DQ[b.x], DQ[b.x + 1u], 0.0), p) * weights.x + dqPoint(SkinDQ(DQ[b.y], DQ[b.y + 1u], 0.0), p) * weights.y
    + dqPoint(SkinDQ(DQ[b.z], DQ[b.z + 1u], 0.0), p) * weights.z + dqPoint(SkinDQ(DQ[b.w], DQ[b.w + 1u], 0.0), p) * weights.w;
  return s / max(dot(weights, vec4f(1.0)), 1e-4);
}`,il=`fn skinPoint(q: SkinDQ, bones: vec4u, weights: vec4f, p: vec3f) -> vec3f {
  if (q.lin <= 0.0) { return dqPoint(q, p); }
  return mix(dqPoint(q, p), skinLinear(bones, weights, p), q.lin);
}`,ol=`fn skinDir(q: SkinDQ, bones: vec4u, weights: vec4f, d: vec3f) -> vec3f {
  if (q.lin <= 0.0) { return dqDir(q, d); }
  let b = bones * 2u;
  let l = dqDir(SkinDQ(DQ[b.x], DQ[b.x + 1u], 0.0), d) * weights.x + dqDir(SkinDQ(DQ[b.y], DQ[b.y + 1u], 0.0), d) * weights.y
    + dqDir(SkinDQ(DQ[b.z], DQ[b.z + 1u], 0.0), d) * weights.z + dqDir(SkinDQ(DQ[b.w], DQ[b.w + 1u], 0.0), d) * weights.w;
  return mix(dqDir(q, d), l, q.lin);
}`,al=`struct VIn {
  @location(0) pm: vec4u,
  @location(1) nrm: vec4f,
  @location(2) flow: vec4f,
  @location(3) bones: vec4u,
  @location(4) weights: vec4f,
}`,rl=`struct VOut {
  @builtin(position) pos: vec4f,
  @location(0) world: vec3f,
  @location(1) n: vec3f,
  @location(2) flow: vec3f,
  @location(3) @interpolate(flat) mat: u32,
  @location(4) across: vec4f,
  @location(5) ao: f32,
}`,cl=`@vertex fn vs(v: VIn) -> VOut {
  var o: VOut;
  let q = skinBlend(v.bones, v.weights);
  let wp = skinPoint(q, v.bones, v.weights, bindPos(v));
  let card = (v.pm.w & 0x8000u) != 0u;
  o.world = wp;
  o.pos = clipAt(wp);
  o.n = normalize(skinDir(q, v.bones, v.weights, v.nrm.xyz) + vec3f(0.0, 1e-6, 0.0));
  o.flow = skinDir(q, v.bones, v.weights, select(v.flow.xyz, vec3f(0.0, -1.0, 0.0), card));
  o.mat = (v.pm.w & 0xffu) | select(0u, 0x100u, card);
  o.across = v.flow;
  o.ao = v.nrm.w * 0.5 + 0.5;
  return o;
}`,ll=`@vertex fn vsShadow(v: VIn) -> @builtin(position) vec4f {
  if ((v.pm.w & 0x8000u) != 0u) { return vec4f(0.0, 0.0, -2.0, 1.0); }
  let q = skinBlend(v.bones, v.weights);
  return clipAt(skinPoint(q, v.bones, v.weights, bindPos(v)));
}`,hl=`@fragment fn fs(i: VOut) -> @location(0) vec4f {
  let mat = i.mat & 0xffu;
  let card = (i.mat & 0x100u) != 0u;
  if (card) {
    let a = i.across;
    let k = 3.0 + floor(fract(a.z * 7.31) * 2.99);
    let x = (a.x * 0.5 + 0.5) * k;
    let fx = fract(x) - 0.5;
    let r = hash11(floor(x) * 7.0 + a.z * 97.0);
    let w = 0.36 * (1.0 - a.y * a.y * 0.8) * (0.65 + 0.7 * r);
    if (abs(fx) > w || ign(i.pos.xy) > smoothstep(1.0, 0.75, a.y)) { discard; }
  }
  let p = HU.pal[min(mat, 15u)];
  var s = surface(p.rgb, mix(0.75, 0.35, p.w));
  s.ao = mix(0.55, 1.0, i.ao);
  let skin = mat == 0u || mat == 6u || mat == 11u;
  if (skin) {
    s.wrap = 0.45;
    s.rough = 0.55;
  } else if (mat == 3u || mat == 10u) {
    s.rough = 0.45;
  } else {
    s.wrap = 0.2;
    s.sheen = p.w * 1.5;
  }
  var n = normalize(i.n);
  var col = shade(s, i.world, n);
  if (mat == 3u || mat == 10u) {
    let t = normalize(i.flow);
    let v = normalize(frame.camPos - i.world);
    let l = normalize(firePos() - i.world);
    let h = normalize(l + v);
    let th = dot(t, h);
    let spec = pow(sqrt(max(0.0, 1.0 - th * th)), 60.0);
    let d2 = dot(firePos() - i.world, firePos() - i.world);
    col += G.fireColor.rgb / (d2 + 0.25) * spec * 0.06 * fireShadow(i.world, n) * mix(vec3f(1.0), p.rgb * 2.0, 0.5);
  }
  if (skin) {
    let v = normalize(frame.camPos - i.world);
    let l = normalize(firePos() - i.world);
    let back = pow(sat(dot(v, -l)), 3.0) * 0.08;
    let d2 = dot(firePos() - i.world, firePos() - i.world);
    col += G.fireColor.rgb / (d2 + 0.25) * back * vec3f(1.0, 0.25, 0.1);
  }
  return vec4f(col, 1.0);
}`,Vn=$e({id:"worlds/eric-resonance-hall/shaders/pianist.wgsl",label:"pianist",code:tl+`
@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(5) var samp_shadow: sampler_comparison;
fn fromEye(p: vec3f) -> vec3f { return (p - frame.camPos) - frame.camLo; }
fn clipAt(p: vec3f) -> vec4f { return frame.viewProjRel * vec4f(fromEye(p), 1.0); }
`+qo+`
@group(1) @binding(0) var<uniform> G: Globals;
@group(1) @binding(1) var shadowMap: texture_depth_2d;
const HALF_W = 13.0;
const WIN_W = 3.4;
const WIN_SILL = 1.3;
const WIN_HEAD = 7.0;
const WIN_Z = array<f32, 5>(-27.0, -13.5, 0.0, 13.5, 27.0);
const PI = 3.14159265;
const SCONCE_Z = array<f32, 6>(-33.75, -20.25, -6.75, 6.75, 20.25, 33.75);
const SCONCE_X = 12.55;
const SCONCE_Y = 3.4;
fn hash11(p: f32) -> f32 { return fract(sin(p * 127.1) * 43758.5453); }
`+ei+`
fn sat(x: f32) -> f32 { return clamp(x, 0.0, 1.0); }
`+Rs+`
`+Zn+`
`+pn+`
struct Surface {
  albedo: vec3f,
  rough: f32,
  metal: f32,
  emit: vec3f,
  ao: f32,
  sheen: f32,
  wrap: f32,
}
fn surface(albedo: vec3f, rough: f32) -> Surface {
  return Surface(albedo, rough, 0.0, vec3f(0.0), 1.0, 0.0, 0.0);
}
`+Jn+`
fn fresnel(f0: vec3f, c: f32) -> vec3f { return f0 + (1.0 - f0) * pow(1.0 - sat(c), 5.0); }
`+Qn+`
`+ti+`
struct SkinDQ { r: vec4f, d: vec4f, lin: f32 };
`+el+`
fn dqDir(q: SkinDQ, p: vec3f) -> vec3f { return p + 2.0 * cross(q.r.xyz, cross(q.r.xyz, p) + q.r.w * p); }
`+sl+`
`+nl+`
`+il+`
`+ol+`
struct PianistU {
  pal: array<vec4f, 16>,
  qmin: vec4f,
  qmax: vec4f,
}
@group(2) @binding(0) var<storage, read> DQ: array<vec4f>;
@group(2) @binding(1) var<uniform> HU: PianistU;
`+al+`
`+rl+`
fn bindPos(v: VIn) -> vec3f { return HU.qmin.xyz + vec3f(v.pm.xyz) / 65535.0 * (HU.qmax.xyz - HU.qmin.xyz); }
`+cl+`
`+ll+`
`+hl,files:["worlds/eric-resonance-hall/shaders/pianist.wgsl","worlds/eric-resonance-hall/shaders/common.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/frame.wgsl","node_modules/.pnpm/@ericrius1+weft@https+++codeload.github.com+ericrius1+weft+tar.gz+cd454bbe679cd9e888c37_1a142798d245dd560c4b693ae29fa77d/node_modules/@ericrius1/weft/shaders/skin.wgsl"],runs:[1,2,4,17,2,22,21,2,29,23,2,34,24,2,38,25,2,41,26,1,7,34,1,22,37,1,27,38,1,35,43,1,41,46,1,46,47,1,91,52,1,100,56,1,105,76,1,128,87,1,140,89,1,143,92,1,147,99,1,156,108,1,166,111,1,171,117,1,179,126,1,189,129,1,194,134,1,200,140,1,207,152,1,220,159,1,228,161,1,231,166,1,237,172,3,8,173,3,11,184,3,23,185,3,25,189,3,30,195,3,37,199,3,42,206,0,8,213,0,16,229,0,33,230,0,35,244,0,50,249,0,56,253,0,61,277,0,86,287,0,97],reflect:{structs:{Frame:Ie,Globals:je,Surface:Xe,SkinDQ:Xc,PianistU:Zc,VIn:Jc,VOut:Qc},bindings:{frame:{name:"frame",group:0,binding:0,kind:"uniform",type:"Frame",struct:"Frame"},G:{name:"G",group:1,binding:0,kind:"uniform",type:"Globals",struct:"Globals"},HU:{name:"HU",group:2,binding:1,kind:"uniform",type:"PianistU",struct:"PianistU"},DQ:{name:"DQ",group:2,binding:0,kind:"storage",type:"array<vec4f,0>",elem:"vec4f",access:"read"},shadowMap:{name:"shadowMap",group:1,binding:1,kind:"texture",type:"texture_depth_2d",texture:{dim:"2d",sample:"depth",multisampled:!1}},samp_linear:{name:"samp_linear",group:0,binding:2,kind:"sampler",type:"sampler"},samp_repeat:{name:"samp_repeat",group:0,binding:3,kind:"sampler",type:"sampler"},samp_nearest:{name:"samp_nearest",group:0,binding:4,kind:"sampler",type:"sampler"},samp_shadow:{name:"samp_shadow",group:0,binding:5,kind:"samplerComparison",type:"sampler_comparison"}},entries:[{name:"vs",stage:"vertex",resources:["DQ","HU","frame"],overrides:[]},{name:"vsShadow",stage:"vertex",resources:["DQ","HU","frame"],overrides:[]},{name:"fs",stage:"fragment",resources:["frame","HU","G","shadowMap","samp_shadow"],overrides:[],targets:1,targetLocations:[0]}],overrides:{}}}),fl="/portalverse/assets/pianist-D_tewp5U.dnc",pl={arrayStride:Do,attributes:[{shaderLocation:0,offset:0,format:"uint16x4"},{shaderLocation:1,offset:8,format:"snorm8x4"},{shaderLocation:2,offset:12,format:"snorm8x4"},{shaderLocation:3,offset:16,format:"uint8x4"},{shaderLocation:4,offset:20,format:"unorm8x4"}]},Rn=160,dl={mode:"idle",target:[0,0,0],intensity:0,t:0},ul={1:[.62,.56,.46,.25],2:[.02,.09,.06,.6],3:[.09,.045,.028,.3],4:[.03,.06,.05,.55],7:[.32,.06,.03,.2],12:[.75,.55,.2,.4],13:[.6,.08,.04,.3],14:[.12,.08,.05,.1]};function ml(r){const t=[0,1,1,2,2,3,4,4,5,5,6,6];return Math.floor(r/12)*7+t[r%12]-12}const wl=r=>[1,3,6,8,10].includes(r%12);function bl(r){if(r<21||r>108)return null;const t=ml(r);return wl(r)?[J.x+Ei+t*Bi,J.keyTop+.0125,J.z-.115]:[J.x+Ei+(t+.5)*Bi,J.keyTop,J.z-.045]}class fn{constructor(t,e){this.kit=t,this.asset=e,this.rig=new _0(e);const s=[0,1,0];this.playable=Vc({axes:{along:[1,0,0],toward:[0,0,1],up:s},facing:[0,0,-1],seat:[Ot.x,Ot.top,Ot.z],keyboard:[J.x,J.keyTop,J.z-.07],pedalTop:[J.x+.07,.085,J.z-.2],look:[J.x,J.rimTop+.2,J.z-.34],touch:bl},{state:this.keyState,pedalState:this.pedal});const i=e.header.hand;i&&this.pianist.forHand(i.len),this.pianist.sit(this.playable,this.playable.seat.pelvis,this.playable.seat.yaw),this.pianist.w=1,this.pianist.state="seated",this.pianist.playScore(Oi,{clock:()=>this.song}),this.count=e.idx.length,this.vb=t.device.createBuffer({label:"hall.pianist.vb",size:e.verts.byteLength,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST}),t.device.queue.writeBuffer(this.vb,0,e.verts),this.ib=t.storage({label:"hall.pianist.ib",size:e.idx.byteLength,usage:["index","copy-dst"]}),this.ib.write(e.idx),this.dq=t.storage({label:"hall.pianist.dq",size:Rn*8*4,usage:["storage","copy-dst"]}),this.u=t.uniforms(Vn.structs.PianistU,"hall.pianist.u");const n=e.header,o=[];for(let a=0;a<16;a++){const h=n.pal?.[a]??[.5,.5,.5,0];o.push(ul[a]??[h[0],h[1],h[2],h[3]??0])}this.u.set({pal:o,qmin:[n.qmin[0],n.qmin[1],n.qmin[2],0],qmax:[n.qmax[0],n.qmax[1],n.qmax[2],0]})}asset;rig;pianist=new jc;playable;keyState=new Float32Array(88);down=new Float32Array(128);pedal={sustain:!1};dq;u;vb;ib;count;time=0;song=0;static async load(t){try{const[e]=await Promise.all([fetch(fl).then(i=>{if(!i.ok)throw new Error(`pianist: ${i.status}`);return i.arrayBuffer()}),(async()=>{_0.bodyKit??=await Ia(()=>import("./solve-B_xRagw0.js"),__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11]))})()]),s=await q1(e,"pianist",Rn);return new fn(t,s)}catch(e){return console.warn("[resonance-hall] the pianist did not load",e),null}}draw(t,e,s,i=!1){const n={vertexBuffers:[{layout:pl,buffer:new Es(()=>this.vb)}],indices:{buffer:this.ib,format:"uint32"},count:this.count,cull:"none"};i?t.draw(Vn,{...n,label:"hall.pianist.shadow",vertex:"vsShadow",fragment:null,bind:{G:e,DQ:this.dq,HU:this.u}}):t.draw(Vn,{...n,label:"hall.pianist",bind:{G:e,shadowMap:s,DQ:this.dq,HU:this.u},phase:"opaque"})}update(t,e,s){this.time+=t,this.song=e,Xa(e+t,this.down);for(let m=21;m<=108;m++)this.keyState[m-21]=this.down[m];this.pedal.sustain=Za(e);const i=this.pianist,n=i.update(t,e),o=e/Ja,a=Math.sin(Math.PI*o/8),h={bounce:0,sway:0,twist:.03*Math.sin(Math.PI*o/4),rock:.05*a,roll:.02*Math.sin(Math.PI*o/2),nod:.12*Math.max(0,Math.cos(Math.PI*o*.5))**6,tilt:.04*a};n&&(s&&(n.look=s),n.lean=.22+.05*a);const c=this.rig;c.breath={v:.5+.5*Math.sin(this.time*1.3),k:.6},c.pedal=this.pedal.sustain?1:0;const f=i.body(),l=f?.pos??this.playable.stand,p=f?.yaw??this.playable.seat.yaw;c.update({dt:t,time:this.time,pos:l,yaw:p,vel:[0,0,0],speed:0,running:!1,onGround:!0,wade:0,landImpact:0,pose:dl,look:n?.look??s,wind:[0,0,0],ground:()=>0,seat:n,groove:h});const d=[0,1].map(m=>["thumb3","index3","middle3","ring3","pinky3"].map(u=>c.jointTail(u+(m===0?"L":"R"))));i.feedback(d,t),this.dq.write(c.dq.subarray(0,Math.min(c.nBones,Rn)*8))}static get duration(){return Oi.duration}dispose(){this.vb.destroy(),this.kit.release(this.ib,this.dq)}}const nt={floor:0,plaster:1,stone:2,walnut:3,lacquer:4,brass:5,rug:6,window:7,soot:8,dial:9,flame:10,vault:11,iron:12,strings:13,velvet:14,logs:15,thermo:16,oak:17,books:18,wax:19,paper:20,lampShade:21},at=Jt.halfW,Tt=Jt.halfL,ae=r=>Jt.spring+(Jt.crown-Jt.spring)*Math.sqrt(Math.max(0,1-(r/at)**2));function Cn(r,t,e,s,i={}){const n=t.length;for(let a=0;a<n;a++){if(i.skipEdge?.(a))continue;const[h,c]=t[a],[f,l]=t[(a+1)%n];r.quad([h,e,c],[f,e,l],[f,s,l],[h,s,c],Math.hypot(f-h,l-c),s-e)}const o=jn(t.map(([a,h])=>[a,h]));for(const[a,h]of[[s,i.top!==!1],[e,i.bottom!==!1]]){if(!h)continue;const c=a===s?1:-1,f=t.map(([l,p])=>r.vertex([l,a,p],[0,c,0],[l,p]));for(let l=0;l<o.length;l+=3)c>0?r.tri(f[o[l]],f[o[l+2]],f[o[l+1]]):r.tri(f[o[l]],f[o[l+1]],f[o[l+2]])}}const Mt=(r,t,e,s)=>{r.mat=t,r.boxMinMax(e,s)},sn=(()=>{const r=J.caseW/2,t=[[-r,0],[r,0],[r,.52]],e=[[.7,.72],[.6,.95],[.46,1.22],[.34,1.5],[.27,1.72],[.22,1.88]];t.push(...e);for(let s=1;s<=8;s++){const i=s/8*Math.PI;t.push([-.26+.48*Math.cos(i),1.88+.24*Math.sin(i)])}return t})(),ds=([r,t])=>[J.x+r,J.z-t];function vl(r){const t=J.caseW/2,e=26*.0235,s=sn.map(ds);r.mat=nt.lacquer,Cn(r,[...s].reverse(),J.rimBottom,J.rimTop,{top:!1,skipEdge:c=>c===s.length-2});const i=sn.filter(([,c])=>c>.2).map(([c,f])=>ds([c*.93,f-.02]));i.unshift(ds([-t*.93,.3]),ds([t*.93,.3])),r.mat=nt.strings,Cn(r,i.reverse(),J.rimTop-.16,J.rimTop-.11,{bottom:!1}),Mt(r,nt.lacquer,[J.x-t,J.rimBottom,J.z-.3],[J.x+t,.705,J.z+.02]),Mt(r,nt.lacquer,[J.x-e-.004,.66,J.z+.02],[J.x+e+.004,.725,J.z+.045]);for(const c of[-1,1])Mt(r,nt.lacquer,[J.x+c*e+(c<0?-.13:.004),J.rimBottom,J.z-.32],[J.x+c*e+(c<0?-.004:.13),.8,J.z+.045]);Mt(r,nt.lacquer,[J.x-e,.7,J.z-.24],[J.x+e,.9,J.z-.16]),Mt(r,nt.brass,[J.x-.08,.86,J.z-.161],[J.x+.08,.875,J.z-.157]),sn.filter(([,c])=>c<=.46).map(ds),r.mat=nt.lacquer,Cn(r,[[J.x-t,J.z-.24],[J.x+t,J.z-.24],[J.x+t,J.z-.46],[J.x-t,J.z-.46]].reverse(),J.rimTop,J.rimTop+.018);const n=40*Math.PI/180,o=sn.filter(([,c])=>c>=.46);o.unshift([t,.46]),o.push([-t,.46]);const a=J.x-t,h=([c,f],l)=>{const p=c+t;return[a+p*Math.cos(n)-l*Math.sin(n),J.rimTop+.02+p*Math.sin(n)+l*Math.cos(n),J.z-f]};{const c=o.map(u=>h(u,.018)),f=o.map(u=>h(u,0)),l=jn(o.map(([u,w])=>[u,w])),p=(()=>{const u=Math.cos(n);return[-Math.sin(n),u,0]})(),d=c.map(u=>r.vertex(u,p,[u[0],u[2]])),m=f.map(u=>r.vertex(u,[-p[0],-p[1],0],[u[0],u[2]]));for(let u=0;u<l.length;u+=3)r.tri(d[l[u]],d[l[u+1]],d[l[u+2]]),r.tri(m[l[u]],m[l[u+2]],m[l[u+1]]);for(let u=0;u<o.length;u++){const w=(u+1)%o.length;r.quad(f[u],f[w],c[w],c[u])}}r.mat=nt.lacquer,r.tube([[J.x+t-.1,J.rimTop,J.z-1.05],h([t-.12,1.05],0)],.011,6),r.push().translate(J.x,J.rimTop+.16,J.z-.33).rotateX(-.26),r.mat=nt.lacquer,r.box(.86,.3,.018),r.mat=nt.paper,r.push().translate(0,.01,.0105).box(.5,.26,.002).pop(),r.pop(),r.mat=nt.brass,r.tube([[J.x+.42,J.rimTop+.05,J.z-.42],[J.x+.42,J.rimTop+.42,J.z-.44],[J.x+.33,J.rimTop+.46,J.z-.38]],.009,6),r.mat=nt.lampShade,r.push().translate(J.x+.32,J.rimTop+.43,J.z-.36).rotateX(.6).cylinder(.035,.11,14,!1,.06).pop();for(const[c,f]of[[-.6,.14],[.6,.14],[-.28,1.76]]){const[l,p]=ds([c,f]);r.mat=nt.lacquer,r.push().translate(l,(J.rimBottom+.06)/2,p).cylinder(.055,J.rimBottom-.06,12,!0,.075).pop(),r.mat=nt.brass,r.push().translate(l,.035,p).cylinder(.04,.07,10).pop()}r.mat=nt.lacquer,Mt(r,nt.lacquer,[J.x-.1,.1,J.z-.4],[J.x+.1,J.rimBottom,J.z-.34]),Mt(r,nt.lacquer,[J.x-.16,.05,J.z-.42],[J.x+.16,.11,J.z-.3]);for(const c of[-1,0,1])Mt(r,nt.brass,[J.x+c*.07-.022,.07,J.z-.31],[J.x+c*.07+.022,.085,J.z-.17]);Mt(r,nt.velvet,[Ot.x-Ot.w/2,Ot.top-.07,Ot.z-Ot.d/2],[Ot.x+Ot.w/2,Ot.top,Ot.z+Ot.d/2]),Mt(r,nt.walnut,[Ot.x-Ot.w/2-.01,Ot.top-.13,Ot.z-Ot.d/2-.01],[Ot.x+Ot.w/2+.01,Ot.top-.07,Ot.z+Ot.d/2+.01]);for(const c of[-1,1])for(const f of[-1,1])Mt(r,nt.walnut,[Ot.x+c*(Ot.w/2-.05)-.025,0,Ot.z+f*(Ot.d/2-.05)-.025],[Ot.x+c*(Ot.w/2-.05)+.025,Ot.top-.13,Ot.z+f*(Ot.d/2-.05)+.025])}function Gn(r,t,e,s,i,n,o,a=.32){const c=7*o,f=i/c;for(let p=0;p<c;p++){const d=(p%7)**2%7/7*a,m=-i/2+p*f,u=m+f,w=a-d,[v,F]=e==="z"?[[t[0],t[1],t[2]+m],[t[0]+s*w,t[1]+n,t[2]+u]]:[[t[0]+m,t[1],t[2]],[t[0]+u,t[1]+n,t[2]+s*w]];w>.005&&Mt(r,nt.oak,[Math.min(v[0],F[0]),v[1],Math.min(v[2],F[2])],[Math.max(v[0],F[0]),F[1],Math.max(v[2],F[2])]);const z=u-.006,T=u+.006,[k,L]=e==="z"?[[t[0],t[1],t[2]+z],[t[0]+s*a,t[1]+n,t[2]+T]]:[[t[0]+z,t[1],t[2]],[t[0]+T,t[1]+n,t[2]+s*a]];p<c-1&&Mt(r,nt.walnut,[Math.min(k[0],L[0]),k[1],Math.min(k[2],L[2])],[Math.max(k[0],L[0]),L[1],Math.max(k[2],L[2])])}const l=.05;e==="z"?(Mt(r,nt.walnut,[Math.min(t[0],t[0]+s*(a+.02)),t[1]-l,t[2]-i/2-l],[Math.max(t[0],t[0]+s*(a+.02)),t[1],t[2]+i/2+l]),Mt(r,nt.walnut,[Math.min(t[0],t[0]+s*(a+.02)),t[1]+n,t[2]-i/2-l],[Math.max(t[0],t[0]+s*(a+.02)),t[1]+n+l,t[2]+i/2+l])):(Mt(r,nt.walnut,[t[0]-i/2-l,t[1]-l,Math.min(t[2],t[2]+s*(a+.02))],[t[0]+i/2+l,t[1],Math.max(t[2],t[2]+s*(a+.02))]),Mt(r,nt.walnut,[t[0]-i/2-l,t[1]+n,Math.min(t[2],t[2]+s*(a+.02))],[t[0]+i/2+l,t[1]+n+l,Math.max(t[2],t[2]+s*(a+.02))]))}async function ko(r=async()=>{}){const t=new cr;t.mat=nt.floor,t.quad([-at,0,Tt],[at,0,Tt],[at,0,-Tt],[-at,0,-Tt],2*at,2*Tt),Mt(t,nt.stone,[it.front,0,it.z-2.3],[it.slab,.12,it.z+2.3]),Mt(t,nt.rug,[-6.2-3.6,0,2.6-4.2],[-6.2+3.6,.012,2.6+4.2]),await r();const e=1.1;t.mat=nt.plaster,t.quad([-at,0,-Tt],[-at,0,Tt],[-at,Jt.spring,Tt],[-at,Jt.spring,-Tt],2*Tt,Jt.spring),t.quad([at,0,Tt],[at,0,-Tt],[at,Jt.spring,-Tt],[at,Jt.spring,Tt],2*Tt,Jt.spring);const s=28;for(const l of[-Tt,Tt]){const p=l<0?1:-1;t.mat=nt.plaster,t.quad(p>0?[at,0,l]:[-at,0,l],p>0?[-at,0,l]:[at,0,l],p>0?[-at,Jt.spring,l]:[at,Jt.spring,l],p>0?[at,Jt.spring,l]:[-at,Jt.spring,l]);for(let d=0;d<s;d++){const m=-at+2*at*d/s,u=-at+2*at*(d+1)/s,w=[[m,Jt.spring,l],[u,Jt.spring,l],[u,ae(u),l],[m,ae(m),l]];p<0&&w.reverse(),t.mat=nt.vault,t.quad(w[0],w[1],w[2],w[3])}}for(const l of[-1,1])Mt(t,nt.walnut,[l*at-(l>0?.06:0),0,-Tt],[l*at+(l<0?.06:0),e,Tt]),Mt(t,nt.walnut,[l*at-(l>0?.08:0),e,-Tt],[l*at+(l<0?.08:0),e+.06,Tt]),Mt(t,nt.walnut,[l*at-(l>0?.32:0),Jt.spring-.3,-Tt],[l*at+(l<0?.32:0),Jt.spring,Tt]),Mt(t,nt.walnut,[-at,0,l*Tt-(l>0?.06:0)],[at,e,l*Tt+(l<0?.06:0)]),Mt(t,nt.walnut,[-at,Jt.spring-.3,l*Tt-(l>0?.32:0)],[at,Jt.spring,l*Tt+(l<0?.32:0)]);await r(),t.mat=nt.vault;for(let l=0;l<s;l++){const p=-at+2*at*l/s,d=-at+2*at*(l+1)/s;t.quad([d,ae(d),-Tt],[p,ae(p),-Tt],[p,ae(p),Tt],[d,ae(d),Tt],d-p,2*Tt)}const i=[-33.75,-20.25,-6.75,6.75,20.25,33.75];for(const l of i){const p=[];for(let d=0;d<=32;d++){const m=-at+.2+(2*at-.4)*d/32;p.push([m,ae(m)-.12,l])}t.mat=nt.walnut,t.tube(p,.2,8);for(const d of[-1,1])d<0&&Math.abs(l-it.z)<4||Mt(t,nt.walnut,[d*at-(d>0?.24:0),0,l-.3],[d*at+(d<0?.24:0),Jt.spring,l+.3])}await r();for(const l of i)for(const p of[-1,1]){const d=p*(at-.45);t.mat=nt.brass,t.tube([[p*(at-.24),3.1,l],[p*(at-.36),3.2,l],d===0?[0,0,0]:[d,3.36,l]],.018,6),t.push().translate(d,3.38,l).cylinder(.05,.03,12).pop(),t.mat=nt.wax,t.push().translate(d,3.48,l).cylinder(.02,.16,8).pop(),t.mat=nt.flame,t.push().translate(d,3.6,l).scale(1,2.2,1).sphere(.013,8,6).pop()}await r();const n=it.z-it.breastW/2,o=it.z+it.breastW/2,a=it.z-it.openW/2,h=it.z+it.openW/2,c=it.front-it.depth;t.mat=nt.stone,Mt(t,nt.stone,[-at,0,n],[it.front,ae(-at+.5),a]),Mt(t,nt.stone,[-at,0,h],[it.front,ae(-at+.5),o]),Mt(t,nt.stone,[-at,it.openH,a],[it.front,ae(-at+.5),h]),Mt(t,nt.soot,[c-.1,0,a],[c,it.openH,h]),Mt(t,nt.soot,[c,0,a-.1],[it.front,it.openH,a+.12]),Mt(t,nt.soot,[c,0,h-.12],[it.front,it.openH,h+.1]),Mt(t,nt.soot,[c,-.02,a],[it.front,.12,h]),Mt(t,nt.soot,[c,it.openH-.02,a],[it.front-.25,it.openH+.12,h]),Mt(t,nt.stone,[it.front,0,a-.42],[it.front+.14,it.openH+.4,a]),Mt(t,nt.stone,[it.front,0,h],[it.front+.14,it.openH+.4,h+.42]),Mt(t,nt.stone,[it.front,it.openH,a],[it.front+.14,it.openH+.4,h]),Mt(t,nt.walnut,[it.front,it.mantelY,a-.7],[it.front+.42,it.mantelY+.12,h+.7]),Mt(t,nt.walnut,[it.front,it.mantelY-.1,a-.62],[it.front+.3,it.mantelY,h+.62]);for(let l=1;l<=5;l++){const p=.16*l,d=[];for(let m=0;m<=48;m++){const u=m/48*Math.PI*2;d.push([it.front+.03,it.mantelY+1.5+p*Math.sin(u),it.z+p*Math.cos(u)])}t.mat=nt.brass,t.tube(d,.012+.003*(5-l),5,!0)}const f=(it.front+c)/2;t.mat=nt.logs,t.push().translate(f+.05,.32,it.z-.05).rotateX(Math.PI/2).rotateZ(.1).cylinder(.11,1.3,12).pop(),t.push().translate(f-.2,.36,it.z+.1).rotateX(Math.PI/2).rotateZ(-.15).cylinder(.12,1.25,12).pop(),t.push().translate(f-.06,.55,it.z).rotateX(Math.PI/2).rotateY(.5).cylinder(.085,.9,10).pop(),t.mat=nt.iron;for(const l of[-.5,.5])t.tube([[it.front+.05,.4,it.z+l],[it.front-.05,.2,it.z+l],[c+.15,.2,it.z+l]],.025,6),t.push().translate(it.front+.05,.45,it.z+l).sphere(.05,10,6).pop(),Mt(t,nt.iron,[it.front-.05,.12,it.z+l-.03],[it.front+.08,.2,it.z+l+.03]);for(const l of[-1.6,-1.25,1.25,1.6]){const p=.22+.06*Math.abs(Math.sin(l*3));t.mat=nt.brass,t.push().translate(it.front+.2,it.mantelY+.14,it.z+l).cylinder(.05,.04,12).pop(),t.mat=nt.wax,t.push().translate(it.front+.2,it.mantelY+.16+p/2,it.z+l).cylinder(.025,p,10).pop(),t.mat=nt.flame,t.push().translate(it.front+.2,it.mantelY+.16+p+.03,it.z+l).scale(1,2.2,1).sphere(.012,8,6).pop()}await r();for(const l of se.zs){const p=se.w/2;t.mat=nt.window,t.quad([at-.02,se.sill,l+p],[at-.02,se.sill,l-p],[at-.02,se.head,l-p],[at-.02,se.head,l+p]),Mt(t,nt.walnut,[at-.28,se.sill-.08,l-p-.12],[at,se.sill,l+p+.12]);for(const m of[-1,1])Mt(t,nt.walnut,[at-.14,se.sill,l+m*p-(m>0?0:.12)],[at,se.head-p,l+m*p+(m>0?.12:0)]);const d=[];for(let m=0;m<=24;m++){const u=m/24*Math.PI;d.push([at-.07,se.head-p+Math.sin(u)*(p+.06),l+Math.cos(u)*(p+.06)])}t.mat=nt.walnut,t.tube(d,.07,6)}await r();for(const l of[-27,-13.5,13.5,27])Gn(t,[-at,2,l],"z",1,2.1,2.2,3);for(const l of[-1,1])Gn(t,[-6.5,5,l*Tt],"x",-l,4.2,1.8,6,.28),Gn(t,[6.5,5,l*Tt],"x",-l,4.2,1.8,6,.28);await r();{const d=-at+.42;Mt(t,nt.walnut,[-at,0,-11.4],[d,.08,-7.3]),Mt(t,nt.walnut,[-at,3.6,-11.4-.05],[d+.05,3.72,-7.3+.05]);for(const m of[-11.4,-7.3])Mt(t,nt.walnut,[-at,0,m-.03],[d,3.6,m+.03]);for(let m=0;m<5;m++){const u=.08+m*.72;Mt(t,nt.walnut,[-at,u,-11.4],[d,u+.03,-7.3]),m<5&&Mt(t,nt.books,[-at+.05,u+.03,-11.4+.06],[d-.05-.04*(m*7%3),u+.03+.5+.08*(m*5%3),-7.3-.06])}}await r(),Mt(t,nt.walnut,[-at,0,3],[-11.25,Ye,5.2]),Mt(t,nt.walnut,[-at,Ye,2.95],[-11.2,Ye+.05,5.25]);for(const l of on){const p=Fo(Yn(l.note));t.mat=nt.brass,t.push().translate(l.x,Ye+.14,l.z).cylinder(Bs*.35,.18,12,!1,Bs*1.05).pop(),t.push().translate(l.x,Ye+.24+p,l.z).cylinder(Bs*1.12,.03,16,!1).pop(),t.push().translate(l.x,Ye+.24,l.z).cylinder(Bs*1.12,.03,16,!1).pop()}return await r(),t.mat=nt.walnut,t.push().translate(n0.x,0,n0.z).lathe([[.3,0],[.3,.06],[.2,.1],[.13,.2],[.11,.9],[.16,1],[.24,1.06],[.25,n0.height-.06]],20).pop(),t.mat=nt.brass,t.push().translate(n0.x,n0.height-.04,n0.z).rotateZ(-.6).cylinder(.26,.05,32,!0).pop(),t.mat=nt.dial,t.push().translate(n0.x,n0.height-.04,n0.z).rotateZ(-.6).translate(0,.027,0).cylinder(.23,.002,40,!0).pop(),t.mat=nt.thermo,t.push().translate(n0.x-.1,n0.height+.3,n0.z-.3).cylinder(.018,.62,12).pop(),t.mat=nt.brass,t.push().translate(n0.x-.1,n0.height-.03,n0.z-.3).sphere(.035,12,8).pop(),t.tube([[n0.x-.1,n0.height-.06,n0.z-.3],[n0.x-.03,n0.height-.06,n0.z-.2]],.012,6),await r(),vl(t),t}const nn=2048,_o={color:{srcFactor:"one",dstFactor:"one",operation:"add"},alpha:{srcFactor:"zero",dstFactor:"one",operation:"add"}},xl={color:{srcFactor:"one",dstFactor:"one-minus-src-alpha",operation:"add"},alpha:{srcFactor:"zero",dstFactor:"one",operation:"add"}},Hn=12,us=r=>Math.min(1,Math.max(0,r));class gl{layer;state=null;kit;G;shadowCam=new Va;scenePass;bloomPass;postPass;shadowPass;keysBuf;wavesBuf;waveData=new Float32Array(An*Hn);waveCount=0;cVis=5;pianist=null;bloomTex=null;bloomChain=null;bloomSize=[0,0];bloomVp=[0,0,1,1];lastTime=Number.NaN;flick=0;ready;constructor(t){this.layer=new Ra(t,{near:.05,frame:k=>this.frame(k)});const e=this.kit=this.layer.kit;this.G=e.uniforms(qn.structs.Globals,"hall.globals");const s=e.texture({label:"hall.shadow",format:"depth32float",size:[nn,nn],usage:["render","sample"]}),i=this.shadowCam;i.fovY=150*Math.PI/180,i.near=.08;const n=[is[0]-.05,is[1]+.25,is[2]];i.lookAt(n,[n[0]+1,n[1]-.05,n[2]]);const o=e.view(i,[nn,nn],"hall.fire");o.update(!0),this.G.set({shadowVP:i.viewProj});const a=e.pass({label:"hall.shadow",view:o,depth:{target:s,clear:0}}),h=e.storage({label:"hall.mesh.none",size:120}),c=e.storage({label:"hall.mesh.noidx",size:12,usage:["index","copy-dst"]}),f=new Es(()=>this.meshV??h),l={buffer:new Es(()=>this.meshI??c),format:"uint32"},p=()=>this.meshCount,d=()=>this.meshCount>0;a.draw(qn,{label:"hall.mesh.shadow",vertex:"vsShadow",fragment:null,indices:l,bind:{G:this.G,verts:f},count:p,enabled:d,cull:"none"}),this.shadowPass=a;const m=this.layer.target("scene","rgba16float"),u=e.pass({label:"hall.scene",color:[{target:m,clear:[0,0,0,1]}],depth:{target:this.layer.depth,clear:0},viewport:this.layer.viewport,phases:["opaque","glass","glow"]}),w={G:this.G,shadowMap:s};u.draw(qn,{label:"hall.mesh",indices:l,bind:{...w,verts:f},count:p,enabled:d,cull:"none",phase:"opaque",depthLayer:"base"}),this.keysBuf=e.storage({label:"hall.keys",size:352,usage:["storage","copy-dst"]}),u.draw(Er,{label:"hall.keys",bind:{...w,keys:this.keysBuf},count:36,instances:88,cull:"none",phase:"opaque",depthLayer:"detail",constants:{PX:J.x,PZ:J.z,KEY_TOP:J.keyTop}});const v=e.uniforms(Ri.structs.Pipes,"hall.pipes");v.set({at:on.map(k=>[k.x,k.z,Fo(Yn(k.note)),0])}),u.draw(Ri,{label:"hall.pipes",bind:{G:this.G,P:v},count:672*6,instances:on.length,cull:"none",depthWrite:!1,blend:xl,phase:"glass",constants:{PIPE_R:Bs,FOOT:Ye}}),u.draw(Vi,{label:"hall.flames",vertex:"vsFlames",fragment:"fsFlames",bind:{G:this.G},count:36,cull:"none",depthWrite:!1,blend:_o,phase:"glow"}),u.draw(Vi,{label:"hall.embers",vertex:"vsEmbers",fragment:"fsEmbers",bind:{G:this.G},count:6,instances:220,cull:"none",depthWrite:!1,blend:_o,phase:"glow"}),this.fitBloom(64,64);const F=new Es(()=>this.bloomTex.mip(0)),z=e.pass({label:"hall.bloom",color:[{target:F,clear:[0,0,0,1]}],viewport:()=>this.bloomVp});z.fullscreen(w1,{label:"hall.bloom.pre",bind:{G:this.G,sceneTex:m}}),this.wavesBuf=e.storage({label:"hall.waves",size:An*Hn*4,usage:["storage","copy-dst"]});const T=e.pass({label:"hall.post",color:[{target:this.layer.color,clear:!1}],viewport:this.layer.viewport});T.fullscreen(u1,{label:"hall.post",bind:{G:this.G,shadowMap:s,sceneTex:m,depthTex:this.layer.depth,bloomTex:new Es(()=>this.bloomTex),waves:this.wavesBuf}}),this.scenePass=u,this.bloomPass=z,this.postPass=T,this.passes={scene:u,shadow:a,lit:w},this.ready=(async()=>{await Promise.all([e.ready([a,u,z,T]),this.loadMesh()]),await this.bloomChain?.ready(),await this.loadPianist()})()}passes;async loadMesh(){const t=(await ko(As)).data({separateCoplanar:!1});await As();let e=await new Promise(o=>{const a=new Worker(new URL("/portalverse/assets/coplanar.worker-BB93igMN.js",import.meta.url),{type:"module"});a.onmessage=h=>{a.terminate(),o(h.data)},a.onerror=h=>{console.warn("[resonance-hall] the coplanar worker failed",h.message),a.terminate(),o(null)},a.postMessage({vertices:t.vertices,indices:t.indices.buffer},[t.vertices,t.indices.buffer])});if(!e){const o=(await ko(As)).data({separateCoplanar:!1});e={vertices:o.vertices,indices:o.indices.buffer}}const s=this.kit,i=s.storage({label:"hall.mesh.verts",size:e.vertices.byteLength,usage:["storage","copy-dst"]}),n=s.storage({label:"hall.mesh.idx",size:e.indices.byteLength,usage:["index","copy-dst"]});for(const[o,a]of[[i,e.vertices],[n,e.indices]])for(let h=0;h<a.byteLength;h+=1<<20)o.write(new Uint8Array(a,h,Math.min(1<<20,a.byteLength-h)),h),await As();this.meshV=i,this.meshI=n,this.meshCount=e.indices.byteLength/4}meshV=null;meshI=null;meshCount=0;async loadPianist(){const t=await fn.load(this.kit);if(!t)return;await As();const{scene:e,shadow:s,lit:i}=this.passes;t.draw(e,i.G,i.shadowMap),t.draw(s,i.G,i.shadowMap,!0),await this.kit.ready([e,s]),this.pianist=t}fitBloom(t,e){const s=Math.max(16,Math.ceil(t/2)),i=Math.max(16,Math.ceil(e/2));if(this.bloomTex&&s<=this.bloomSize[0]&&i<=this.bloomSize[1])return;const n=Math.max(s,this.bloomSize[0]),o=Math.max(i,this.bloomSize[1]),a=this.bloomTex,h=this.bloomChain;this.bloomTex=this.kit.texture({label:"hall.bloom",format:"rgba16float",size:[n,o],mips:"full",usage:["render","sample"]}),this.bloomChain=new ar(this.kit,this.bloomTex),this.bloomSize=[n,o],a&&setTimeout(()=>{h?.dispose(),this.kit.release(a)},500)}frameWork(t,e){const s=[],i=e?.air??{temperature:20,humidity:45},n=t.time;this.flick+=(Math.random()-.5)*.3-this.flick*.15;const o=us(.55+.18*Math.sin(n*7.3)+.12*Math.sin(n*13.1+1.3)+.1*Math.sin(n*2.1)+this.flick),a=e?.fire??.9,h=5.5*Math.pow(a,1.15)*(.85+.3*o),c=us((i.temperature-Di)/(Qa-Di)),f=tr(i);if(this.G.set({fire:[is[0],is[1],is[2],a],fireColor:[1*h,.43*h,.13*h,o],moonDir:[Sn[0],Sn[1],Sn[2],us((6-i.temperature)/20)],moonColor:[.2,.27,.42,n],ambient:[.024,.024,.03,c],source:[Fn[0],Fn[1],Fn[2],0],heat:[.35+1.4*Math.pow(c,1.4)*a,.016+.018*c,us(-i.temperature/15),(c-.45)*1.4],pipes:[...on.map(p=>er(Yn(p.note),i)),.75],dial:[c,c,0,0]}),e){const p=Math.max(0,i.temperature+5)*.35,d=sr(i)*p/nr,m=f/e.slow,u=e.time,w=[];let v=0;const F=this.waveData;F.fill(0);for(let z=e.waves.length-1;z>=0&&v<An;z--){const T=e.waves[z],k=u-T.t0;if(k<0){w.push(T);continue}const _=m*k/f,b=or(_,f,d),W=f/T.freq,P=(1-us((u-T.release)/.8))*us(k/.05),y=ir(T.freq,i)*Math.LN10/20*e.distance,M=T.amp*P;if(b.radius>90||M<.01||M*Math.exp(-y*b.radius)/(1+.3*b.radius)<.002)continue;w.push(T);const g=v*Hn;F[g]=T.src[0],F[g+1]=T.src[1]+b.lift,F[g+2]=T.src[2],F[g+3]=b.radius,F[g+4]=W,F[g+5]=T.amp,F[g+6]=T.hue,F[g+7]=y,F[g+8]=Math.min(.16,Math.max(.025,W*.05)),F[g+9]=P,v++}w.reverse(),e.waves.splice(0,e.waves.length,...w),this.waveCount=v,this.wavesBuf.write(F),this.cVis=m,this.G.set({listener:e.listener?[e.listener[0],e.listener[1],e.listener[2],e.paths?1:0]:[0,0,0,0]})}else this.waveCount=0,this.G.set({listener:[0,0,0,0]});const l=this.pianist;return l?(l.update(Math.min(t.dt,1/20),e?.score??n%fn.duration,e?.listener&&Math.hypot(e.listener[0]-J.x,e.listener[2]-J.z)<4.5&&e.time%11<2.6?e.listener:null),this.keysBuf.write(l.keyState),s.push(this.shadowPass)):Number.isNaN(this.lastTime)&&s.push(this.shadowPass),s}frame(t){const e=t.time!==this.lastTime;this.fitBloom(t.width,t.height);const[s,i,n,o]=t.viewport;this.bloomVp=[Math.floor(s/2),Math.floor(i/2),Math.max(1,Math.ceil(n/2)),Math.max(1,Math.ceil(o/2))];const a=this.state,h=e?this.frameWork(t,a):[];this.lastTime=t.time;const c=t.mode==="active";return this.G.set({vp:[s,i,n,o],quality:[c?18:6,this.waveCount>0?1:0,0,.55],waves:[this.waveCount,this.cVis,c&&(a?.reflections??!1)?1:0,c?3:2]}),[...h,this.scenePass,this.bloomPass,this.bloomChain,this.postPass]}}const zo=new WeakMap;function yl(r){let t=zo.get(r.device);return t||(t=new gl(r),zo.set(r.device,t)),t}const Vl=Object.freeze(Object.defineProperty({__proto__:null,hallRenderer:yl},Symbol.toStringTag,{value:"Module"}));export{Se as J,Ol as S,Nl as a,Dl as d,T1 as f,El as h,Bl as k,Vl as r};
