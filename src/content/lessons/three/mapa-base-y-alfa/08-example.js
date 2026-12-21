const pantalla = new THREE.MeshStandardMaterial({
  map: carcasa,
  emissiveMap: pixeles,
  emissive: 0xffffff,        // sin esto no se ve nada
  emissiveIntensity: 2.0,    // por encima de 1 para que el bloom lo capte
  roughness: 0.4
});
