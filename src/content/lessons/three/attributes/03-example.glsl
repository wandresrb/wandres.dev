attribute float aSemilla;
uniform float uProgreso;

varying float vSemilla;

void main() {
  vSemilla = aSemilla;
  float empuje = aSemilla * uProgreso;
  vec3 desplazada = position + normal * empuje;
  gl_Position = projectionMatrix * modelViewMatrix * vec4( desplazada, 1.0 );
}
