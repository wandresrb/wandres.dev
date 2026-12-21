@fragment
fn fs_pbr(entrada: Varyings) -> @location(0) vec4f {
  let n = normalize(entrada.normalMundo);
  let v = normalize(camara.posicion - entrada.posMundo);
  var acumulado = vec3f(0.0);

  for (var i = 0u; i < escena.numLuces; i = i + 1u) {
    acumulado = acumulado + contribucion(luces[i], entrada.posMundo, n, v);
  }

  return vec4f(acumulado, 1.0);
}
