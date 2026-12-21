import * as THREE from 'three';

const albedo = new THREE.TextureLoader().load('/texturas/tela_color.jpg');
albedo.colorSpace = THREE.SRGBColorSpace;    // es color: obligatorio

const material = new THREE.MeshStandardMaterial({
  map: albedo,
  color: 0x8899ff,     // tinta la textura
  roughness: 0.8,
  metalness: 0
});
