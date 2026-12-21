// Vegetacion: mascara dura, sin problemas de orden, con borde suavizado.
const hoja = new THREE.MeshStandardMaterial({
  map: texturaHoja,
  alphaTest: 0.5,
  alphaToCoverage: true,
  side: THREE.DoubleSide,
  forceSinglePass: true
});

// Cristal de una ventana: mezcla real.
const cristal = new THREE.MeshPhysicalMaterial({
  color: 0xffffff,
  transparent: true,
  opacity: 0.25,
  roughness: 0.05,
  metalness: 0
});
