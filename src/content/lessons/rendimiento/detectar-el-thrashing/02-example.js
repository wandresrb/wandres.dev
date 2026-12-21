// Deteccion de layout forzado en usuarios reales.
if (typeof PerformanceObserver !== 'undefined' &&
    PerformanceObserver.supportedEntryTypes?.includes('long-animation-frame')) {

  const observador = new PerformanceObserver((lista) => {
    for (const fotograma of lista.getEntries()) {
      for (const script of fotograma.scripts) {
        if (script.forcedStyleAndLayoutDuration < 5) continue;
        enviarMetrica({
          tipo: 'layout-forzado',
          ms: Math.round(script.forcedStyleAndLayoutDuration),
          fuente: script.sourceURL,
          funcion: script.sourceFunctionName,
          posicion: script.sourceCharPosition,
          disparador: script.invoker,       // p. ej. BUTTON#comprar.onclick
          tipoDisparador: script.invokerType, // p. ej. user-callback
          fotogramaMs: Math.round(fotograma.duration),
          bloqueoMs: Math.round(fotograma.blockingDuration),
        });
      }
    }
  });

  observador.observe({ type: 'long-animation-frame', buffered: true });
}

function enviarMetrica(datos) {
  navigator.sendBeacon('/rum', JSON.stringify(datos));
}
