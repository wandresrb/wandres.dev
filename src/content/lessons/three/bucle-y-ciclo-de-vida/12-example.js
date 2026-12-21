export function gestionarActividad(renderer, frame, contenedor, reloj) {
  let visibleEnPantalla = true;
  let pestanaActiva = !document.hidden;

  function evaluar() {
    const debeCorrer = visibleEnPantalla && pestanaActiva;
    if (debeCorrer) {
      // Descarta el tiempo acumulado durante la pausa.
      // Sin esto, el primer frame aplica un delta gigante.
      reloj.reset();
      renderer.setAnimationLoop(frame);
    } else {
      renderer.setAnimationLoop(null);
    }
  }

  const io = new IntersectionObserver(([e]) => {
    visibleEnPantalla = e.isIntersecting;
    evaluar();
  });
  io.observe(contenedor);

  function alCambiarVisibilidad() {
    pestanaActiva = !document.hidden;
    evaluar();
  }
  document.addEventListener('visibilitychange', alCambiarVisibilidad);

  evaluar();

  return () => {
    io.disconnect();
    document.removeEventListener('visibilitychange', alCambiarVisibilidad);
    renderer.setAnimationLoop(null);
  };
}
