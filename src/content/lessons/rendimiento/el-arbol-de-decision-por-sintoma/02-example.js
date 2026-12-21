// Triaje de rama. Pegar, interactuar 5 s, leer.
const estado = { lcp: 0, inp: 0, cls: 0, fotogramaPeor: 0 };

new PerformanceObserver((l) => {
  const e = l.getEntries().at(-1);
  estado.lcp = Math.round(e.startTime);
  estado.elementoLcp = e.element?.tagName + (e.url ? ' ' + e.url.slice(-40) : '');
}).observe({ type: 'largest-contentful-paint', buffered: true });

new PerformanceObserver((l) => {
  for (const e of l.getEntries()) {
    if (e.interactionId && e.duration > estado.inp) {
      estado.inp = Math.round(e.duration);
      estado.objetivoInp = e.target?.tagName;
    }
  }
}).observe({ type: 'event', durationThreshold: 16, buffered: true });

new PerformanceObserver((l) => {
  for (const e of l.getEntries()) {
    if (!e.hadRecentInput) estado.cls += e.value;
  }
}).observe({ type: 'layout-shift', buffered: true });

// Fotogramas largos: la senal del scroll a tirones, que no tiene Core Web Vital.
if (PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')) {
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) {
      estado.fotogramaPeor = Math.max(estado.fotogramaPeor, Math.round(e.duration));
    }
  }).observe({ type: 'long-animation-frame', buffered: true });
}

setTimeout(() => {
  estado.cls = +estado.cls.toFixed(3);
  estado.memoriaMB = performance.memory
    ? Math.round(performance.memory.usedJSHeapSize / 1048576)
    : 'no disponible';
  console.table(estado);
}, 5000);
