uniform float uTiempo;
uniform float uAmplitud;
uniform float uLongitud;

varying vec3 vNormal;
varying vec3 vPosicionVista;

void main() {
  float k = 6.283185307179586 / uLongitud;
  float fase = k * position.x - uTiempo * 2.0;

  vec3 p = position;
  p.z += uAmplitud * sin( fase );

  // Derivadas parciales de h, calculadas a mano
  float dhdx = uAmplitud * k * cos( fase );
  float dhdy = 0.0;

  vec3 normalObjeto = normalize( vec3( -dhdx, -dhdy, 1.0 ) );

  vNormal = normalMatrix * normalObjeto;
  vec4 posicionVista = modelViewMatrix * vec4( p, 1.0 );
  vPosicionVista = posicionVista.xyz;
  gl_Position = projectionMatrix * posicionVista;
}
