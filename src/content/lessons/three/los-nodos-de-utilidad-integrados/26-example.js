import { remap, remapClamp, range } from 'three/tsl';

// De un rango a otro.
const v = remap( ruido, -1, 1, 0.2, 0.8 );

// Igual, pero recortando fuera del rango de entrada.
const w = remapClamp( altura, 0, 10, 0, 1 );
