vec3 normalAdelante( vec3 p ) {
  const float e = 0.0005;
  float d = mapa( p );
  return normalize( vec3(
    mapa( p + vec3( e, 0.0, 0.0 ) ) - d,
    mapa( p + vec3( 0.0, e, 0.0 ) ) - d,
    mapa( p + vec3( 0.0, 0.0, e ) ) - d
  ) );
}
