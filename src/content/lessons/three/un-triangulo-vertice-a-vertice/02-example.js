import * as THREE from 'three';

const geometria = new THREE.BufferGeometry();

const posiciones = new Float32Array( [
   0.0,  0.5, 0.0,   // vértice 0
  -0.5, -0.5, 0.0,   // vértice 1
   0.5, -0.5, 0.0    // vértice 2
] );

geometria.setAttribute( 'position', new THREE.BufferAttribute( posiciones, 3 ) );

const malla = new THREE.Mesh( geometria, new THREE.MeshBasicMaterial( { color: 0xa6e3a1 } ) );
scene.add( malla );
