import { Loop, float } from 'three/tsl';

const suma = float( 0 ).toVar();

Loop( 8, ( { i } ) => {
  suma.addAssign( float( i ).mul( 0.125 ) );
} );
