// GLSL
vec3 h = normalize( l + v );
float d = pow( max( dot( n, h ), 0.0 ), brillo );
