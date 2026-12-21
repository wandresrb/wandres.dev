const v = velocidades.element( instanceIndex );

v.assign( vec3( 0, - 0.001, 0 ) );      // sustituye el valor entero
v.addAssign( vec3( 0, - 0.001, 0 ) );   // suma en sitio
v.y = v.y.negate().mul( 0.8 );          // asignacion por swizzle
