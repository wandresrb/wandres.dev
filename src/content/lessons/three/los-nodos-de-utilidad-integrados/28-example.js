import { range, color, mix } from 'three/tsl';

// Cada instancia recibe su propio tono.
material.colorNode = mix( color( 0x2244ff ), color( 0xffaa22 ), range( 0, 1 ) );
