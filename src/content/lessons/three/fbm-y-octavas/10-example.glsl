float fbmAntialias( vec2 p ) {
  float w = max( fwidth( p.x ), fwidth( p.y ) );   // tamano de un pixel en unidades de p
  float valor = 0.0;
  float amplitud = 0.5;
  float frecuencia = 1.0;
  float suma = 0.0;

  for ( int i = 0; i < OCTAVAS; i ++ ) {
    // Si el periodo de esta octava se acerca al tamano del pixel, la apagamos
    float atenuacion = 1.0 - smoothstep( 0.3, 0.9, w * frecuencia );
    valor += amplitud * snoise( p * frecuencia ) * atenuacion;
    suma += amplitud * atenuacion;
    frecuencia *= 2.0;
    amplitud *= 0.5;
  }

  return valor / max( suma, 1e-4 );
}
