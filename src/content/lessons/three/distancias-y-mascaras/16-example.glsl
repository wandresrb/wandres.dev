varying vec2 vUv;
uniform vec2 uResolucion;
uniform vec3 uColor;
uniform vec3 uFondo;

float sdCirculo( vec2 p, float r ) { return length( p ) - r; }

float sdCaja( vec2 p, vec2 b ) {
  vec2 d = abs( p ) - b;
  return length( max( d, 0.0 ) ) + min( max( d.x, d.y ), 0.0 );
}

float unirSuave( float a, float b, float k ) {
  float h = clamp( 0.5 + 0.5 * ( b - a ) / k, 0.0, 1.0 );
  return mix( b, a, h ) - k * h * ( 1.0 - h );
}

float campo( vec2 p ) {
  float caja = sdCaja( p, vec2( 0.22, 0.12 ) );
  float bola = sdCirculo( p - vec2( 0.26, 0.0 ), 0.13 );
  float agujero = sdCirculo( p, 0.06 );
  return max( unirSuave( caja, bola, 0.08 ), -agujero );
}

void main() {
  vec2 p = ( vUv - 0.5 ) * vec2( uResolucion.x / uResolucion.y, 1.0 );

  float d = campo( p );
  float w = max( fwidth( d ), 1e-5 );

  float relleno = 1.0 - smoothstep( -w, w, d );
  float contorno = 1.0 - smoothstep( 0.008 - w, 0.008 + w, abs( d ) );

  vec3 color = uFondo;
  color = mix( color, uColor, relleno );
  color = mix( color, vec3( 1.0 ), contorno * 0.8 );

  gl_FragColor = vec4( color, 1.0 );
}
