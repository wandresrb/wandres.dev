// Registra cada desplazamiento con su puntuacion y los elementos implicados.
new PerformanceObserver((lista) => {
  for (const entrada of lista.getEntries()) {
    if (entrada.hadRecentInput) continue;    // entrada discreta reciente
    console.log(
      'desplazamiento', entrada.value.toFixed(4),
      'a', Math.round(entrada.startTime), 'ms',
      entrada.sources.map((s) => s.node),
    );
  }
}).observe({ type: 'layout-shift', buffered: true });
