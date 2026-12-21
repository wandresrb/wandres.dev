@group(0) @binding(0) var<storage, read>       datos:  array<f32>;
@group(0) @binding(1) var<storage, read_write> alarma: array<atomic<u32>, 2>;

@compute @workgroup_size(64)
fn contarNoFinitos(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x;
  if (i >= arrayLength(&datos)) { return; }

  let bits = bitcast<u32>(datos[i]);
  if ((bits & 0x7f800000u) == 0x7f800000u) {
    if ((bits & 0x007fffffu) != 0u) {
      atomicAdd(&alarma[0], 1u);   // NaN
    } else {
      atomicAdd(&alarma[1], 1u);   // infinito
    }
  }
}
