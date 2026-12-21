import * as THREE from 'three/webgpu';

const renderer = new THREE.WebGPURenderer({ antialias: true });
await renderer.init();          // asincrono: hay que esperarlo

// Saber por que camino has entrado, para adaptar lo que no es portable
const usandoWebGPU = renderer.backend.isWebGPUBackend === true;
