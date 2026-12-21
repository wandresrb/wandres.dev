import {
  Fn, float, vec3, positionLocal, normalLocal, tangentLocal, bitangentLocal,
  cross, normalize, sin, time, uniform
} from 'three/tsl';

const uAmplitud = uniform( 0.15 );

// La funcion de desplazamiento, en un solo sitio.
const altura = Fn( ( [ p ] ) => {
  return sin( p.x.mul( 5 ).add( time.mul( 2 ) ) ).mul( uAmplitud );
}, { return: 'float', p: 'vec3' } );

const EPS = 0.01;

// Posicion desplazada.
const desplazada = positionLocal.add( normalLocal.mul( altura( positionLocal ) ) ).toVar();

// Dos vecinos desplazados con la misma funcion.
const pT = positionLocal.add( tangentLocal.xyz.mul( EPS ) );
const pB = positionLocal.add( bitangentLocal.mul( EPS ) );

const vecinoT = pT.add( normalLocal.mul( altura( pT ) ) );
const vecinoB = pB.add( normalLocal.mul( altura( pB ) ) );

material.positionNode = desplazada;
material.normalNode = normalize( cross(
  vecinoT.sub( desplazada ),
  vecinoB.sub( desplazada )
) );
