// Recorte duro, sin problemas de orden. Hojas, vallas, texto.
const hoja = new THREE.MeshStandardMaterial({
  map: colorHoja,
  alphaMap: mascaraHoja,
  alphaTest: 0.5,
  side: THREE.DoubleSide,
  forceSinglePass: true
});

// Degradado real de opacidad. Cristal esmerilado, humo, desvanecidos.
const velo = new THREE.MeshStandardMaterial({
  map: colorVelo,
  alphaMap: mascaraVelo,
  transparent: true,
  depthWrite: false
});
