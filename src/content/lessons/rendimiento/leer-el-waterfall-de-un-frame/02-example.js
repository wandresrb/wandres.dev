const fotogramasMalos = [];

new PerformanceObserver((lista) => {
  for (const f of lista.getEntries()) {
    fotogramasMalos.push({
      inicio: Math.round(f.startTime),
      total: Math.round(f.duration),
      script: Math.round(f.renderStart - f.startTime),
      estiloYLayout: Math.round(f.startTime + f.duration - f.styleAndLayoutStart),
      bloqueante: Math.round(f.blockingDuration),
      culpable: f.scripts?.[0]?.sourceURL?.split('/').pop() ?? null,
    });
  }
}).observe({ type: 'long-animation-frame', buffered: true });

addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && fotogramasMalos.length) {
    navigator.sendBeacon('/rum-fotogramas', JSON.stringify(fotogramasMalos.slice(0, 30)));
  }
});
