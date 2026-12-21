@compute @workgroup_size(256)
fn procesar(@builtin(global_invocation_id) gid : vec3u,
            @builtin(num_workgroups) ngr : vec3u) {
  let paso = ngr.x * 256u;                 // invocaciones totales
  let n = arrayLength(&datos);
  var i = gid.x;
  while (i < n) {
    datos[i] = datos[i] * 2.0;
    i = i + paso;
  }
}
