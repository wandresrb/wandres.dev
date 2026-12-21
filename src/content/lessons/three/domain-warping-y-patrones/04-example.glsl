float warp2( vec2 p, out vec2 q, out vec2 r ) {
  q = vec2(
    fbm( p + vec2( 0.0, 0.0 ) ),
    fbm( p + vec2( 5.2, 1.3 ) )
  );

  r = vec2(
    fbm( p + 4.0 * q + vec2( 1.7, 9.2 ) ),
    fbm( p + 4.0 * q + vec2( 8.3, 2.8 ) )
  );

  return fbm( p + 4.0 * r );
}
