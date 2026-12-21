@group(0) @binding(0) var cielo : texture_cube<f32>;
@group(0) @binding(1) var smp   : sampler;

@fragment
fn fs(entrada : Interpolado) -> @location(0) vec4<f32> {
  // La dirección no hace falta normalizarla: solo importa su orientación.
  return textureSample(cielo, smp, entrada.direccion);
}
