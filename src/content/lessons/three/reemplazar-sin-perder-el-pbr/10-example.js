import { output, saturation, screenUV, mix, vec4 } from 'three/tsl';

// Desatura hacia los bordes de la pantalla.
const radio = screenUV.sub( 0.5 ).length();
material.outputNode = vec4( saturation( output.rgb, radio.oneMinus() ), output.a );
