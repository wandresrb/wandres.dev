float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;

vec3 normal = normalize( vNormal );

#ifdef DOUBLE_SIDED
  normal *= faceDirection;
#endif
