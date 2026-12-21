vec3 I = normalize( vPosicionMundo - cameraPosition );   // hacia la superficie
vec3 R = reflect( I, normalize( vNormal ) );
vec3 color = textureCube( uEntorno, R ).rgb;
