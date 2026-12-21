// Fragment shader: se ejecuta una vez por fragmento candidato
varying vec2 vUv;
uniform vec3 uColorA;
uniform vec3 uColorB;

void main() {
  gl_FragColor = vec4( mix( uColorA, uColorB, vUv.y ), 1.0 );
}
