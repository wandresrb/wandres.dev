let ultima = null;
new PerformanceObserver((l) => {
  const e = l.getEntries();
  ultima = e[e.length - 1];
}).observe({ type: 'largest-contentful-paint', buffered: true });

addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && ultima) {
    imprimirDesglose(desglosarLCP(ultima));
  }
}, { once: true });
