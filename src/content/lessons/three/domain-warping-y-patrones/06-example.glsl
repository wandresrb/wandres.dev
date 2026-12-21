vec3 madera( vec2 p, float t ) {
  // La distancia al eje del tronco, con una ligera excentricidad
  float radio = length( p * vec2( 1.0, 0.35 ) );

  // Los anillos: 14 por unidad, deformados por ruido de baja frecuencia
  float anillos = radio * 14.0 + fbm( p * 1.6 ) * 2.5;

  // La parte fraccionaria da el perfil de cada anillo
  float g = fract( anillos );

  // Un anillo tiene un borde duro por dentro y una transicion larga por fuera
  float perfil = smoothstep( 0.0, 0.12, g ) * ( 1.0 - smoothstep( 0.2, 1.0, g ) );

  // La veta fina, de frecuencia mucho mas alta y muy anisotropa
  float veta = fbm( p * vec2( 60.0, 3.0 ) ) * 0.5 + 0.5;

  vec3 clara = vec3( 0.58, 0.39, 0.22 );
  vec3 oscura = vec3( 0.29, 0.17, 0.09 );

  vec3 c = mix( clara, oscura, perfil * 0.85 );
  c = mix( c, oscura, veta * 0.18 );
  return c;
}
