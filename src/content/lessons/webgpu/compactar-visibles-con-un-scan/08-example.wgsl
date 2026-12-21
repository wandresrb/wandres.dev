var<workgroup> localCont : atomic<u32>;
var<workgroup> baseGlobal : u32;

@compute @workgroup_size(64)
fn compactarAgregado(
  @builtin(global_invocation_id)  gid : vec3<u32>,
  @builtin(local_invocation_index) li : u32,
) {
  if (li == 0u) {
    atomicStore(&localCont, 0u);
  }
  workgroupBarrier();

  let i = gid.x;
  let pasa = i < arrayLength(&visible) && visible[i] == 1u;

  var localIdx = 0u;
  if (pasa) {
    localIdx = atomicAdd(&localCont, 1u);   // atomico en memoria compartida
  }
  workgroupBarrier();

  // Una sola operacion atomica global por workgroup en vez de una por invocacion.
  if (li == 0u) {
    baseGlobal = atomicAdd(&contador, atomicLoad(&localCont));
  }
  workgroupBarrier();

  if (pasa) {
    indices[baseGlobal + localIdx] = i;
  }
}
