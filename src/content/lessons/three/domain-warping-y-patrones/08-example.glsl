vec3 marmol( vec2 p ) {
  float turb = turbulencia( p * 2.5 );

  // El seno crea las bandas; la turbulencia las retuerce
  float v = sin( ( p.x + turb * 3.2 ) * 6.283185307179586 );

  // Elevar a una potencia alta afila las vetas y ensancha el fondo
  float veta = pow( abs( v ), 0.35 );

  vec3 fondo = vec3( 0.88, 0.87, 0.85 );
  vec3 linea = vec3( 0.18, 0.20, 0.24 );

  return mix( linea, fondo, veta );
}
