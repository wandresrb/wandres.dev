attribute vec3 aDestino;
uniform float uProgreso;

void main() {
  vec3 p = mix( position, aDestino, uProgreso );
  gl_Position = projectionMatrix * modelViewMatrix * vec4( p, 1.0 );
}
