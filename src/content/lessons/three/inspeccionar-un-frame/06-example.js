import * as THREE from 'three/webgpu';
import { Inspector } from 'three/addons/inspector/Inspector.js';

const renderer = new THREE.WebGPURenderer( { antialias: true } );
renderer.inspector = new Inspector();

document.body.appendChild( renderer.domElement );
await renderer.init();
