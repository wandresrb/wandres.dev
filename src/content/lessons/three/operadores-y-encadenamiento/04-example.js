import { add, mul, positionLocal } from 'three/tsl';

const a = mul( add( positionLocal.x, 1 ), 0.5 );
const b = positionLocal.x.add( 1 ).mul( 0.5 );
