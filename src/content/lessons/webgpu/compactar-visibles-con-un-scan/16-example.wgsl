@compute @workgroup_size(64)
fn dispersar(@builtin(global_invocation_id) gid : vec3<u32>) {
  let i = gid.x;
  if (i >= arrayLength(&visible)) {
    return;
  }
  if (visible[i] == 1u) {
    indices[prefijo[i]] = i;     // el hueco ya estaba decidido, sin atomicos
  }
}
