// 96 bytes: tres huecos de padding.
struct MaterialMal {
  rugosidad  : f32,          // 0
  colorBase  : vec4<f32>,    // 16  (12 bytes perdidos)
  metalico   : f32,          // 32
  emision    : vec3<f32>,    // 48  (12 bytes perdidos)
  oclusion   : f32,          // 60
  normalMul  : f32,          // 64
};                           // roundUp(16, 68) = 80

// 48 bytes: sin ningún hueco.
struct MaterialBien {
  colorBase  : vec4<f32>,    // 0
  emision    : vec3<f32>,    // 16
  rugosidad  : f32,          // 28
  metalico   : f32,          // 32
  oclusion   : f32,          // 36
  normalMul  : f32,          // 40
  _reserva   : f32,          // 44
};                           // 48
