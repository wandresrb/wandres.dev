override MAX_LUCES:   u32  = 8u;
override USA_SOMBRAS: bool = false;

@fragment
fn fs_pbr(entrada: Varyings) -> @location(0) vec4f {
  var acumulado = vec3f(0.0);
  let n = min(MAX_LUCES, escena.numLuces);

  for (var i = 0u; i < n; i = i + 1u) {
    var c = contribucion(luces[i], entrada);
    if (USA_SOMBRAS) { c = c * factorSombra(luces[i], entrada.posMundo); }
    acumulado = acumulado + c;
  }

  return vec4f(acumulado, 1.0);
}
