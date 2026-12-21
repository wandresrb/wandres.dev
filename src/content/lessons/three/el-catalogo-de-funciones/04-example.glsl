// Mas barato que distance( a, b ) < r
vec3 d = a - b;
bool cerca = dot( d, d ) < r * r;
