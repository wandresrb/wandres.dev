addEventListener( 'resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize( innerWidth, innerHeight );
  controls.handleResize();   // sin esto, la rotación se descentra al redimensionar
} );
