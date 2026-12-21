function desglosarLCP(entrada) {
  const nav = performance.getEntriesByType('navigation')[0];
  const t0 = nav?.activationStart || 0;

  const lcp = Math.max(0, entrada.startTime - t0);
  const ttfb = Math.max(0, (nav?.responseStart || 0) - t0);

  // El recurso del elemento LCP, si lo hay.
  const recurso = entrada.url
    ? performance.getEntriesByType('resource').find((r) => r.name === entrada.url)
    : null;

  // Sin recurso, los dos tramos centrales valen cero y el tiempo
  // restante es todo retraso de renderizado.
  const inicio = recurso ? Math.max(0, (recurso.requestStart || recurso.startTime) - t0) : ttfb;
  const fin = recurso ? Math.max(0, recurso.responseEnd - t0) : ttfb;

  return {
    lcp: Math.round(lcp),
    ttfb: Math.round(ttfb),
    retrasoCarga: Math.round(Math.max(0, inicio - ttfb)),
    duracionCarga: Math.round(Math.max(0, fin - inicio)),
    retrasoRender: Math.round(Math.max(0, lcp - fin)),
  };
}
