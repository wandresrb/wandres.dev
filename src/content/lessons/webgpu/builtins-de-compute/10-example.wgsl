@compute @workgroup_size(256)
fn cs(@builtin(global_invocation_id) gid : vec3u) {
  if (gid.x >= arrayLength(&datos)) { return; }   // correcto SOLO si no hay barreras
  datos[gid.x] = sqrt(datos[gid.x]);
}
