// Ejecutar en la pagina, sobre la entrada de navegacion.
new PerformanceObserver((lista) => {
  for (const nav of lista.getEntries()) {
    if (!nav.workerStart) {
      console.log('Esta navegacion no paso por el service worker');
      continue;
    }
    console.log({
      arranqueDelWorker: Math.round(nav.fetchStart - nav.workerStart),
      respuesta: Math.round(nav.responseStart - nav.fetchStart),
      total: Math.round(nav.responseStart - nav.startTime),
    });
  }
}).observe({ type: 'navigation', buffered: true });
