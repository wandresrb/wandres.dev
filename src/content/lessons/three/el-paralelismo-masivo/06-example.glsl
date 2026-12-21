// Normal geometrica del triangulo, sin usar el atributo normal
varying vec3 vMundo;
void main() {
  vec3 n = normalize( cross( dFdx( vMundo ), dFdy( vMundo ) ) );
  gl_FragColor = vec4( n * 0.5 + 0.5, 1.0 );
}
