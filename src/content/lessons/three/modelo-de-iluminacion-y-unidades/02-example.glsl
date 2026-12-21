// Esqueleto de lo que Three.js genera dentro de <lights_fragment_begin>
// y <lights_fragment_end>. Los bucles se desenrollan en tiempo de compilacion
// porque NUM_DIR_LIGHTS y compania son macros #define, no uniforms.

vec3 radianciaSalida = vec3( 0.0 );

#if ( NUM_DIR_LIGHTS > 0 )
  for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
    IncidentLight luzDirecta = getDirectionalLightInfo( directionalLights[ i ] );
    radianciaSalida += BRDF_Lambert( material.diffuseColor ) * luzDirecta.color * dotNL;
    radianciaSalida += BRDF_GGX( ... ) * luzDirecta.color * dotNL;
  }
#endif
// Idem para NUM_POINT_LIGHTS, NUM_SPOT_LIGHTS, NUM_RECT_AREA_LIGHTS...
