fn arrastreLineal(v: vec3f, c: f32) -> vec3f { return -v * c; }

fn arrastreCuadratico(v: vec3f, c: f32) -> vec3f {
  let m = length(v);
  if (m < 1e-5) { return vec3f(0.0); }     // evitar dividir por cero
  return -v * (c * m);
}
