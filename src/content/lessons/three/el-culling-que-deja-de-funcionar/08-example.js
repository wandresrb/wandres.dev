import * as THREE from 'three';

function repartirEnCeldas( posiciones, geometria, material, tamCelda ) {
  const celdas = new Map();

  for ( const p of posiciones ) {
    const clave = Math.floor( p.x / tamCelda ) + ':' + Math.floor( p.z / tamCelda );
    if ( ! celdas.has( clave ) ) celdas.set( clave, [] );
    celdas.get( clave ).push( p );
  }

  const grupo = new THREE.Group();
  const aux = new THREE.Object3D();

  for ( const lista of celdas.values() ) {
    const malla = new THREE.InstancedMesh( geometria, material, lista.length );

    for ( let i = 0; i < lista.length; i ++ ) {
      aux.position.copy( lista[ i ] );
      aux.updateMatrix();
      malla.setMatrixAt( i, aux.matrix );
    }

    malla.instanceMatrix.needsUpdate = true;
    malla.computeBoundingSphere();   // pequeña y localizada
    grupo.add( malla );
  }

  return grupo;
}
