enable f16;

@group(0) @binding(0) var<storage, read>       pesos: array<f16>;
@group(0) @binding(1) var<storage, read_write> salida: array<f16>;

@compute @workgroup_size(64)
fn escalar(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x;
  if (i >= arrayLength(&pesos)) { return; }
  salida[i] = pesos[i] * 2.0h;
}
