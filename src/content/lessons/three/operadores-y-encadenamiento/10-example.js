import { Fn, float, Loop } from 'three/tsl';

const acumular = Fn( ( [ n ] ) => {

  const total = float( 0 ).toVar();

  Loop( 8, ( { i } ) => {
    total.addAssign( n.mul( i ) );      // total += n * i
  } );

  return total;

} );
