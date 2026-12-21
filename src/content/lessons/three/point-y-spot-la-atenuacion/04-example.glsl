// Precalculado en la CPU y subido como uniforms:
//   coneCos    = cos( angle )
//   penumbraCos = cos( angle * ( 1.0 - penumbra ) )

float getSpotAttenuation( float coneCosine, float penumbraCosine, float angleCosine ) {
  return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
