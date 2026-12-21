const material = new THREE.MeshStandardMaterial( {
  map: colorTex,
  aoMap: aoTex,
  aoMapIntensity: 1.0,   // 0 desactiva, 1 es el valor completo
} );

// SIN esto, el aoMap no hace absolutamente nada visible:
scene.environment = pmrem.fromScene( new RoomEnvironment(), 0.04 ).texture;
