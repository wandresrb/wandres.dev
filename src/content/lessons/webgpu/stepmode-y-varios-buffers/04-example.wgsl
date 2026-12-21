struct EntradaVS {
  @location(0) posicion : vec3f,
  @location(1) uv       : vec2f,
  @location(2) despl    : vec3f,     // por instancia
  @location(3) escala   : f32,       // por instancia
};

@vertex
fn vs(e : EntradaVS) -> SalidaVS {
  var s : SalidaVS;
  s.clip = camara.viewProj * vec4f(e.posicion * e.escala + e.despl, 1.0);
  s.uv = e.uv;
  return s;
}
