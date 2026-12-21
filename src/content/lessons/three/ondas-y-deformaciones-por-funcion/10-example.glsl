uniform float uTiempo;
varying vec3 vPosicionLocal;

void main() {
  vec3 p = position;
  vec3 d = vec3( 0.0 );

  d += gerstner( position.xy, vec2(  1.0,  0.0 ), 8.0, 0.30, uTiempo );
  d += gerstner( position.xy, vec2(  0.6,  0.8 ), 4.7, 0.22, uTiempo );
  d += gerstner( position.xy, vec2( -0.7,  0.5 ), 2.3, 0.16, uTiempo );
  d += gerstner( position.xy, vec2(  0.2, -1.0 ), 1.1, 0.10, uTiempo );

  p += d;
  vPosicionLocal = p;

  gl_Position = projectionMatrix * modelViewMatrix * vec4( p, 1.0 );
}
