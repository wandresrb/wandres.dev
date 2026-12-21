struct SalidaVS {
  @builtin(position) posicion : vec4f,
  @location(0)       color    : vec3f,
};

@vertex
fn vs(@builtin(vertex_index) indice : u32) -> SalidaVS {
  var puntos = array<vec2f, 3>(
    vec2f( 0.0,  0.5),
    vec2f(-0.5, -0.5),
    vec2f( 0.5, -0.5),
  );
  var colores = array<vec3f, 3>(
    vec3f(1.0, 0.0, 0.0),
    vec3f(0.0, 1.0, 0.0),
    vec3f(0.0, 0.0, 1.0),
  );

  var salida : SalidaVS;
  salida.posicion = vec4f(puntos[indice], 0.0, 1.0);
  salida.color    = colores[indice];
  return salida;
}

@fragment
fn fs(entrada : SalidaVS) -> @location(0) vec4f {
  return vec4f(entrada.color, 1.0);
}
