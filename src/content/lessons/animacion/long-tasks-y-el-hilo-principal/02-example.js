new PerformanceObserver((lista) => {
  for (const e of lista.getEntries()) {
    console.warn(`tarea larga de ${e.duration.toFixed(0)} ms`);
  }
}).observe({ type: "longtask", buffered: true });
