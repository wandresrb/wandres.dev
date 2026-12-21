// Proyección triplanar: mezcla de tres proyecciones según la normal.
vec3 mezcla = abs( vNormalMundo );
mezcla = pow( mezcla, vec3( 4.0 ) );        // endurece la transición
mezcla /= ( mezcla.x + mezcla.y + mezcla.z );

vec3 color =
    texture2D( uTextura, vPosMundo.yz / uEscala ) * mezcla.x
  + texture2D( uTextura, vPosMundo.xz / uEscala ) * mezcla.y
  + texture2D( uTextura, vPosMundo.xy / uEscala ) * mezcla.z;
