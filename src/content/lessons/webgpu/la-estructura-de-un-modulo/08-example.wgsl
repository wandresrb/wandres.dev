@fragment
fn fs() -> @location(0) vec4f {
  return vec4f(tono(0.3), 1.0);   // 'tono' se declara despues: es legal
}

fn tono(x : f32) -> vec3f {
  return vec3f(x, x * 0.5, 1.0 - x);
}
