const calcomania = new THREE.MeshBasicMaterial( {
  map: textura,
  transparent: true,
  polygonOffset: true,
  polygonOffsetFactor: - 1,   // proporcional a la pendiente del triángulo
  polygonOffsetUnits: - 1     // en unidades del escalón mínimo del buffer
} );
