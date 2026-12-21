// Deteccion de soporte y observacion de navegaciones blandas.
if (PerformanceObserver.supportedEntryTypes.includes('soft-navigation')) {
  new PerformanceObserver((lista) => {
    for (const nav of lista.getEntries()) {
      console.log('navegacion blanda', {
        url: nav.name,
        navigationId: nav.navigationId,
        interactionId: nav.interactionId,
        inicio: Math.round(nav.startTime),
      });
      // Aqui se finalizan y envian las metricas de la URL anterior,
      // y se reinicia la medicion para la nueva.
    }
  }).observe({ type: 'soft-navigation', buffered: true });
}
