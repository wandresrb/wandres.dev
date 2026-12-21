import { output, saturation, vec4 } from 'three/tsl';

// Baja la saturacion a la mitad, conservando el resto del calculo.
material.outputNode = vec4( saturation( output.rgb, 0.5 ), output.a );
