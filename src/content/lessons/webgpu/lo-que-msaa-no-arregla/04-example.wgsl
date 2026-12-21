// Cota inferior de rugosidad a partir de la variacion de la normal por pixel.
// Evita que un lobulo especular sea mas estrecho que un pixel.
fn rugosidadFiltrada(n: vec3f, rugosidadBase: f32) -> f32 {
  let dx = dpdx(n);
  let dy = dpdy(n);
  let variacion = max(dot(dx, dx), dot(dy, dy));
  let cota = sqrt(saturate(0.5 * variacion));
  return max(rugosidadBase, cota);
}
