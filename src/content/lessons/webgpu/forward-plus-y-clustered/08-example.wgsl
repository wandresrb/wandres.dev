struct Luz { posicionVista: vec4f, color: vec4f };   // w de posicionVista = radio

@group(0) @binding(2) var<storage, read>       luces:   array<Luz>;
@group(0) @binding(3) var<storage, read_write> rangos:  array<vec2u>;   // desplazamiento, cuenta
@group(0) @binding(4) var<storage, read_write> indices: array<u32>;
@group(0) @binding(5) var<storage, read_write> cursor:  atomic<u32>;

fn distanciaCuadradaAABB(p: vec3f, mn: vec3f, mx: vec3f) -> f32 {
  let q = clamp(p, mn, mx);
  let d = p - q;
  return dot(d, d);
}

@compute @workgroup_size(16, 9, 1)
fn asignarLuces(@builtin(global_invocation_id) gid: vec3u) {
  let idx  = gid.x + rejilla.dims.x * (gid.y + rejilla.dims.y * gid.z);
  let caja = cajas[idx];
  let n    = arrayLength(&luces);

  // Primera vuelta: contar, para reservar sitio de una sola vez
  var cuenta = 0u;
  for (var i = 0u; i < n; i = i + 1u) {
    let l = luces[i];
    if (distanciaCuadradaAABB(l.posicionVista.xyz, caja.minimo.xyz, caja.maximo.xyz)
        <= l.posicionVista.w * l.posicionVista.w) {
      cuenta = cuenta + 1u;
    }
  }

  let base = atomicAdd(&cursor, cuenta);

  // Segunda vuelta: escribir en el hueco reservado
  var k = 0u;
  for (var i = 0u; i < n && k < cuenta; i = i + 1u) {
    let l = luces[i];
    if (distanciaCuadradaAABB(l.posicionVista.xyz, caja.minimo.xyz, caja.maximo.xyz)
        <= l.posicionVista.w * l.posicionVista.w) {
      indices[base + k] = i;
      k = k + 1u;
    }
  }

  rangos[idx] = vec2u(base, cuenta);
}
