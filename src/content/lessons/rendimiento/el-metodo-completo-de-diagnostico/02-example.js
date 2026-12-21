// Descomposicion del LCP en sus cuatro partes.
new PerformanceObserver((lista) => {
  const entradas = lista.getEntries();
  const lcp = entradas[entradas.length - 1];
  const nav = performance.getEntriesByType('navigation')[0];
  const ttfb = nav ? nav.responseStart : 0;

  // Si el elemento es una imagen, su entrada de recurso tiene los tiempos.
  const recurso = lcp.url
    ? performance.getEntriesByName(lcp.url).at(-1)
    : null;

  const inicioCarga = recurso ? recurso.requestStart : ttfb;
  const finCarga = recurso ? recurso.responseEnd : ttfb;

  console.table({
    ttfb: Math.round(ttfb),
    retrasoDeCarga: Math.round(inicioCarga - ttfb),
    tiempoDeCarga: Math.round(finCarga - inicioCarga),
    retrasoDeRender: Math.round(lcp.startTime - finCarga),
    total: Math.round(lcp.startTime),
    elemento: lcp.element?.tagName,
    url: lcp.url || '(texto)',
  });
}).observe({ type: 'largest-contentful-paint', buffered: true });
