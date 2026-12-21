float marchar( vec3 ro, vec3 rd ) {

  float t = 0.0;

  for ( int i = 0; i < MAX_STEPS; i++ ) {

    vec3 p = ro + rd * t;
    float d = mapa( p );

    // El umbral crece con la distancia recorrida: mantiene constante
    // el error medido en pixeles, no en unidades de mundo.
    if ( d < SURF_EPS * t ) break;
    if ( t > MAX_DIST ) break;

    t += d;

  }

  return t;

}
