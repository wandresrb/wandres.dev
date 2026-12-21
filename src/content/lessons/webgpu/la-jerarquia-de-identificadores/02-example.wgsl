@compute @workgroup_size(8, 8)
fn main(
  @builtin(workgroup_id)          wid: vec3u,
  @builtin(local_invocation_id)   lid: vec3u,
  @builtin(local_invocation_index) li: u32,
  @builtin(global_invocation_id)  gid: vec3u,
  @builtin(num_workgroups)        nwg: vec3u,
) {
  // ...
}
