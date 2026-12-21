uniform bool uModoDepuracion;   // igual para todas las invocaciones del dibujado

if ( uModoDepuracion ) {
  gl_FragColor = vec4( vNormal * 0.5 + 0.5, 1.0 );
} else {
  gl_FragColor = calcularIluminacionCompleta();
}
