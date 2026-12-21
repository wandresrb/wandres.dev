uniform sampler2D uAlturas;
uniform float uAmplitud;

varying vec2 vUv;
varying float vAltura;

void main() {
  vUv = uv;

  float h = texture2D( uAlturas, uv ).r;
  vAltura = h;

  vec3 p = position;
  p.z += h * uAmplitud;

  gl_Position = projectionMatrix * modelViewMatrix * vec4( p, 1.0 );
}
