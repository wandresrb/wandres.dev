struct Camara {
  modeloVista: mat4x4f,
  proyeccion:  mat4x4f,
}
@group(0) @binding(0) var<uniform> camara: Camara;

@vertex
fn vs(@location(0) local: vec3f) -> @builtin(position) vec4f {
  return camara.proyeccion * (camara.modeloVista * vec4f(local, 1.0));
}
