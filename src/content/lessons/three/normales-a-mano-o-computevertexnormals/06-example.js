import * as THREE from 'three';

const ab = new THREE.Vector3().subVectors( B, A );
const ac = new THREE.Vector3().subVectors( C, A );
const normal = new THREE.Vector3().crossVectors( ab, ac ).normalize();
