import { positionLocal, normalLocal, sin, time, uniform } from 'three/tsl';

const uAmplitud = uniform( 0.15 );

const onda = sin( positionLocal.x.mul( 5 ).add( time.mul( 2 ) ) );

material.positionNode = positionLocal.add( normalLocal.mul( onda ).mul( uAmplitud ) );
