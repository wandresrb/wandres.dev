import * as THREE from 'three';

// BoxGeometry genera seis grupos, uno por cara, con índices de material 0 a 5.
const materiales = [
  new THREE.MeshStandardMaterial( { color: 0xf38ba8 } ),   // +X
  new THREE.MeshStandardMaterial( { color: 0xa6e3a1 } ),   // -X
  new THREE.MeshStandardMaterial( { color: 0x89b4fa } ),   // +Y
  new THREE.MeshStandardMaterial( { color: 0xf9e2af } ),   // -Y
  new THREE.MeshStandardMaterial( { color: 0xcba6f7 } ),   // +Z
  new THREE.MeshStandardMaterial( { color: 0xfab387 } )    // -Z
];

const cubo = new THREE.Mesh( new THREE.BoxGeometry( 1, 1, 1 ), materiales );
