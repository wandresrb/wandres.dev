@compute @workgroup_size(64)
fn integrar(@builtin(global_invocation_id) id : vec3<u32>) {
  let i = id.x;
  if (i >= arrayLength(&particulas)) { return; }
  particulas[i].pos = particulas[i].pos + particulas[i].vel * sistema.dt;
}
