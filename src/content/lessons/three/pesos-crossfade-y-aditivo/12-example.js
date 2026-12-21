function transicionar( saliente, entrante, duracion ) {
  ponerPeso( entrante, 1 );     // peso 1, enabled, timeScale 1
  entrante.time = 0;            // empezar el clip nuevo desde el principio
  entrante.play();
  saliente.crossFadeTo( entrante, duracion, true );
}
