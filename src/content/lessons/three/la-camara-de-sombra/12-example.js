const helperSombra = new THREE.CameraHelper( sol.shadow.camera );
scene.add( helperSombra );

// Si mueves la luz, hay que actualizarlo:
function animate() {
  sol.shadow.camera.updateProjectionMatrix();
  helperSombra.update();
  renderer.render( scene, camera );
}
