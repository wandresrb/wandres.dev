const reloj = new THREE.Timer();
reloj.connect( document );

function tick( marca ) {
  reloj.update( marca );                // una vez por cuadro, antes de consultar
  const dt = reloj.getDelta();          // segundos desde el cuadro anterior
  const t = reloj.getElapsed();         // segundos desde el arranque
  ...
}
