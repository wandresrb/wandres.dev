let tiempo = 0;
const reloj = new THREE.Timer();
reloj.connect( document );

function tick( marca ) {
  reloj.update( marca );
  const dt = Math.min( reloj.getDelta(), 0.05 );   // techo contra el cuadro lento suelto
  tiempo += dt;

  material.uniforms.uTiempo.value = tiempo;
  material.uniforms.uDelta.value = dt;

  renderer.render( scene, camera );
  requestAnimationFrame( tick );
}
