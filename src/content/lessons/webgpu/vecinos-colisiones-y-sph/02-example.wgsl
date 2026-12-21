struct Params { conteo: u32, radio: f32 };
@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<uniform> g: Rejilla;
@group(0) @binding(2) var<storage, read> inicios: array<u32>;
@group(0) @binding(3) var<storage, read> parts:   array<Particula>;

// Recorre los vecinos de `pos` dentro del radio y acumula con `acc`.
fn vecinos(yo: u32, pos: vec3f) -> vec3f {
  let c0 = coordCelda(pos);
  let r2 = p.radio * p.radio;
  var acumulado = vec3f(0.0);

  for (var dz: i32 = -1; dz <= 1; dz = dz + 1) {
    for (var dy: i32 = -1; dy <= 1; dy = dy + 1) {
      for (var dx: i32 = -1; dx <= 1; dx = dx + 1) {
        let c = c0 + vec3i(dx, dy, dz);
        // Fuera del dominio: no hay celda, se salta.
        if (any(c < vec3i(0)) || any(c >= vec3i(g.dims))) { continue; }

        let ci  = indiceCelda(c);
        let ini = inicios[ci];
        let fin = inicios[ci + 1u];

        for (var k: u32 = ini; k < fin; k = k + 1u) {
          if (k == yo) { continue; }
          let d = parts[k].pos - pos;
          let dd = dot(d, d);
          if (dd >= r2 || dd < 1e-12) { continue; }
          acumulado += contribucion(d, dd, k);
        }
      }
    }
  }
  return acumulado;
}
