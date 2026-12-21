import * as THREE from 'three';

// Pintura de coche: base rugosa con color, capa de barniz muy pulida.
const pintura = new THREE.MeshPhysicalMaterial({
  color: 0xb4162c,
  metalness: 0,
  roughness: 0.45,
  clearcoat: 1.0,
  clearcoatRoughness: 0.03
});

// Fibra de carbono: base metalica y oscura bajo la misma laca.
const fibra = new THREE.MeshPhysicalMaterial({
  color: 0x1a1a1a,
  metalness: 1,
  roughness: 0.35,
  clearcoat: 1.0,
  clearcoatRoughness: 0.05
});

// Superficie mojada: la capa es agua, mas fina y menos pulida.
const mojado = new THREE.MeshPhysicalMaterial({
  color: 0x6b5a45,
  metalness: 0,
  roughness: 0.85,
  clearcoat: 0.6,
  clearcoatRoughness: 0.15
});
