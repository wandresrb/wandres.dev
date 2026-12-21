// Fragment shader
varying vec3 vPosicionVista;

void main() {
  vec3 N = normalize( cross( dFdx( vPosicionVista ), dFdy( vPosicionVista ) ) );
  ...
}
