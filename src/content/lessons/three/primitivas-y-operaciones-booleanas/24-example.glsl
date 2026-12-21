float mapa( vec3 p ) {

  float suelo  = p.y + 1.0;
  float bola   = sdEsfera( p - vec3( 0.0, 0.0, 0.0 ), 0.7 );
  float bloque = sdCaja( p - vec3( 0.9, -0.4, 0.0 ), vec3( 0.45 ) ) - 0.05;
  float anillo = sdToro( p - vec3( -1.0, 0.1, 0.0 ), vec2( 0.5, 0.15 ) );

  float cuerpo = smin( bola, bloque, 0.35 );
  cuerpo = min( cuerpo, anillo );

  return min( cuerpo, suelo );

}
