vec3 q = p - c * clamp( round( p / c ), -lim, lim );
float d = sdEsfera( q, 0.3 );
