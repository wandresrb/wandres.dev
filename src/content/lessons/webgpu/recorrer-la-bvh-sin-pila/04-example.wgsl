fn invSegura(d: vec3<f32>) -> vec3<f32> {
  // Sustituye una componente exactamente cero por 1e-20 conservando su signo.
  // El inverso, 1e20, es finito, y 0 * 1e20 sigue siendo 0: no hay NaN posible.
  let signo = select(vec3<f32>(1.0), vec3<f32>(-1.0), d < vec3<f32>(0.0));
  return vec3<f32>(1.0) / (signo * max(abs(d), vec3<f32>(1e-20)));
}
