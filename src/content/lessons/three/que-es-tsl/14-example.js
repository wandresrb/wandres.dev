import { Fn, float } from 'three/tsl';

const ondas = Fn( ( [ p, frecuencia ] ) => {
  return p.mul( frecuencia ).sin().mul( 0.5 ).add( 0.5 );
} );
