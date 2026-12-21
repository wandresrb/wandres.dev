// Coordenadas polares
float r = length( p );
float a = atan( p.y, p.x );          // de -PI a PI

// Y la vuelta
vec2 cartesiana = vec2( cos( a ), sin( a ) ) * r;
