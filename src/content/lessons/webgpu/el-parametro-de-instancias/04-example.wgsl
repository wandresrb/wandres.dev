@vertex
fn vs(
  @location(0) posLocal : vec3f,
  @builtin(instance_index) ii : u32,
) -> @builtin(position) vec4f {
  let inst = instancias[ii];
  return camara.viewProj * inst.modelo * vec4f(posLocal, 1.0);
}
