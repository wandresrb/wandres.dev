vec3 normalizarSeguro( vec3 v ) {
  float l2 = dot( v, v );
  return l2 > 1e-12 ? v * inversesqrt( l2 ) : vec3( 0.0, 0.0, 1.0 );
}
