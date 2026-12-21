// vShadowCoord viene del vertex shader: shadowMatrix * posicionMundo
vec3 coord = vShadowCoord.xyz / vShadowCoord.w;   // division perspectiva

// Fuera del frustum de la sombra: no hay informacion, se asume iluminado.
bool dentro = coord.x >= 0.0 && coord.x <= 1.0
           && coord.y >= 0.0 && coord.y <= 1.0
           && coord.z <= 1.0;

float profundidadGuardada = unpackRGBAToDepth( texture2D( shadowMap, coord.xy ) );
float sombra = ( coord.z <= profundidadGuardada ) ? 1.0 : 0.0;
