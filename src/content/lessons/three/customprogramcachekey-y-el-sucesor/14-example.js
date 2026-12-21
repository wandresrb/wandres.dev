import { positionLocal, time, sin } from 'three/tsl';

material.positionNode = positionLocal.add(
  vec3( 0, sin( positionLocal.x.mul( 3 ).add( time ) ).mul( 0.15 ), 0 )
);
