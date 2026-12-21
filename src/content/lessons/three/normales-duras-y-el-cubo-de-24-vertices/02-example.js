import * as THREE from 'three';

const cubo8 = new THREE.BufferGeometry();

cubo8.setAttribute( 'position', new THREE.Float32BufferAttribute( [
  - 0.5, - 0.5,   0.5,   // 0
    0.5, - 0.5,   0.5,   // 1
    0.5,   0.5,   0.5,   // 2
  - 0.5,   0.5,   0.5,   // 3
  - 0.5, - 0.5, - 0.5,   // 4
    0.5, - 0.5, - 0.5,   // 5
    0.5,   0.5, - 0.5,   // 6
  - 0.5,   0.5, - 0.5    // 7
], 3 ) );

cubo8.setIndex( [
  0, 1, 2,  0, 2, 3,   // cara +Z
  1, 5, 6,  1, 6, 2,   // cara +X
  5, 4, 7,  5, 7, 6,   // cara -Z
  4, 0, 3,  4, 3, 7,   // cara -X
  3, 2, 6,  3, 6, 7,   // cara +Y
  4, 5, 1,  4, 1, 0    // cara -Y
] );

cubo8.computeVertexNormals();

scene.add( new THREE.Mesh( cubo8, new THREE.MeshStandardMaterial( { color: 0x89b4fa } ) ) );
