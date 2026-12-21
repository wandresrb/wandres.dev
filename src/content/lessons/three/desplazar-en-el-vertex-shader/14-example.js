const material = new THREE.MeshStandardMaterial( {
  map: colorMap,
  displacementMap: alturaMap,
  displacementScale: 1.5,
  displacementBias: - 0.75
} );
