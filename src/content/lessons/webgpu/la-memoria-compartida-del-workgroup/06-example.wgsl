const TAM: u32 = 64u;
const R:   u32 = 4u;
const HALO: u32 = TAM + 2u * R;      // 72

@group(0) @binding(0) var<uniform> params: Params;   // params.conteo
@group(0) @binding(1) var<storage, read>       entrada: array<f32>;
@group(0) @binding(2) var<storage, read_write> salida:  array<f32>;

var<workgroup> tira: array<f32, HALO>;

fn leerSeguro(i: i32) -> f32 {
  // Repite el borde en vez de leer fuera: evita un escalon en la imagen.
  let n = i32(params.conteo);
  let c = clamp(i, 0, n - 1);
  return entrada[u32(c)];
}

@compute @workgroup_size(TAM)
fn desenfocar(@builtin(workgroup_id) wid: vec3u,
              @builtin(local_invocation_index) li: u32) {
  let base = i32(wid.x * TAM) - i32(R);

  // 64 invocaciones cargan 72 valores: cada una carga una, y las 8
  // primeras cargan una segunda. El bucle es uniforme, no diverge de grupo.
  var k = li;
  loop {
    if (k >= HALO) { break; }
    tira[k] = leerSeguro(base + i32(k));
    k += TAM;
  }
  workgroupBarrier();

  let i = wid.x * TAM + li;
  if (i < params.conteo) {
    var suma = 0.0;
    for (var d: u32 = 0u; d <= 2u * R; d = d + 1u) {
      suma = suma + tira[li + d];
    }
    salida[i] = suma / f32(2u * R + 1u);
  }
}
