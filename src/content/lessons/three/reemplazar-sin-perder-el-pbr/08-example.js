import { materialReference } from 'three/tsl';

// Una propiedad propia del material.
material.miIntensidad = 0.4;

const intensidad = materialReference( 'miIntensidad', 'float' );
material.emissiveNode = color( 0x33ffcc ).mul( intensidad );
