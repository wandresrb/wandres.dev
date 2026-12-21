@fragment
fn fs(entrada : EntradaFS) -> @location(0) vec4f {
  let muestra = textureSample(albedo, muestreo, entrada.uv);
  if muestra.a < 0.5 { discard; }
  return muestra;
}
