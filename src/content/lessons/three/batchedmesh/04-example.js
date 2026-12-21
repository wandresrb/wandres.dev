import * as THREE from 'three';

const MAX_INSTANCIAS = 5000;
const MAX_VERTICES = 4096;    // suma de las geometrías distintas, con holgura
const MAX_INDICES = 8192;

const material = new THREE.MeshStandardMaterial( { roughness: 0.4 } );
const lote = new THREE.BatchedMesh( MAX_INSTANCIAS, MAX_VERTICES, MAX_INDICES, material );

// Paso 1: registrar las geometrías. Devuelve un identificador de geometría.
const idCubo   = lote.addGeometry( new THREE.BoxGeometry( 0.4, 0.4, 0.4 ) );
const idEsfera = lote.addGeometry( new THREE.SphereGeometry( 0.25, 16, 12 ) );
const idCono   = lote.addGeometry( new THREE.ConeGeometry( 0.25, 0.5, 16 ) );

const formas = [ idCubo, idEsfera, idCono ];
const aux = new THREE.Object3D();
const color = new THREE.Color();

// Paso 2: crear instancias. Devuelve un identificador de instancia.
for ( let i = 0; i < MAX_INSTANCIAS; i ++ ) {
  const id = lote.addInstance( formas[ i % formas.length ] );

  aux.position.set(
    ( Math.random() - 0.5 ) * 40,
    ( Math.random() - 0.5 ) * 20,
    ( Math.random() - 0.5 ) * 40
  );
  aux.rotation.set( Math.random() * 6.28, Math.random() * 6.28, 0 );
  aux.updateMatrix();

  lote.setMatrixAt( id, aux.matrix );
  lote.setColorAt( id, color.setHSL( ( i % 360 ) / 360, 0.6, 0.55 ) );
}

scene.add( lote );

console.log( lote.instanceCount, lote.unusedVertexCount, lote.unusedIndexCount );
