@fragment
fn fs(entrada : Entrada) -> @location(0) vec4f {
  let muestra = textureSample(albedo, muestreo, entrada.uv);   // flujo uniforme
  if entrada.uv.x > 0.5 {
    return muestra;
  }
  return vec4f(0.0, 0.0, 0.0, 1.0);
}
