const EPS2: f32 = 0.25;      // radio de suavizado al cuadrado

fn atractor(pos: vec3f, centro: vec3f, fuerza: f32) -> vec3f {
  let d = centro - pos;
  let r2 = dot(d, d) + EPS2;             // nunca cero
  let inv = inverseSqrt(r2);             // 1/r
  // fuerza * d / r^3, expresado con inv para evitar divisiones
  return d * (fuerza * inv * inv * inv);
}
