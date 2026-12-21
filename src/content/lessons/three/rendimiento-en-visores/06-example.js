import * as THREE from 'three/webgpu';

const renderer = new THREE.WebGPURenderer({
  antialias: true,
  multiview: true,
});
renderer.xr.enabled = true;
