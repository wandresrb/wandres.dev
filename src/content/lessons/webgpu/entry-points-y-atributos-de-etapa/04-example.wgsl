@vertex
fn vs(
  @location(0) posicion : vec3f,
  @location(1) uv       : vec2f,
  @builtin(instance_index) instancia : u32,
) -> @builtin(position) vec4f {
  return vec4f(posicion + vec3f(f32(instancia), 0.0, 0.0), 1.0);
}
