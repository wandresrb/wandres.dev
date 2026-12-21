// Devuelve el desplazamiento completo, con las dos primeras componentes
// horizontales y la tercera vertical, en el espacio local del plano.
vec3 gerstner( vec2 p, vec2 direccion, float longitud, float pendiente, float t ) {
  float k = 6.283185307179586 / longitud;
  float c = sqrt( 9.8 / k );            // velocidad de fase en aguas profundas
  vec2 d = normalize( direccion );
  float a = pendiente / k;              // amplitud derivada de la pendiente
  float f = k * ( dot( d, p ) - c * t );

  return vec3( d.x * a * cos( f ), d.y * a * cos( f ), a * sin( f ) );
}
