vec4 v;
v.xy = vec2( 1.0, 2.0 );      // correcto
v.zw = vec2( 3.0, 4.0 );      // correcto
v.wx = vec2( 9.0, 8.0 );      // correcto: destino desordenado, sin repetir
v.xx = vec2( 1.0, 2.0 );      // ERROR: x aparece dos veces
