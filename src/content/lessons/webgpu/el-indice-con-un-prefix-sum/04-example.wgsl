@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read>       celdaDe:  array<u32>;   // del conteo
@group(0) @binding(2) var<storage, read>       inicios:  array<u32>;   // del scan
@group(0) @binding(3) var<storage, read_write> cursor:   array<atomic<u32>>;
@group(0) @binding(4) var<storage, read_write> ordenado: array<u32>;   // indices

@compute @workgroup_size(64)
fn dispersar(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x;
  if (i >= p.conteo) { return; }

  let c = celdaDe[i];
  let rango = atomicAdd(&cursor[c], 1u);
  ordenado[inicios[c] + rango] = i;
}
