import * as THREE from 'three/webgpu';
import { Fn, instancedArray, instanceIndex, float } from 'three/tsl';

const total = 200000;

// Un buffer de 200k floats que vive en la GPU.
const valores = instancedArray( total, 'float' );

// El kernel: se ejecutará una vez por cada indice de 0 a total-1.
const rellenar = Fn( () => {

	valores.element( instanceIndex ).assign( float( instanceIndex ).mul( 0.001 ) );

} )().compute( total );
