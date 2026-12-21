// Devuelve true si la esfera esta enteramente en el lado exterior del plano.
fn esfera_fuera(plano : vec4<f32>, centro : vec3<f32>, radio : f32) -> bool {
  return dot(plano.xyz, centro) + plano.w < -radio;
}
