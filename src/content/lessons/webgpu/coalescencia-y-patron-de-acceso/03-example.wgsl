var<workgroup> parcial: array<f32, 64>;

// VERSION B: un workgroup por fila. Los 64 hilos recorren la fila en paralelo.
@compute @workgroup_size(64)
fn porFilaCooperativo(@builtin(workgroup_id) wid: vec3u,
                      @builtin(local_invocation_index) li: u32) {
  let fila = wid.x;
  var s = 0.0;
  var k = li;
  loop {
    if (k >= N) { break; }
    s = s + m[fila * N + k];       // hilos vecinos leen posiciones vecinas
    k = k + 64u;
  }
  parcial[li] = s;
  workgroupBarrier();

  // Reduccion en arbol dentro del grupo.
  var paso = 32u;
  loop {
    if (paso == 0u) { break; }
    if (li < paso) { parcial[li] = parcial[li] + parcial[li + paso]; }
    workgroupBarrier();
    paso = paso / 2u;
  }
  if (li == 0u) { sumas[fila] = parcial[0]; }
}
