uniform float uTiempo;
varying vec2 vUv;

void main() {
  // El factor de escala controla el tamano de los rasgos.
  // El desplazamiento evita evaluar en coordenadas redondas.
  float n = snoise( vUv * 6.0 + vec2( 13.7, 7.3 ) + uTiempo * 0.15 );

  // snoise devuelve aproximadamente [-1, 1]. A [0, 1]:
  float t = n * 0.5 + 0.5;

  gl_FragColor = vec4( vec3( t ), 1.0 );
}
