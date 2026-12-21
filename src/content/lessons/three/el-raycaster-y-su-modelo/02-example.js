import * as THREE from 'three';

const origen = new THREE.Vector3( 0, 5, 0 );
const direccion = new THREE.Vector3( 0, - 1, 0 );  // debe estar normalizada

const raycaster = new THREE.Raycaster( origen, direccion, 0, 50 );
