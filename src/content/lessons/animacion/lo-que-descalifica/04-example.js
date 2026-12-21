// Cuenta de fotogramas largos durante una interaccion.
// long-animation-frame informa de fotogramas de mas de 50 ms.
function contarFramesLargos(accion, ms = 2000) {
  return new Promise((resolve) => {
    let n = 0;
    const obs = new PerformanceObserver((lista) => { n += lista.getEntries().length; });
    try {
      obs.observe({ type: 'long-animation-frame', buffered: false });
    } catch {
      return resolve(null);   // el tipo de entrada no esta disponible
    }
    accion();
    setTimeout(() => { obs.disconnect(); resolve(n); }, ms);
  });
}
