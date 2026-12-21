float cresta( vec2 p ) {
  float valor = 0.0;
  float amplitud = 0.5;
  float suma = 0.0;
  float peso = 1.0;

  for ( int i = 0; i < OCTAVAS; i ++ ) {
    float n = 1.0 - abs( snoise( p ) );
    n = n * n;
    n *= peso;                                   // las octavas altas solo
    peso = clamp( n * 2.0, 0.0, 1.0 );           // aparecen donde ya hay cresta

    valor += amplitud * n;
    suma += amplitud;
    p *= 2.0;
    amplitud *= 0.5;
  }

  return valor / suma;
}
