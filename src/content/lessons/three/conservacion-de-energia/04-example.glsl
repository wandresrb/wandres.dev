material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
