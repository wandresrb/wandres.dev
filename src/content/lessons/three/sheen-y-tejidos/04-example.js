import * as THREE from 'three';

// Terciopelo rojo: base oscura y saturada, halo claro y calido.
const terciopelo = new THREE.MeshPhysicalMaterial({
  color: 0x6a0f1a,
  roughness: 0.9,
  metalness: 0,
  sheen: 1.0,
  sheenColor: new THREE.Color(0xd98a7a),
  sheenRoughness: 0.25
});

// Saten: base mas clara, halo mas estrecho y mas brillante.
const saten = new THREE.MeshPhysicalMaterial({
  color: 0x2a3f66,
  roughness: 0.55,
  metalness: 0,
  sheen: 1.0,
  sheenColor: new THREE.Color(0xbfd0ff),
  sheenRoughness: 0.1
});
