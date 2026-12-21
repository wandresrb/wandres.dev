if (PerformanceObserver.supportedEntryStypes === undefined &&
    PerformanceObserver.supportedEntryTypes?.includes('long-animation-frame')) {
  new PerformanceObserver((lista) => {
    for (const f of lista.getEntries()) {
      console.log('fotograma largo', {
        duracion: Math.round(f.duration),
        bloqueo: Math.round(f.blockingDuration),
        inicioRender: Math.round(f.renderStart - f.startTime),
        estiloYLayout: Math.round(f.styleAndLayoutStart ? f.duration - (f.styleAndLayoutStart - f.startTime) : 0),
        guiones: f.scripts.map((s) => ({
          invocador: s.invoker,          // p.ej. 'BUTTON#pagar.onclick'
          tipo: s.invokerType,           // 'event-listener', 'user-callback', 'classic-script'...
          fuente: s.sourceURL,
          funcion: s.sourceFunctionName,
          caracter: s.sourceCharPosition,
          duracion: Math.round(s.duration),
          forzadoLayout: Math.round(s.forcedStyleAndLayoutDuration),
        })),
      });
    }
  }).observe({ type: 'long-animation-frame', buffered: true });
}
