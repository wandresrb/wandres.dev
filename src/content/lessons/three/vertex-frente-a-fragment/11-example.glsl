// Fragment
varying vec3 vMundo;
void main() {
  gl_FragColor = vec4( fract( vMundo ), 1.0 );
}
