@group(0) @binding(4) var lut    : texture_3d<f32>;
@group(0) @binding(5) var lutSmp : sampler;

fn gradar(color : vec3<f32>) -> vec3<f32> {
  // Corrección de medio texel: la tabla mapea [0,1] a los centros de los texels.
  let n = 32.0;
  let escala = (n - 1.0) / n;
  let sesgo  = 1.0 / (2.0 * n);
  let uvw = clamp(color, vec3<f32>(0.0), vec3<f32>(1.0)) * escala + sesgo;
  return textureSample(lut, lutSmp, uvw).rgb;
}
