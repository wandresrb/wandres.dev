vec4 v = vec4( 1.0, 2.0, 3.0, 4.0 );

vec3 a = v.xyz;      // (1, 2, 3)
vec3 b = v.zyx;      // (3, 2, 1)
vec3 c = v.xxx;      // (1, 1, 1)   repetir esta permitido
vec2 d = v.wz;       // (4, 3)
float e = v.y;       // 2.0, un swizzle de una componente es un escalar
vec4 f = v.xxyy;     // (1, 1, 2, 2)
