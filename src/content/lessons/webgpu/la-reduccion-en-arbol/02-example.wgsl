const TAM: u32 = 256u;

struct Params { conteo: u32 };
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read>       entrada: array<f32>;
@group(0) @binding(2) var<storage, read_write> parciales: array<f32>;

var<workgroup> buf: array<f32, TAM>;

@compute @workgroup_size(TAM)
fn main(@builtin(global_invocation_id) gid: vec3u,
        @builtin(local_invocation_index) li:  u32,
        @builtin(workgroup_id)           wid: vec3u) {

  // 1. Carga con relleno neutro: nadie sale por return, todos llegan
  //    a todas las barreras.
  var v = 0.0;                       // 0 es el neutro de la suma
  if (gid.x < params.conteo) { v = entrada[gid.x]; }
  buf[li] = v;
  workgroupBarrier();

  // 2. Arbol con direccionamiento secuencial.
  for (var s: u32 = TAM / 2u; s > 0u; s >>= 1u) {
    if (li < s) { buf[li] = buf[li] + buf[li + s]; }
    workgroupBarrier();
  }

  // 3. Una escritura por workgroup.
  if (li == 0u) { parciales[wid.x] = buf[0]; }
}
