struct Objeto {
  modelo : mat4x4<f32>,
  normal : mat4x4<f32>,
};
@group(2) @binding(0) var<uniform> objeto : Objeto;
