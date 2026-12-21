#include <morphtarget_pars_vertex>

void main() {
  vec3 transformed = position;
  #include <morphtarget_vertex>

  // A partir de aqui, transformed ya lleva el morphing aplicado
  gl_Position = projectionMatrix * modelViewMatrix * vec4( transformed, 1.0 );
}
