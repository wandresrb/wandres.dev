import { Switch, uniform, int } from 'three/tsl';

const uModo = uniform( 0, 'int' );

const salida = vec3( 0 ).toVar();

Switch( uModo )
  .Case( 0, () => { salida.assign( colorBase ); } )
  .Case( 1, 2, 3, () => { salida.assign( colorBase.mul( 0.5 ) ); } )
  .Default( () => { salida.assign( vec3( 1, 0, 1 ) ); } );
