const TAM:  u32 = 256u;
const BINS: u32 = 256u;

@group(0) @binding(0) var<uniform> params: Params;                  // params.conteo
@group(0) @binding(1) var<storage, read> datos: array<u32>;
@group(0) @binding(2) var<storage, read_write> histo: array<atomic<u32>, BINS>;

var<workgroup> local: array<atomic<u32>, BINS>;

@compute @workgroup_size(TAM)
fn main(@builtin(global_invocation_id) gid: vec3u,
        @builtin(local_invocation_index) li: u32,
        @builtin(num_workgroups) nwg: vec3u) {

  // La memoria workgroup arranca a cero, pero lo dejamos explicito:
  // si este kernel se reutilizara en un bucle, haria falta igualmente.
  var b = li;
  loop {
    if (b >= BINS) { break; }
    atomicStore(&local[b], 0u);
    b += TAM;
  }
  workgroupBarrier();

  // Acumular en memoria compartida, con zancada para no perder coalescencia.
  let zancada = nwg.x * TAM;
  var i = gid.x;
  loop {
    if (i >= params.conteo) { break; }
    atomicAdd(&local[datos[i] & (BINS - 1u)], 1u);
    i += zancada;
  }
  workgroupBarrier();

  // Una sola aportacion global por bin y por workgroup.
  b = li;
  loop {
    if (b >= BINS) { break; }
    let c = atomicLoad(&local[b]);
    if (c > 0u) { atomicAdd(&histo[b], c); }
    b += TAM;
  }
}
