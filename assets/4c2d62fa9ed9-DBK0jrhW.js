const n="@vertex fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> VOut { var _wo = _weft_orig_vs(vi, ii); _wo.pos = _weft_ibias(_wo.pos, ii); return _wo; }",e=`struct Frame {
  viewProj: mat4x4f,
  _p1: mat4x4f,
  proj: mat4x4f,
  invViewProj: mat4x4f,
  _p4: mat4x4f,
  _p5: mat4x4f,
  _p6: mat4x4f,
  camPos: vec3f, _p8: f32,
  camFwd: vec3f, _p10: f32,
  camRight: vec3f, near: f32,
  camUp: vec3f, _p14: u32,
  _p15: vec2f, invRes: vec2f,
  _p17: vec2f, _p18: f32, _p19: f32,
  _p20: vec4f,
  _p21: vec4f,
  viewProjRel: mat4x4f,
  invViewProjRel: mat4x4f,
  prevViewProjRel: mat4x4f,
  camLo: vec3f,
}`,f=`fn noise2(p: vec2f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2f(1.0, 0.0)), u.x), mix(hash12(i + vec2f(0.0, 1.0)), hash12(i + vec2f(1.0, 1.0)), u.x), u.y);
}`;export{n as _,e as a,f as b};
