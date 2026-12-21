import { positionLocal, normalWorld, dot, vec3, and } from 'three/tsl';

const arriba = dot( normalWorld, vec3( 0, 1, 0 ) ).greaterThan( 0.7 );
const alto   = positionLocal.y.greaterThan( 0.5 );
const cima   = and( arriba, alto );
