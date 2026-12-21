// WGSL
struct SalidaVS {
  @builtin(position) clip  : vec4f,
  @location(0)       color : vec3f,
};

@vertex
fn vs(@location(0) posicion : vec3f, @location(1) color : vec3f) -> SalidaVS {
  var s : SalidaVS;
  s.clip  = camara.mvp * vec4f(posicion, 1.0);
  s.color = color;
  return s;
}
