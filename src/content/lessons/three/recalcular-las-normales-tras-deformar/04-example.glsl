uniform float uTiempo;
uniform float uAmplitud;

float altura( vec2 p ) {
  return sin( p.x * 0.6 + uTiempo ) * cos( p.y * 0.4 - uTiempo * 0.7 ) * uAmplitud;
}

vec3 normalAnalitica( vec2 p ) {
  float dfdx =   0.6 * cos( p.x * 0.6 + uTiempo ) * cos( p.y * 0.4 - uTiempo * 0.7 ) * uAmplitud;
  float dfdz = - 0.4 * sin( p.x * 0.6 + uTiempo ) * sin( p.y * 0.4 - uTiempo * 0.7 ) * uAmplitud;
  return normalize( vec3( - dfdx, 1.0, - dfdz ) );
}
