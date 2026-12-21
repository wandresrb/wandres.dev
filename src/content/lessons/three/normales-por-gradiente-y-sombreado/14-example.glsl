float oclusion( vec3 p, vec3 n ) {

  float ocl = 0.0;
  float sca = 1.0;

  for ( int i = 0; i < 5; i++ ) {

    float h = 0.01 + 0.12 * float( i ) / 4.0;
    float d = mapa( p + n * h );

    ocl += ( h - d ) * sca;
    sca *= 0.95;

  }

  return clamp( 1.0 - 3.0 * ocl, 0.0, 1.0 );

}
