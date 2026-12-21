import * as THREE from 'three';

// Pompa de jabon: base transmisiva, pelicula fina, grosor variable.
const pompa = new THREE.MeshPhysicalMaterial({
  transmission: 1,
  thickness: 0,
  roughness: 0.02,
  metalness: 0,
  iridescence: 1,
  iridescenceIOR: 1.33,
  iridescenceThicknessRange: [100, 700]
});

// Titanio anodizado: base metalica, pelicula de oxido delgada.
const anodizado = new THREE.MeshPhysicalMaterial({
  color: 0x8a8f96,
  metalness: 1,
  roughness: 0.25,
  iridescence: 0.8,
  iridescenceIOR: 2.4,      // el oxido tiene indice alto
  iridescenceThicknessRange: [200, 400]
});
