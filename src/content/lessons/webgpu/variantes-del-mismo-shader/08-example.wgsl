override TAM : u32 = 256u;

var<workgroup> parciales : array<f32, TAM>;

@compute @workgroup_size(TAM)
fn reducir(@builtin(local_invocation_index) li : u32,
           @builtin(global_invocation_id) gid : vec3u) {
  var v = 0.0;
  if gid.x < arrayLength(&datos) { v = datos[gid.x]; }
  parciales[li] = v;
  workgroupBarrier();

  var salto = TAM / 2u;
  while salto > 0u {
    if li < salto { parciales[li] = parciales[li] + parciales[li + salto]; }
    workgroupBarrier();
    salto = salto / 2u;
  }

  if li == 0u { salidas[gid.x / TAM] = parciales[0]; }
}
