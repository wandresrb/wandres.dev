const wgsl = `
struct Camara {
  vista      : mat4x4<f32>,
  proyeccion : mat4x4<f32>,
  viewProj   : mat4x4<f32>,
  posicion   : vec3<f32>,
  tiempo     : f32,
};
@group(0) @binding(0) var<uniform> entrada : Camara;
@group(0) @binding(1) var<storage, read_write> salida : array<f32>;

@compute @workgroup_size(1)
fn main() {
  salida[0] = entrada.vista[0][0];
  salida[1] = entrada.proyeccion[0][0];
  salida[2] = entrada.viewProj[0][0];
  salida[3] = entrada.posicion.x;
  salida[4] = entrada.tiempo;
}`;
