vec3 a = vec3( 1.0 );                    // 1.0 en las tres componentes
vec3 b = vec3( 1.0, 0.5, 0.0 );
vec4 c = vec4( b, 1.0 );                 // un vec3 mas un escalar
vec2 d = vec2( c );                      // trunca a las dos primeras
mat3 m = mat3( 1.0 );                    // identidad, no todo unos
mat3 n = mat3( modelViewMatrix );        // esquina superior izquierda de una mat4
ivec2 p = ivec2( gl_FragCoord.xy );      // conversion explicita, trunca hacia cero
