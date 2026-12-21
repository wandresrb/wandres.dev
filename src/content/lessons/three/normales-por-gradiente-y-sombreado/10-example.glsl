vec3 sombrear( vec3 p, vec3 n, vec3 rd ) {

  vec3 luzDir = normalize( vec3( 0.6, 0.8, 0.4 ) );

  float difuso = max( dot( n, luzDir ), 0.0 );
  float cielo  = 0.5 + 0.5 * n.y;                       // gradiente vertical
  float borde  = pow( 1.0 - max( dot( n, -rd ), 0.0 ), 3.0 );  // fresnel barato

  vec3 col = vec3( 0.75, 0.72, 0.70 ) * difuso;
  col += vec3( 0.10, 0.14, 0.22 ) * cielo;
  col += vec3( 0.30 ) * borde;

  return col;

}
