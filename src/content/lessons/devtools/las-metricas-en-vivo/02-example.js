// Vigilante de las tres metricas principales, con el elemento responsable
(() => {
  const estado = { lcp: null, cls: 0, inp: 0, interacciones: [] };

  new PerformanceObserver(l => {
    const e = l.getEntries().at(-1);
    estado.lcp = {
      ms: Math.round(e.startTime),
      elemento: e.element,
      url: e.url || '(nodo de texto)',
      tamano: e.size
    };
  }).observe({ type: 'largest-contentful-paint', buffered: true });

  new PerformanceObserver(l => {
    for (const e of l.getEntries()) {
      if (e.hadRecentInput) continue;
      estado.cls += e.value;
      if (e.value > 0.01) {
        console.warn('Salto de', e.value.toFixed(4), 'afectando a',
          e.sources.map(s => s.node));
      }
    }
  }).observe({ type: 'layout-shift', buffered: true });

  new PerformanceObserver(l => {
    for (const e of l.getEntries()) {
      if (!e.interactionId) continue;
      const d = Math.round(e.duration);
      estado.interacciones.push({ tipo: e.name, ms: d, destino: e.target });
      if (d > estado.inp) estado.inp = d;
    }
  }).observe({ type: 'event', buffered: true, durationThreshold: 16 });

  window.metricas = () => {
    console.log('LCP:', estado.lcp?.ms, 'ms sobre', estado.lcp?.elemento);
    console.log('CLS acumulado:', estado.cls.toFixed(4));
    console.log('Peor interaccion:', estado.inp, 'ms');
    console.table(estado.interacciones.sort((a, b) => b.ms - a.ms).slice(0, 12));
    return estado;
  };

  console.log('Midiendo. Usa la pagina y ejecuta metricas()');
})();
