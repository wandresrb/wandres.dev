@compute @workgroup_size(TAM)
fn main(@builtin(global_invocation_id) gid: vec3u,
        @builtin(local_invocation_index) li:  u32,
        @builtin(workgroup_id)           wid: vec3u,
        @builtin(num_workgroups)         nwg: vec3u) {

  // Fase secuencial: cada invocacion suma varios elementos con zancada
  // igual al total de invocaciones, para no perder coalescencia.
  let zancada = nwg.x * TAM;
  var acc = NEUTRO;
  var i = gid.x;
  loop {
    if (i >= params.conteo) { break; }
    acc = comb(acc, entrada[i]);
    i += zancada;
  }

  buf[li] = acc;
  workgroupBarrier();

  for (var s: u32 = TAM / 2u; s > 0u; s >>= 1u) {
    if (li < s) { buf[li] = comb(buf[li], buf[li + s]); }
    workgroupBarrier();
  }

  if (li == 0u) { parciales[wid.x] = buf[0]; }
}
