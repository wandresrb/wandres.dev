float nubes( vec2 p, float t ) {
  vec2 desplazamiento = vec2( t * 0.02, 0.0 );

  vec2 q = vec2(
    fbm( p + desplazamiento ),
    fbm( p + desplazamiento + vec2( 5.2, 1.3 ) )
  );

  float n = fbm( p + 2.4 * q + desplazamiento * 0.5 );

  // De [-1, 1] a cobertura, con un umbral suave que controla cuanto cielo se ve
  float cobertura = 0.42;
  return smoothstep( cobertura, cobertura + 0.35, n * 0.5 + 0.5 );
}
