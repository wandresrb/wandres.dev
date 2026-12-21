override CALIDAD : u32 = 1u;      // 0 baja, 1 media, 2 alta

fn numeroDeMuestras() -> u32 {
  var tabla = array<u32, 3>(4u, 9u, 16u);
  return tabla[CALIDAD];
}

@fragment
fn fs(e : EntradaFS) -> @location(0) vec4f {
  let n = numeroDeMuestras();
  var suma = vec3f(0.0);
  for (var i = 0u; i < n; i = i + 1u) {
    suma += muestrear(e.uv, i, n);
  }
  return vec4f(suma / f32(n), 1.0);
}
