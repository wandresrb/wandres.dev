@fragment
fn fs(entrada : Entrada) -> @location(0) vec4f {
  if entrada.uv.x > 0.5 {
    return textureSample(albedo, muestreo, entrada.uv);   // uniformidad de derivadas
  }
  return vec4f(0.0, 0.0, 0.0, 1.0);
}
