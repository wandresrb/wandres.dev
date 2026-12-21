// Acumula la posicion desplazada y las dos tangentes a la vez.
// tangenteX empieza en (1,0,0) y tangenteY en (0,1,0), que son las
// tangentes del plano sin deformar.
void gerstnerAcumulado(
  vec2 p, vec2 direccion, float longitud, float pendiente, float t,
  inout vec3 desplazamiento, inout vec3 tangenteX, inout vec3 tangenteY
) {
  float k = 6.283185307179586 / longitud;
  float c = sqrt( 9.8 / k );
  vec2 d = normalize( direccion );
  float a = pendiente / k;
  float f = k * ( dot( d, p ) - c * t );

  float sf = sin( f );
  float cf = cos( f );

  desplazamiento += vec3( d.x * a * cf, d.y * a * cf, a * sf );

  // Derivadas respecto de p.x
  tangenteX += vec3(
    -d.x * d.x * a * k * sf,
    -d.y * d.x * a * k * sf,
     d.x * a * k * cf
  );

  // Derivadas respecto de p.y
  tangenteY += vec3(
    -d.x * d.y * a * k * sf,
    -d.y * d.y * a * k * sf,
     d.y * a * k * cf
  );
}

void main() {
  vec3 desplazamiento = vec3( 0.0 );
  vec3 tx = vec3( 1.0, 0.0, 0.0 );
  vec3 ty = vec3( 0.0, 1.0, 0.0 );

  gerstnerAcumulado( position.xy, vec2(  1.0,  0.0 ), 8.0, 0.30, uTiempo,
                     desplazamiento, tx, ty );
  gerstnerAcumulado( position.xy, vec2(  0.6,  0.8 ), 4.7, 0.22, uTiempo,
                     desplazamiento, tx, ty );
  gerstnerAcumulado( position.xy, vec2( -0.7,  0.5 ), 2.3, 0.16, uTiempo,
                     desplazamiento, tx, ty );

  vec3 p = position + desplazamiento;
  vec3 normalObjeto = normalize( cross( tx, ty ) );

  vNormal = normalMatrix * normalObjeto;
  vec4 posicionVista = modelViewMatrix * vec4( p, 1.0 );
  vPosicionVista = posicionVista.xyz;
  gl_Position = projectionMatrix * posicionVista;
}
