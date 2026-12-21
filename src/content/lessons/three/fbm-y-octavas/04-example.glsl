float fbmParametrico( vec2 p, float lacunaridad, float ganancia ) {
  float valor = 0.0;
  float amplitud = 0.5;
  float suma = 0.0;

  for ( int i = 0; i < OCTAVAS; i ++ ) {
    valor += amplitud * snoise( p );
    suma += amplitud;
    p *= lacunaridad;
    amplitud *= ganancia;
  }

  return valor / suma;
}
