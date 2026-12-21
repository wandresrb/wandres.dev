renderer.info.autoReset = false;   // si renderizas varias veces por frame

function medir() {
  renderer.info.reset();
  renderer.render( scene, camera );
  console.log( renderer.info.render.calls, 'llamadas',
               renderer.info.render.triangles, 'triángulos' );
}
