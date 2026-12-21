void main() {

  vec3 ro, rd;                       // de la camara, como en la leccion anterior
  float t = marchar( ro, rd );

  vec3 col = vec3( 0.05, 0.06, 0.09 );   // fondo

  if ( t < MAX_DIST ) {

    vec3 p = ro + rd * t;
    vec3 n = normal( p );

    vec3 luzDir = normalize( vec3( 0.6, 0.8, 0.4 ) );
    float som = sombraSuave( p + n * 0.002, luzDir, 0.02, 12.0, 16.0 );
    float ao  = oclusion( p, n );

    col = sombrear( p, n, rd ) * mix( 0.35, 1.0, som ) * ao;

  }

  gl_FragColor = vec4( col, 1.0 );

}
