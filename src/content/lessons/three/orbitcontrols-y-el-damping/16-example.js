const reloj = new THREE.Timer();
reloj.connect( document );

renderer.setAnimationLoop( ( tiempo ) => {
  reloj.update( tiempo );
  controls.update( reloj.getDelta() );   // autoRotate ya no depende del framerate
  renderer.render( scene, camera );
} );
