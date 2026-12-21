// Pinta el hash directamente. Deberia parecer television sin senal.
void main() {
  vec2 celda = floor( vUv * 400.0 );
  gl_FragColor = vec4( vec3( random( celda ) ), 1.0 );
}
