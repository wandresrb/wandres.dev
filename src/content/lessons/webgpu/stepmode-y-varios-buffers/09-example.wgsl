struct EntradaVS {
  @location(0) posicion : vec3f,
  @location(4) m0 : vec4f,
  @location(5) m1 : vec4f,
  @location(6) m2 : vec4f,
  @location(7) m3 : vec4f,
};

@vertex
fn vs(e : EntradaVS) -> @builtin(position) vec4f {
  let modelo = mat4x4f(e.m0, e.m1, e.m2, e.m3);
  return camara.viewProj * modelo * vec4f(e.posicion, 1.0);
}
