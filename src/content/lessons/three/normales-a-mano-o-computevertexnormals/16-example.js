import * as THREE from 'three';

const K = 0.35;
const AMPLITUD = 1.2;

function ondaYNormal( x, z, t, salida ) {
  const fx = Math.sin( x * K + t );
  const fz = Math.cos( z * K * 1.3 - t * 0.7 );

  const y = AMPLITUD * fx * fz;
  const dydx = AMPLITUD * K * Math.cos( x * K + t ) * fz;
  const dydz = - AMPLITUD * K * 1.3 * fx * Math.sin( z * K * 1.3 - t * 0.7 );

  salida.set( - dydx, 1, - dydz ).normalize();
  return y;
}

function deformar( geometria, t ) {
  const pos = geometria.getAttribute( 'position' );
  const nor = geometria.getAttribute( 'normal' );
  const n = new THREE.Vector3();

  for ( let i = 0; i < pos.count; i ++ ) {
    const x = pos.getX( i );
    const z = pos.getZ( i );
    pos.setY( i, ondaYNormal( x, z, t, n ) );
    nor.setXYZ( i, n.x, n.y, n.z );
  }

  pos.needsUpdate = true;
  nor.needsUpdate = true;
  geometria.computeBoundingSphere();
}
