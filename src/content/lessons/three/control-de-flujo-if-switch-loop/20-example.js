import { Loop, Break, If } from 'three/tsl';

Loop( 64, ( { i } ) => {

  If( distancia.lessThan( 0.001 ), () => {
    Break();
  } );

  distancia.assign( mapa( punto ) );

} );
