// Antes
import * as THREE from 'three';
const renderer = new THREE.WebGLRenderer( { antialias: true } );

// Despues
import * as THREE from 'three/webgpu';
const renderer = new THREE.WebGPURenderer( { antialias: true } );
