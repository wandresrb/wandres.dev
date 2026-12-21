// La caja se guarda como centro y semiextensiones, no como min y max:
// asi el test sale sin ramas y la estructura se alinea sola a 16 bytes.
fn caja_fuera(plano : vec4<f32>, centro : vec3<f32>, extent : vec3<f32>) -> bool {
  // Radio efectivo de la caja proyectado sobre la normal del plano.
  // dot(n, centro + sign(n) * extent) = dot(n, centro) + dot(abs(n), extent)
  let r = dot(abs(plano.xyz), extent);
  return dot(plano.xyz, centro) + plano.w < -r;
}
