// Transicion de un pixel de ancho, sea cual sea la escala en pantalla.
fn borde(valor : f32, umbral : f32) -> f32 {
  let w = fwidth(valor);
  return smoothstep(umbral - w, umbral + w, valor);
}
