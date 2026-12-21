uniform vec3 uDireccionLuz;    // en espacio de mundo
uniform vec3 uColor;

varying vec3 vNormal;
varying vec3 vPosicionVista;

void main() {
  vec3 N = normalize( vNormal );
  vec3 L = normalize( ( viewMatrix * vec4( uDireccionLuz, 0.0 ) ).xyz );
  vec3 V = normalize( -vPosicionVista );
  vec3 H = normalize( L + V );

  float difusa = max( dot( N, L ), 0.0 );
  float especular = pow( max( dot( N, H ), 0.0 ), 64.0 );

  vec3 color = uColor * ( 0.12 + difusa * 0.9 ) + vec3( especular ) * 0.5;
  gl_FragColor = vec4( color, 1.0 );
}
