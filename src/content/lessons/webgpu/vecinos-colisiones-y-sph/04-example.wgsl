const R: f32 = 0.05;
const K_COLISION: f32 = 800.0;
const AMORTIGUACION: f32 = 6.0;

fn fuerzaColision(d: vec3f, dd: f32, vRel: vec3f) -> vec3f {
  let dist = sqrt(dd);
  let solape = 2.0 * R - dist;
  if (solape <= 0.0) { return vec3f(0.0); }

  let n = d / dist;                          // de mi hacia el vecino
  // Resorte: empuja separando, proporcional al solape.
  var f = -n * (K_COLISION * solape);
  // Amortiguacion: disipa la velocidad relativa a lo largo de la normal.
  f -= n * (AMORTIGUACION * dot(vRel, n));
  return f;
}
