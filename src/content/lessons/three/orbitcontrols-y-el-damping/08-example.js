const controls = new OrbitControls( camera, renderer.domElement );
controls.enableDamping = true;
controls.dampingFactor = 0.05;

renderer.setAnimationLoop( () => {
  controls.update();          // sin esta línea, la inercia no existe
  renderer.render( scene, camera );
} );
