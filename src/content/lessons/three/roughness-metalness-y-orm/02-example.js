import * as THREE from 'three';

const orm = new THREE.TextureLoader().load('/texturas/caja_orm.png');
// Es un mapa de datos: NADA de SRGBColorSpace.

const material = new THREE.MeshStandardMaterial({
  map: colorCaja,
  aoMap: orm,
  roughnessMap: orm,
  metalnessMap: orm,
  roughness: 1,     // imprescindible: los mapas multiplican
  metalness: 1
});
