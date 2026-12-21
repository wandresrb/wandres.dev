varying vec2 vUv;
uniform vec3 uRelleno;
uniform vec3 uBorde;
uniform vec3 uFondo;

void main() {
  vec2 p = vUv - 0.5;
  float d = length( p );

  float dentro = 1.0 - smoothstep( 0.28, 0.29, d );
  float anillo = ( 1.0 - smoothstep( 0.33, 0.34, d ) ) - ( 1.0 - smoothstep( 0.30, 0.31, d ) );

  vec3 color = uFondo;
  color = mix( color, uBorde, anillo );
  color = mix( color, uRelleno, dentro );

  gl_FragColor = vec4( color, 1.0 );
}
