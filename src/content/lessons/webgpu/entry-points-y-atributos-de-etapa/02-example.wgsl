@vertex
fn vs(@location(0) posicion : vec3f) -> @builtin(position) vec4f {
  return vec4f(posicion, 1.0);
}

@fragment
fn fs() -> @location(0) vec4f {
  return vec4f(1.0, 0.5, 0.0, 1.0);
}

@compute @workgroup_size(64)
fn cs(@builtin(global_invocation_id) id : vec3u) {
  // ...
}
