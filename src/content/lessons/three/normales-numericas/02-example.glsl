uniform float uTiempo;
uniform float uAmplitud;
uniform float uEpsilon;

varying vec3 vNormal;
varying vec3 vPosicionVista;

// Aqui va snoise y fbm de las lecciones del nivel anterior

float altura( vec2 xy ) {
  return fbm( xy * 0.35 + vec2( 0.0, uTiempo * 0.05 ) ) * uAmplitud;
}

void main() {
  float e = uEpsilon;

  vec3 p  = position;
  vec3 px = position + vec3( e, 0.0, 0.0 );
  vec3 py = position + vec3( 0.0, e, 0.0 );

  p.z  += altura( p.xy );
  px.z += altura( px.xy );
  py.z += altura( py.xy );

  vec3 tangenteX = px - p;
  vec3 tangenteY = py - p;
  vec3 normalObjeto = normalize( cross( tangenteX, tangenteY ) );

  vNormal = normalMatrix * normalObjeto;
  vec4 posicionVista = modelViewMatrix * vec4( p, 1.0 );
  vPosicionVista = posicionVista.xyz;
  gl_Position = projectionMatrix * posicionVista;
}
