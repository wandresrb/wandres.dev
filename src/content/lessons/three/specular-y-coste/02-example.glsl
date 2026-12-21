material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
