void main() {
  // Panel de cuatro cuadrantes para comparar
  vec2 uv = vUv * 2.0;
  vec2 celda = floor( uv * 200.0 );
  float v;
  if ( uv.x < 1.0 && uv.y < 1.0 )       v = random( celda );
  else if ( uv.x >= 1.0 && uv.y < 1.0 ) v = hash12( celda );
  else                                   v = hashCelda2( ivec2( celda ) ).x;
  gl_FragColor = vec4( vec3( v ), 1.0 );
}
