import * as THREE from 'three';

const normales = new THREE.TextureLoader().load('/texturas/piedra_normal.png');
// Es un dato, NO se marca como sRGB.

const material = new THREE.MeshStandardMaterial({
  map: colorPiedra,
  normalMap: normales,
  normalScale: new THREE.Vector2(0.7, 0.7),
  roughness: 0.85
});
