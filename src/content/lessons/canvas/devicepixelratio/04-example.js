function alCambiarDensidad(callback) {
  let mql;
  function suscribir() {
    const dpr = window.devicePixelRatio;
    // Consulta que solo es cierta mientras el ratio siga siendo exactamente este
    mql = matchMedia(`(resolution: ${dpr}dppx)`);
    mql.addEventListener('change', alCambiar, { once: true });
  }
  function alCambiar() {
    callback(window.devicePixelRatio);
    suscribir();     // hay que reconstruir la consulta con el valor nuevo
  }
  suscribir();
  return () => mql.removeEventListener('change', alCambiar);
}

alCambiarDensidad(dpr => {
  console.log('Nueva densidad:', dpr);
  redimensionar();
});
