// Tercer dispatch: usar el total sin que salga de la GPU.
@group(0) @binding(0) var<storage, read>       total: array<f32>;
@group(0) @binding(1) var<storage, read_write> datos: array<f32>;

@compute @workgroup_size(256)
fn normalizar(@builtin(global_invocation_id) gid: vec3u) {
  if (gid.x >= arrayLength(&datos)) { return; }
  let t = total[0];
  if (t != 0.0) { datos[gid.x] = datos[gid.x] / t; }
}
