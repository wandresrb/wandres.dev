// Desglose de la pintura de contenido mayor en sus cuatro subpartes
(() => {
  new PerformanceObserver(lista => {
    const lcp = lista.getEntries().at(-1);
    const nav = performance.getEntriesByType('navigation')[0];
    const ttfb = nav ? nav.responseStart : 0;

    let descubrimiento = 0, descarga = 0;
    if (lcp.url) {
      const rec = performance.getEntriesByType('resource').find(r => r.name === lcp.url);
      if (rec) {
        descubrimiento = Math.max(0, rec.requestStart - ttfb);
        descarga = Math.max(0, rec.responseEnd - rec.requestStart);
      }
    }
    const finRecurso = ttfb + descubrimiento + descarga;
    const render = Math.max(0, lcp.startTime - finRecurso);

    const tabla = [
      { tramo: '1 primer byte', ms: Math.round(ttfb) },
      { tramo: '2 descubrimiento', ms: Math.round(descubrimiento) },
      { tramo: '3 descarga', ms: Math.round(descarga) },
      { tramo: '4 render', ms: Math.round(render) }
    ].map(f => ({ ...f, porcentaje: Math.round(100 * f.ms / lcp.startTime) + '%' }));

    console.log('LCP total:', Math.round(lcp.startTime), 'ms');
    console.log('Elemento:', lcp.element);
    console.table(tabla);
    const peor = tabla.slice().sort((a, b) => b.ms - a.ms)[0];
    console.log('Tramo dominante:', peor.tramo, '->', peor.porcentaje);
  }).observe({ type: 'largest-contentful-paint', buffered: true });
})();
