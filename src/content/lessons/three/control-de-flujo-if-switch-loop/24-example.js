import { Fn, float, vec3, Loop, Break, If, length } from 'three/tsl';

const sdEsfera = Fn( ( [ p, r ] ) => length( p ).sub( r ), {
  return: 'float', p: 'vec3', r: 'float'
} );

const marchar = Fn( ( [ ro, rd ] ) => {

  const t = float( 0 ).toVar( 't' );

  Loop( 96, () => {

    const p = ro.add( rd.mul( t ) );
    const d = sdEsfera( p, 1.0 ).toVar( 'd' );

    If( d.lessThan( t.mul( 0.001 ) ), () => { Break(); } );
    If( t.greaterThan( 50.0 ), () => { Break(); } );

    t.addAssign( d );

  } );

  return t;

}, { return: 'float', ro: 'vec3', rd: 'vec3' } );
