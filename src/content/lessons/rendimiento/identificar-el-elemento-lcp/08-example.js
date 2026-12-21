// Diagnostico rapido en consola: todos los candidatos, en orden.
new PerformanceObserver((l) => {
  l.getEntries().forEach((e, i) => console.log(
    'candidato', i + 1,
    Math.round(e.startTime) + 'ms',
    'area', e.size,
    e.url ? e.url.split('/').pop() : 'texto',
    e.element,
  ));
}).observe({ type: 'largest-contentful-paint', buffered: true });
