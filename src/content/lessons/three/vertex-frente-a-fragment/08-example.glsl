// Caro: una multiplicacion de matriz por fragmento
varying vec3 vPosicionLocal;
uniform mat4 uModelo;

void main() {
  vec3 mundo = ( uModelo * vec4( vPosicionLocal, 1.0 ) ).xyz;
  gl_FragColor = vec4( fract( mundo ), 1.0 );
}
