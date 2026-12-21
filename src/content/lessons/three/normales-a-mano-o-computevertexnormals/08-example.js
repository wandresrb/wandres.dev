import * as THREE from 'three';

function normalesPropias( geometria ) {
  const pos = geometria.getAttribute( 'position' );
  const index = geometria.getIndex();
  const acumulado = new Float32Array( pos.count * 3 );

  const pA = new THREE.Vector3();
  const pB = new THREE.Vector3();
  const pC = new THREE.Vector3();
  const cb = new THREE.Vector3();
  const ab = new THREE.Vector3();

  const total = index !== null ? index.count : pos.count;

  for ( let i = 0; i < total; i += 3 ) {
    const ia = index !== null ? index.getX( i )     : i;
    const ib = index !== null ? index.getX( i + 1 ) : i + 1;
    const ic = index !== null ? index.getX( i + 2 ) : i + 2;

    pA.fromBufferAttribute( pos, ia );
    pB.fromBufferAttribute( pos, ib );
    pC.fromBufferAttribute( pos, ic );

    cb.subVectors( pC, pB );
    ab.subVectors( pA, pB );
    cb.cross( ab );   // NO se normaliza: su módulo es el doble del área

    for ( const idx of [ ia, ib, ic ] ) {
      acumulado[ idx * 3 + 0 ] += cb.x;
      acumulado[ idx * 3 + 1 ] += cb.y;
      acumulado[ idx * 3 + 2 ] += cb.z;
    }
  }

  geometria.setAttribute( 'normal', new THREE.BufferAttribute( acumulado, 3 ) );
  geometria.normalizeNormals();
}
