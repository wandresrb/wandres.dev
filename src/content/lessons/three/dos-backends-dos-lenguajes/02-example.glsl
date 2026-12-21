// GLSL ES 3.0
vec3 iluminar( vec3 n, vec3 l ) {
  float d = max( dot( n, l ), 0.0 );
  return vec3( d );
}
