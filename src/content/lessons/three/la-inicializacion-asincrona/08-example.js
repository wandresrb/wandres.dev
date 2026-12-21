const renderer = new THREE.WebGPURenderer( { antialias: true } );

renderer.setAnimationLoop( () => {
  controles.update();
  renderer.render( escena, camara );
} );
