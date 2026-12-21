new PerformanceObserver((lista) => {
  for (const e of lista.getEntries()) {
    if (!e.interactionId) continue;
    const retrasoEntrada = e.processingStart - e.startTime;
    const procesamiento = e.processingEnd - e.processingStart;
    const presentacion = e.startTime + e.duration - e.processingEnd;
    if (e.duration < 100) continue;
    console.log(e.name, {
      total: Math.round(e.duration),
      retrasoEntrada: Math.round(retrasoEntrada),
      procesamiento: Math.round(procesamiento),
      presentacion: Math.round(presentacion),
      objetivo: e.target?.tagName,
    });
  }
}).observe({ type: 'event', durationThreshold: 16, buffered: true });
