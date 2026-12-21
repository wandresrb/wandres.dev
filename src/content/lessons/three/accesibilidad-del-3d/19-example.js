function aplicarPreferenciaDeMovimiento() {
  if (movimientoReducido) {
    // Nada que mueva el punto de vista sin que el usuario lo pida
    rotacionAutomatica = false;
    camaraSigueAlScroll = false;
    controls.enableDamping = false;      // sin inercia despues de soltar
    transicionesDeCamara.duracion = 0;   // los saltos son instantaneos

    // Lo que se mueve dentro de la escena puede quedarse, mas suave
    animaciones.escalaVelocidad = 0.5;
    particulas.visible = false;          // el ruido periferico si molesta
  } else {
    rotacionAutomatica = true;
    camaraSigueAlScroll = true;
    controls.enableDamping = true;
    transicionesDeCamara.duracion = 0.8;
    animaciones.escalaVelocidad = 1;
    particulas.visible = true;
  }
}
