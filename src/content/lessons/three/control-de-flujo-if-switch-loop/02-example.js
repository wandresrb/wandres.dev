import { Fn, float, vec3, If, positionLocal } from 'three/tsl';

const clasificar = Fn( () => {

  const tono = float( 0 ).toVar();

  If( positionLocal.y.greaterThan( 0.5 ), () => {
    tono.assign( 1.0 );
  } ).Else( () => {
    tono.assign( 0.2 );
  } );

  return tono;

} );
