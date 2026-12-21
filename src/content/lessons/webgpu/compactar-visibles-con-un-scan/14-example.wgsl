@group(0) @binding(0) var<storage, read_write> prefijo        : array<u32>;
@group(0) @binding(1) var<storage, read>       desplazamientos : array<u32>;

@compute @workgroup_size(256)
fn sumarDesplazamiento(
  @builtin(global_invocation_id) gid : vec3<u32>,
  @builtin(workgroup_id)         wid : vec3<u32>,
) {
  let i = gid.x;
  if (i >= arrayLength(&prefijo)) {
    return;
  }
  prefijo[i] = prefijo[i] + desplazamientos[wid.x];
}
