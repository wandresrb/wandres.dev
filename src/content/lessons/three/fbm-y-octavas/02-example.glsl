#define OCTAVAS 6

float fbm( vec2 p ) {
  float valor = 0.0;
  float amplitud = 0.5;
  float frecuencia = 1.0;
  float suma = 0.0;

  for ( int i = 0; i < OCTAVAS; i ++ ) {
    valor += amplitud * snoise( p * frecuencia );
    suma += amplitud;
    frecuencia *= 2.0;
    amplitud *= 0.5;
  }

  return valor / suma;
}
