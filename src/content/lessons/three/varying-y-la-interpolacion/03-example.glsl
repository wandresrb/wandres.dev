// Fragment
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosicionVista;

void main() {
  vec3 N = normalize( vNormal );            // imprescindible
  vec3 V = normalize( -vPosicionVista );    // la camara esta en el origen del espacio de vista
  float fresnel = pow( 1.0 - max( dot( N, V ), 0.0 ), 3.0 );
  gl_FragColor = vec4( vec3( fresnel ), 1.0 );
}
