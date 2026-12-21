// El mix NO salva de esto: si k es negativo, sqrt(k) es NaN y NaN * 0.0 sigue siendo NaN
float k = 1.0 - eta * eta * ( 1.0 - ci * ci );
vec3 refractado = mix( vec3( 0.0 ), eta * I - ( eta * ci + sqrt( k ) ) * N, step( 0.0, k ) );

// Correcto: blindar el argumento antes
vec3 refractado = mix( vec3( 0.0 ),
  eta * I - ( eta * ci + sqrt( max( k, 0.0 ) ) ) * N,
  step( 0.0, k ) );
