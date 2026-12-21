const carbono = new THREE.MeshPhysicalMaterial({
  color: 0x101010,
  metalness: 1,
  roughness: 0.3,
  normalMap: tramaDeFibra,          // el tejido, solo en la base
  clearcoat: 1,
  clearcoatRoughness: 0.04,
  clearcoatNormalMap: pielDeNaranja, // ondulacion suave, solo en la laca
  clearcoatNormalScale: new THREE.Vector2(0.15, 0.15)
});
