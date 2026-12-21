import * as THREE from 'three';

const N = 1000;
const geometria = new THREE.BoxGeometry( 0.4, 0.4, 0.4 );
const material = new THREE.MeshStandardMaterial( { color: 0x89b4fa, roughness: 0.4 } );

function posicionAleatoria( objeto ) {
  objeto.position.set(
    ( Math.random() - 0.5 ) * 20,
    ( Math.random() - 0.5 ) * 20,
    ( Math.random() - 0.5 ) * 20
  );
  objeto.rotation.set( Math.random() * 6.28, Math.random() * 6.28, 0 );
}

// Versión A: mil mallas separadas.
const grupoA = new THREE.Group();
for ( let i = 0; i < N; i ++ ) {
  const m = new THREE.Mesh( geometria, material );
  posicionAleatoria( m );
  grupoA.add( m );
}

// Versión B: una sola InstancedMesh.
const grupoB = new THREE.InstancedMesh( geometria, material, N );
const auxiliar = new THREE.Object3D();
for ( let i = 0; i < N; i ++ ) {
  posicionAleatoria( auxiliar );
  auxiliar.updateMatrix();
  grupoB.setMatrixAt( i, auxiliar.matrix );
}
grupoB.instanceMatrix.needsUpdate = true;
