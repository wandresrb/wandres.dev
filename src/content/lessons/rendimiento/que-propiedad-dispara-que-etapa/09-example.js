new PerformanceObserver((lista) => {
  for (const f of lista.getEntries()) {
    console.table([{
      inicio: Math.round(f.startTime),
      total: Math.round(f.duration),
      script: Math.round(f.renderStart - f.startTime),
      renderizado: Math.round(f.startTime + f.duration - f.renderStart),
      estiloYLayout: Math.round(f.startTime + f.duration - f.styleAndLayoutStart),
      bloqueante: Math.round(f.blockingDuration),
    }]);
  }
}).observe({ type: 'long-animation-frame', buffered: true });
