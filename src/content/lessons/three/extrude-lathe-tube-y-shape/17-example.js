import * as THREE from 'three';

const curva = new THREE.CatmullRomCurve3( [
  new THREE.Vector3( - 4, 0, 0 ),
  new THREE.Vector3( - 1, 2, 1 ),
  new THREE.Vector3( 2, - 1, - 1 ),
  new THREE.Vector3( 4, 1, 0 )
] );

const tubo = new THREE.TubeGeometry( curva, 128, 0.15, 12, false );
