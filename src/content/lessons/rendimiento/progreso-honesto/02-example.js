// Indicador con retardo de aparicion y duracion minima.
function crearIndicador(el, { retardo = 250, minimo = 300 } = {}) {
  let temporizador = null;
  let mostradoEn = 0;

  return {
    empezar() {
      temporizador = setTimeout(() => {
        mostradoEn = performance.now();
        el.hidden = false;
      }, retardo);
    },
    terminar() {
      clearTimeout(temporizador);
      if (mostradoEn === 0) return;          // nunca llego a mostrarse
      const visible = performance.now() - mostradoEn;
      const espera = Math.max(0, minimo - visible);
      setTimeout(() => {
        el.hidden = true;
        mostradoEn = 0;
      }, espera);
    },
  };
}
