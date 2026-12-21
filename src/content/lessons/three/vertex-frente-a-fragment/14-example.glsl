// Fragment: bien
vec3 N = normalize( vNormal );
float iluminacion = max( dot( N, uLuz ), 0.0 );
