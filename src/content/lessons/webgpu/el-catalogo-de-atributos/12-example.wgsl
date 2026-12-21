@must_use
fn normalizarSeguro(v : vec3f) -> vec3f {
  let l = length(v);
  return select(vec3f(0.0, 0.0, 1.0), v / l, l > 1e-6);
}
