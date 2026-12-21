import * as THREE from 'three';

// Madera sin tratar: apenas refleja.
const madera = new THREE.MeshPhysicalMaterial({
  color: 0x8a6a45,
  roughness: 0.85,
  metalness: 0,
  specularIntensity: 0.25
});

// Diamante: indice altisimo, reflexion fuerte, volumen transmisivo.
const diamante = new THREE.MeshPhysicalMaterial({
  transmission: 1,
  thickness: 0.5,
  roughness: 0,
  metalness: 0,
  ior: 2.33,
  dispersion: 0.6
});

// Recubrimiento optico sobre una lente: reflexion tintada.
const lente = new THREE.MeshPhysicalMaterial({
  color: 0x0a0a0a,
  roughness: 0.05,
  metalness: 0,
  ior: 1.52,
  specularColor: new THREE.Color(0x66ccaa)
});
