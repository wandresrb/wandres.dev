import * as THREE from 'three/webgpu';

const usarWebGL = new URLSearchParams(location.search).has('webgl');
const renderer = new THREE.WebGPURenderer({ antialias: true, forceWebGL: usarWebGL });
await renderer.init();
console.log('backend forzado a WebGL:', usarWebGL);
