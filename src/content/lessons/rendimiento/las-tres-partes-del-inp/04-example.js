new PerformanceObserver((lista) => {
  for (const e of lista.getEntries()) {
    if (!e.interactionId) continue;          // solo interacciones reales
    console.log({
      tipo: e.name,
      entradaMs: Math.round(e.processingStart - e.startTime),
      procesamientoMs: Math.round(e.processingEnd - e.processingStart),
      presentacionMs: Math.round(e.startTime + e.duration - e.processingEnd),
      totalMs: Math.round(e.duration),
    });
  }
}).observe({ type: 'event', durationThreshold: 40, buffered: true });
