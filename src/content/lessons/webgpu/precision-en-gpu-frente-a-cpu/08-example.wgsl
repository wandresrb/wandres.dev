struct SalidaVS {
  @invariant @builtin(position) posicion: vec4f,
  @location(0) uv: vec2f,
}

@vertex
fn vs(@location(0) local: vec3f, @location(1) uv: vec2f) -> SalidaVS {
  var salida: SalidaVS;
  salida.posicion = camara.proyeccion * (camara.modeloVista * vec4f(local, 1.0));
  salida.uv = uv;
  return salida;
}
