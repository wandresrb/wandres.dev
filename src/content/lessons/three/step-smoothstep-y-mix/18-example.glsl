// Un pulso que sube y baja, util para animar cualquier cosa
float pulso( float t, float inicio, float fin ) {
  return smoothstep( inicio, ( inicio + fin ) * 0.5, t ) *
         ( 1.0 - smoothstep( ( inicio + fin ) * 0.5, fin, t ) );
}
