const intro = construirIntro(seccion);

intro.play();

// Saltar al final si el usuario ya la ha visto en esta sesion.
if (yaVista) intro.seek('listo').pause();

// Reaccionar a un punto concreto sin acoplarse a los tiempos.
intro.eventCallback('onUpdate', () => {
  if (intro.currentLabel() === 'contenidoVisible') activarScroll();
});
