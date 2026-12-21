@vertex
fn vsProfundidad(@location(0) p : vec3f) -> @invariant @builtin(position) vec4f {
  return camara.viewProj * modelo.matriz * vec4f(p, 1.0);
}
