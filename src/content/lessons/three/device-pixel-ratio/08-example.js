export function vigilarRelacionDePixeles(alCambiar) {
  let consulta = null;

  function suscribir() {
    if (consulta) consulta.removeEventListener('change', alCambiarInterno);
    consulta = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    consulta.addEventListener('change', alCambiarInterno, { once: true });
  }

  function alCambiarInterno() {
    alCambiar(window.devicePixelRatio);
    suscribir();                 // la consulta anterior ya no sirve
  }

  suscribir();
  return () => consulta && consulta.removeEventListener('change', alCambiarInterno);
}
