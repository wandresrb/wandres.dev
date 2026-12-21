uniform float uTiempo;

#ifdef USAR_NIEBLA
  uniform vec3 uColorNiebla;
  uniform float uDensidadNiebla;
#endif

float fbm( vec2 p ) {
  float valor = 0.0;
  float amplitud = 0.5;
  for ( int i = 0; i < OCTAVAS; i ++ ) {
    valor += amplitud * ruido( p );
    p *= 2.0;
    amplitud *= 0.5;
  }
  return valor;
}
