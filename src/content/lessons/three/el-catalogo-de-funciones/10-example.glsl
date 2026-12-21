vec2 caleidoscopio( vec2 p, float lados ) {
  float r = length( p );
  float a = atan( p.y, p.x );
  float sector = 6.283185307179586 / lados;
  a = mod( a, sector );                // plegar al primer sector
  a = abs( a - sector * 0.5 );         // y reflejar dentro de el
  return vec2( cos( a ), sin( a ) ) * r;
}
