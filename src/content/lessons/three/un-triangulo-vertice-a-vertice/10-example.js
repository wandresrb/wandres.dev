import * as THREE from 'three';

const geometria = new THREE.BufferGeometry();

geometria.setAttribute( 'position', new THREE.Float32BufferAttribute( [
  - 1, - 1, 0,   // 0: abajo izquierda
    1, - 1, 0,   // 1: abajo derecha
    1,   1, 0,   // 2: arriba derecha
  - 1,   1, 0    // 3: arriba izquierda
], 3 ) );

geometria.setIndex( [
  0, 1, 2,   // primer triángulo, antihorario visto desde +Z
  0, 2, 3    // segundo, también antihorario
] );

geometria.setAttribute( 'normal', new THREE.Float32BufferAttribute( [
  0, 0, 1,  0, 0, 1,  0, 0, 1,  0, 0, 1
], 3 ) );

geometria.setAttribute( 'uv', new THREE.Float32BufferAttribute( [
  0, 0,  1, 0,  1, 1,  0, 1
], 2 ) );
