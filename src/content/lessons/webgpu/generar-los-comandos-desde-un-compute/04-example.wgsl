@group(0) @binding(0) var<storage, read>       objetos    : array<Objeto>;
@group(0) @binding(1) var<storage, read_write> contadores : array<atomic<u32>>;
@group(0) @binding(2) var<storage, read_write> compactada : array<u32>;
@group(0) @binding(3) var<uniform>             camara     : Camara;

@compute @workgroup_size(64)
fn seleccionar(@builtin(global_invocation_id) gid : vec3u) {
  let i = gid.x;
  if (i >= arrayLength(&objetos)) { return; }

  let obj = objetos[i];
  if (!visibleEnFrustum(obj.centro, obj.radio, camara)) { return; }

  // Reserva atomica: devuelve la posicion anterior y suma uno.
  let ranura = atomicAdd(&contadores[obj.lote], 1u);
  compactada[obj.lote * MAX_POR_LOTE + ranura] = i;
}
