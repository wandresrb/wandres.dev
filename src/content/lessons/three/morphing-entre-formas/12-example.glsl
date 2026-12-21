attribute vec3 aDestino;
attribute float aRetardo;
uniform float uProgreso;   // de 0 a 1

void main() {
  // Cada vertice tarda 0.5 y empieza en un momento entre 0 y 0.5
  float t = clamp( ( uProgreso - aRetardo ) / 0.5, 0.0, 1.0 );
  t = t * t * ( 3.0 - 2.0 * t );      // suavizado

  vec3 p = mix( position, aDestino, t );
  gl_Position = projectionMatrix * modelViewMatrix * vec4( p, 1.0 );
}
