var<workgroup> tesela : array<f32, 64>;

// Legal en el lenguaje base: espacio workgroup, variable completa.
fn sumarTesela(p : ptr<workgroup, array<f32, 64>>) -> f32 {
  var t = 0.0;
  for (var i = 0u; i < 64u; i = i + 1u) { t = t + (*p)[i]; }
  return t;
}
