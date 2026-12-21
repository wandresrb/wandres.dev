uniform sampler2D uEntrada;
uniform vec2 uTexel;      // 1.0 / resolucion

varying vec2 vUv;

void main() {
  vec4 suma = vec4( 0.0 );
  suma += texture2D( uEntrada, vUv + vec2( -1.0, -1.0 ) * uTexel ) * 0.0625;
  suma += texture2D( uEntrada, vUv + vec2(  0.0, -1.0 ) * uTexel ) * 0.125;
  suma += texture2D( uEntrada, vUv + vec2(  1.0, -1.0 ) * uTexel ) * 0.0625;
  suma += texture2D( uEntrada, vUv + vec2( -1.0,  0.0 ) * uTexel ) * 0.125;
  suma += texture2D( uEntrada, vUv                            ) * 0.25;
  suma += texture2D( uEntrada, vUv + vec2(  1.0,  0.0 ) * uTexel ) * 0.125;
  suma += texture2D( uEntrada, vUv + vec2( -1.0,  1.0 ) * uTexel ) * 0.0625;
  suma += texture2D( uEntrada, vUv + vec2(  0.0,  1.0 ) * uTexel ) * 0.125;
  suma += texture2D( uEntrada, vUv + vec2(  1.0,  1.0 ) * uTexel ) * 0.0625;
  gl_FragColor = suma;
}
