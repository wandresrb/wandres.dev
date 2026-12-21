vec2 gradiente( vec2 celda ) {
  float a = hash12( celda ) * 6.283185307179586;
  return vec2( cos( a ), sin( a ) );
}

float ruidoGradiente( vec2 p ) {
  vec2 i = floor( p );
  vec2 f = fract( p );

  // Quintica de Perlin: derivada Y segunda derivada nulas en los extremos
  vec2 u = f * f * f * ( f * ( f * 6.0 - 15.0 ) + 10.0 );

  float a = dot( gradiente( i + vec2( 0.0, 0.0 ) ), f - vec2( 0.0, 0.0 ) );
  float b = dot( gradiente( i + vec2( 1.0, 0.0 ) ), f - vec2( 1.0, 0.0 ) );
  float c = dot( gradiente( i + vec2( 0.0, 1.0 ) ), f - vec2( 0.0, 1.0 ) );
  float d = dot( gradiente( i + vec2( 1.0, 1.0 ) ), f - vec2( 1.0, 1.0 ) );

  return mix( mix( a, b, u.x ), mix( c, d, u.x ), u.y );
}
