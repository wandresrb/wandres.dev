float turbulencia( vec2 p ) {
  float valor = 0.0;
  float amplitud = 0.5;
  float suma = 0.0;
  for ( int i = 0; i < OCTAVAS; i ++ ) {
    valor += amplitud * abs( snoise( p ) );
    suma += amplitud;
    p *= 2.0;
    amplitud *= 0.5;
  }
  return valor / suma;
}
