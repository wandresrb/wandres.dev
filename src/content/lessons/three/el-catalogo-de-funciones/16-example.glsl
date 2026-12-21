// Lo que refract calcula por dentro
float ci = dot( N, I );
float k = 1.0 - eta * eta * ( 1.0 - ci * ci );
vec3 resultado = k < 0.0 ? vec3( 0.0 ) : eta * I - ( eta * ci + sqrt( k ) ) * N;
