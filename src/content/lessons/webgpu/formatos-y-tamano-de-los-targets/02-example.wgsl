@group(1) @binding(0) var mapaSombra : texture_depth_2d;
@group(1) @binding(1) var compSampler : sampler_comparison;

fn sombra(posLuz: vec3f) -> f32 {
  // Devuelve la fraccion de las muestras vecinas que pasan la comparacion,
  // interpolada por hardware: filtrado percentage-closer de cuatro muestras
  // al precio de una lectura.
  return textureSampleCompare(mapaSombra, compSampler, posLuz.xy, posLuz.z);
}
