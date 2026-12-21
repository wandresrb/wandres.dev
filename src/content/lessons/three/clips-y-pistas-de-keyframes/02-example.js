const pista = new THREE.VectorKeyframeTrack(
  'cubo.position',                          // ruta de propiedad
  [ 0, 1, 2 ],                              // times, en segundos, ascendentes
  [ 0,0,0,  2,1,0,  0,0,0 ]                 // values, aplanados
);
