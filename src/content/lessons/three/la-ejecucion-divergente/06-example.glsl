// Version condicional: borde con dientes de sierra
vec3 color;
if ( length( vUv - 0.5 ) < 0.25 ) {
  color = vec3( 0.96, 0.55, 0.66 );
} else {
  color = vec3( 0.07, 0.07, 0.11 );
}
