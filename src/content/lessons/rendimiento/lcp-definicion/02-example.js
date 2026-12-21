// Observar todos los candidatos y ver como cambia el elemento.
new PerformanceObserver((lista) => {
  for (const entrada of lista.getEntries()) {
    console.log(
      'candidato LCP a', Math.round(entrada.startTime), 'ms',
      '| tamano', entrada.size,
      '| elemento', entrada.element,
      '| url', entrada.url || 'sin recurso',
    );
  }
}).observe({ type: 'largest-contentful-paint', buffered: true });
