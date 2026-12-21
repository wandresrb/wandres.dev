struct SalidaGBuffer {
  @location(0) albedo    : vec4f,
  @location(1) normal    : vec4f,
  @location(2) material  : vec4f,
  @location(3) velocidad : vec2f,
};

@fragment
fn fs(entrada : EntradaFS) -> SalidaGBuffer {
  var s : SalidaGBuffer;
  s.albedo    = vec4f(colorBase, 1.0);
  s.normal    = vec4f(normalize(entrada.normal) * 0.5 + 0.5, 0.0);
  s.material  = vec4f(rugosidad, metalico, oclusion, 0.0);
  s.velocidad = entrada.pantallaActual - entrada.pantallaAnterior;
  return s;
}
