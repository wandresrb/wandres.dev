/** acos y asin: el argumento se acota SIEMPRE, sin excepciones. */
fn anguloEntre(a: vec3f, b: vec3f) -> f32 {
  return acos(clamp(dot(a, b), -1.0, 1.0));
}

/** normalize: comprueba la longitud AL CUADRADO, que es una sola multiplicacion. */
fn normalizaSeguro(v: vec3f, porDefecto: vec3f) -> vec3f {
  let l2 = dot(v, v);
  return select(porDefecto, v * inverseSqrt(l2), l2 > 1e-16);
}

/** Division: el denominador nunca puede ser cero. Para denominadores no negativos. */
fn divideSeguro(numerador: f32, denominador: f32) -> f32 {
  return numerador / max(denominador, 1e-8);
}

/** Saturar antes de acumular. 65504 es el mayor finito de f16, el formato
 *  habitual de un buffer de acumulacion. */
fn saneaColor(c: vec3f) -> vec3f {
  let limpio = select(c, vec3f(0.0), c != c);      // c != c da vec3<bool>
  return clamp(limpio, vec3f(0.0), vec3f(65504.0));
}
