// Esperar el final de una transicion concreta, con las tres defensas.
function finDeTransicion(el, propiedad) {
  return new Promise((resolve) => {
    function alTerminar(e) {
      if (e.target !== el) return;                 // no de un descendiente
      if (e.propertyName !== propiedad) return;    // no de otra propiedad
      limpiar();
      resolve('fin');
    }
    function alCancelar(e) {
      if (e.target !== el || e.propertyName !== propiedad) return;
      limpiar();
      resolve('cancelada');
    }
    function limpiar() {
      el.removeEventListener('transitionend', alTerminar);
      el.removeEventListener('transitioncancel', alCancelar);
    }
    el.addEventListener('transitionend', alTerminar);
    el.addEventListener('transitioncancel', alCancelar);
  });
}
