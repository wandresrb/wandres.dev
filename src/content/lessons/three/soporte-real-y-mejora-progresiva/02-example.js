import * as THREE from 'three/webgpu';

// Intenta WebGPU; cae a WebGL2 solo si hace falta.
const renderer = new THREE.WebGPURenderer( { antialias: true } );

await renderer.init();
