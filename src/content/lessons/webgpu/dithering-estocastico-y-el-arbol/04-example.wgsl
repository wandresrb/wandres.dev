// Interleaved gradient noise. Estable en pantalla, sin repeticion visible.
fn ign(p: vec2f) -> f32 {
  return fract(52.9829189 * fract(0.06711056 * p.x + 0.00583715 * p.y));
}
