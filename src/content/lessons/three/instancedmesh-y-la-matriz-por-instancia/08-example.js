import * as THREE from 'three';

const N = 5000;

const malla = new THREE.InstancedMesh(
  new THREE.BoxGeometry( 0.2, 0.2, 0.2 ),
  new THREE.MeshStandardMaterial( { color: 0x89b4fa, roughness: 0.4 } ),
  N
);

const aux = new THREE.Object3D();   // uno solo, reutilizado

for ( let i = 0; i < N; i ++ ) {
  aux.position.set(
    ( Math.random() - 0.5 ) * 30,
    ( Math.random() - 0.5 ) * 30,
    ( Math.random() - 0.5 ) * 30
  );
  aux.rotation.set( Math.random() * 6.28, Math.random() * 6.28, 0 );
  aux.scale.setScalar( 0.5 + Math.random() );

  aux.updateMatrix();                 // compone posición, rotación y escala
  malla.setMatrixAt( i, aux.matrix );
}

malla.instanceMatrix.needsUpdate = true;   // una vez, fuera del bucle
scene.add( malla );
