// Observador manual de interacciones con umbral bajo, para depurar.
new PerformanceObserver((lista) => {
  for (const e of lista.getEntries()) {
    if (!e.interactionId) continue;          // descarta eventos sin interaccion
    const retrasoEntrada = e.processingStart - e.startTime;
    const procesamiento  = e.processingEnd - e.processingStart;
    const presentacion   = e.startTime + e.duration - e.processingEnd;
    console.log(e.name, Math.round(e.duration), 'ms', {
      retrasoEntrada: Math.round(retrasoEntrada),
      procesamiento: Math.round(procesamiento),
      presentacion: Math.round(presentacion),
    });
  }
}).observe({ type: 'event', durationThreshold: 16, buffered: true });
