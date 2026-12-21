import * as THREE from 'three';

// Correcto: valores lineales, espacio explicito.
const oro = new THREE.MeshStandardMaterial({
  metalness: 1,
  roughness: 0.25
});
oro.color.setRGB(1.000, 0.766, 0.336, THREE.LinearSRGBColorSpace);

// Incorrecto: 0xffc355 es "el mismo" color pero en sRGB,
// y al decodificarlo sale mucho mas oscuro de lo que toca.
const oroMalo = new THREE.MeshStandardMaterial({
  color: 0xffc355,
  metalness: 1,
  roughness: 0.25
});
