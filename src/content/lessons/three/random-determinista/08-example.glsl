uvec3 pcg3d( uvec3 v ) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.z;
  v.y += v.z * v.x;
  v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z;
  v.y += v.z * v.x;
  v.z += v.x * v.y;
  return v;
}

// De una celda entera a tres valores en [0, 1)
vec3 hashCelda3( ivec3 celda ) {
  return vec3( pcg3d( uvec3( celda ) ) ) * ( 1.0 / 4294967296.0 );
}

// Version de dos dimensiones, usando solo dos componentes
vec2 hashCelda2( ivec2 celda ) {
  return hashCelda3( ivec3( celda, 0 ) ).xy;
}
