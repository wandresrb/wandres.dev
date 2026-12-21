const reloj = new THREE.Timer();
reloj.connect( document );

function tick( tiempo ) {
  reloj.update( tiempo );
  material.uniforms.uTiempo.value = reloj.getElapsed();
  material.uniforms.uResolucion.value.set(
    renderer.domElement.width,
    renderer.domElement.height
  );
  renderer.render( scene, camera );
  requestAnimationFrame( tick );
}
