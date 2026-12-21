@compute @workgroup_size(64)
fn integrar(@builtin(global_invocation_id) id : vec3<u32>) {
  let i = id.x;
  if (i >= params.vivas) { return; }        // ocupación, no capacidad
  // ...
}
