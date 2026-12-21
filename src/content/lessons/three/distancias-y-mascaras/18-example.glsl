// Esto NO es una distancia exacta: escalar el espacio en dos ejes
// distintos rompe la metrica.
float sdElipseAproximada( vec2 p, vec2 r ) {
  return length( p / r ) - 1.0;    // cota, no distancia
}
