// k controla la dureza: valores altos, sombra dura; bajos, muy suave.
float sombraSuave( vec3 ro, vec3 rd, float tMin, float tMax, float k ) {

  float res = 1.0;
  float t = tMin;

  for ( int i = 0; i < 48; i++ ) {

    float h = mapa( ro + rd * t );
    res = min( res, k * h / t );

    t += clamp( h, 0.01, 0.2 );

    if ( res < 0.0001 || t > tMax ) break;

  }

  return clamp( res, 0.0, 1.0 );

}
