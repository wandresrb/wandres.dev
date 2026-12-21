import * as THREE from 'three';

const a = new THREE.Matrix4();                          // identidad
const b = new THREE.Matrix4().makeRotationY( Math.PI );  // 180 grados en Y

const media = new THREE.Matrix4();
for ( let i = 0; i < 16; i ++ ) {
  media.elements[ i ] = 0.5 * a.elements[ i ] + 0.5 * b.elements[ i ];
}

const v = new THREE.Vector3( 1, 0, 0 ).applyMatrix4( media );
console.log( v );   // Vector3 { x: 0, y: 0, z: 0 }
