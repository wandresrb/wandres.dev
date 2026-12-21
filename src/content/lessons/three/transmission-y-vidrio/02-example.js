import * as THREE from 'three';

// Cristal de pared fina: una ventana, una copa, una burbuja.
const ventana = new THREE.MeshPhysicalMaterial({
  transmission: 1,
  thickness: 0,        // pared fina: sin volumen
  roughness: 0.02,
  ior: 1.5,
  metalness: 0,
  opacity: 1
});

// Volumen solido: un prisma, una canica, una gota.
const canica = new THREE.MeshPhysicalMaterial({
  transmission: 1,
  thickness: 1.2,      // en unidades del espacio de la malla
  roughness: 0.05,
  ior: 1.52,
  attenuationColor: new THREE.Color(0x7fd1c1),
  attenuationDistance: 0.6,
  metalness: 0,
  opacity: 1
});
