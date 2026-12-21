float smax( float a, float b, float k ) {
  return -smin( -a, -b, k );
}

float sResta( float a, float b, float k ) {
  return smax( a, -b, k );
}
