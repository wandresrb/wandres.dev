vec3 normalIngenua( vec3 p ) {
  const float e = 0.0005;
  return normalize( vec3(
    mapa( p + vec3( e, 0.0, 0.0 ) ) - mapa( p - vec3( e, 0.0, 0.0 ) ),
    mapa( p + vec3( 0.0, e, 0.0 ) ) - mapa( p - vec3( 0.0, e, 0.0 ) ),
    mapa( p + vec3( 0.0, 0.0, e ) ) - mapa( p - vec3( 0.0, 0.0, e ) )
  ) );
}
