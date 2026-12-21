struct SalidaFS {
  @location(0) color : vec4f,
  @builtin(frag_depth) profundidad : f32,
};

@fragment
fn fs(entrada : EntradaFS) -> SalidaFS {
  var s : SalidaFS;
  s.color = vec4f(1.0);
  s.profundidad = calcularProfundidadDeLaEsferaImpostora(entrada);
  return s;
}
