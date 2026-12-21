import { Fn, float, sin, TWO_PI } from 'three/tsl';

const ondaSuave = Fn( ( [ x, frecuencia = float( 1 ) ] ) => {

  return sin( x.mul( frecuencia ).mul( TWO_PI ) ).mul( 0.5 ).add( 0.5 );

} );

// Se llama como cualquier funcion.
const n = ondaSuave( positionLocal.x, 3 );
