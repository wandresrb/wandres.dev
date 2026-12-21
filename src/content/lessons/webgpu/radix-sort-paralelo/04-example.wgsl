const WG:     u32 = 256u;
const CUBOS:  u32 = 16u;

struct Params { conteo: u32, bitBase: u32, numBloques: u32 };
@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read>       claves:  array<u32>;
@group(0) @binding(2) var<storage, read_write> conteos: array<u32>;

var<workgroup> local: array<atomic<u32>, CUBOS>;

@compute @workgroup_size(WG)
fn histograma(@builtin(global_invocation_id) gid: vec3u,
              @builtin(local_invocation_index) t: u32,
              @builtin(workgroup_id) wid: vec3u) {
  if (t < CUBOS) { atomicStore(&local[t], 0u); }
  workgroupBarrier();

  let i = gid.x;
  if (i < p.conteo) {
    let d = (claves[i] >> p.bitBase) & (CUBOS - 1u);
    atomicAdd(&local[d], 1u);
  }
  workgroupBarrier();

  if (t < CUBOS) {
    // Disposicion por digito: todos los bloques de un digito, contiguos.
    // Cada ranura la escribe una sola invocacion, asi que no es atomica.
    conteos[t * p.numBloques + wid.x] = atomicLoad(&local[t]);
  }
}
