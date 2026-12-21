@group(0) @binding(0) var<storage, read>       entrada: array<f32>;
@group(0) @binding(1) var<storage, read_write> salida:  array<f32>;

@compute @workgroup_size(64)
fn duplicar(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x;
  if (i >= arrayLength(&entrada)) { return; }
  salida[i] = entrada[i] * 2.0;
}
