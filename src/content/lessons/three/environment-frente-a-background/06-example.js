// Animar la rotacion del entorno da una sensacion muy convincente
// de luz cambiante, y cuesta cero: no regenera el PMREM.
function animate( t ) {
  scene.environmentRotation.y = t * 0.00005;
  renderer.render( scene, camera );
}
