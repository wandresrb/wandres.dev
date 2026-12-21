@group(1) @binding(0) var capas : texture_2d_array<f32>;
@group(1) @binding(1) var smp   : sampler;

@fragment
fn fs(entrada : Interpolado) -> @location(0) vec4<f32> {
  // El índice de capa es un entero, no una coordenada normalizada.
  let indice = i32(entrada.material);
  return textureSample(capas, smp, entrada.uv, indice);
}
