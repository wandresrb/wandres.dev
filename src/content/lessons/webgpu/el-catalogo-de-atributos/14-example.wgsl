@fragment
@diagnostic(warning, derivative_uniformity)
fn fs(entrada : Entrada) -> @location(0) vec4f {
  // aqui el analisis de uniformidad avisa en lugar de fallar
  return vec4f(1.0);
}
