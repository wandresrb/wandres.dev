enable f16;

@group(0) @binding(0) var<storage, read_write> pesos: array<f16>;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x;
  if (i >= arrayLength(&pesos)) { return; }
  pesos[i] = pesos[i] * f16(0.5);
}
