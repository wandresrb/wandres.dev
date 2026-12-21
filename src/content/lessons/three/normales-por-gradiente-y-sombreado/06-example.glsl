vec3 normal( vec3 p ) {

  const float e = 0.0005;
  const vec2 k = vec2( 1.0, -1.0 );

  return normalize(
    k.xyy * mapa( p + k.xyy * e ) +
    k.yyx * mapa( p + k.yyx * e ) +
    k.yxy * mapa( p + k.yxy * e ) +
    k.xxx * mapa( p + k.xxx * e )
  );

}
