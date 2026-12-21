@group(0) @binding(0) var<storage, read>       visible  : array<u32>;
@group(0) @binding(1) var<storage, read_write> indices  : array<u32>;
@group(0) @binding(2) var<storage, read_write> contador : atomic<u32>;

@compute @workgroup_size(64)
fn compactar(@builtin(global_invocation_id) gid : vec3<u32>) {
  let i = gid.x;
  if (i >= arrayLength(&visible)) {
    return;
  }
  if (visible[i] == 0u) {
    return;
  }
  // atomicAdd devuelve el valor ANTERIOR al incremento: ese es tu hueco.
  let hueco = atomicAdd(&contador, 1u);
  indices[hueco] = i;
}
