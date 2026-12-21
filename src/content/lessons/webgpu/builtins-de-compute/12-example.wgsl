var<workgroup> parciales : array<f32, 256>;

@compute @workgroup_size(256)
fn reducir(@builtin(global_invocation_id) gid : vec3u,
           @builtin(local_invocation_index) li : u32) {
  let n = arrayLength(&datos);

  // Carga con guardia: el elemento neutro para las invocaciones sobrantes.
  var v = 0.0;
  if (gid.x < n) { v = datos[gid.x]; }
  parciales[li] = v;

  workgroupBarrier();      // la alcanzan las 256, siempre

  var salto = 128u;
  while (salto > 0u) {
    if (li < salto) { parciales[li] = parciales[li] + parciales[li + salto]; }
    workgroupBarrier();    // fuera del if, tambien la alcanzan las 256
    salto = salto / 2u;
  }

  if (li == 0u) { salidas[gid.x / 256u] = parciales[0]; }
}
