// Registro de saltos con los nodos responsables y el momento exacto
(() => {
  let total = 0;
  const eventos = [];

  new PerformanceObserver(lista => {
    for (const e of lista.getEntries()) {
      if (e.hadRecentInput) continue;
      total += e.value;
      const nodos = e.sources.map(s => ({
        nodo: s.node,
        de: s.previousRect.top + ',' + s.previousRect.left,
        a: s.currentRect.top + ',' + s.currentRect.left,
        desplazamientoY: Math.round(s.currentRect.top - s.previousRect.top)
      }));
      eventos.push({ ms: Math.round(e.startTime), valor: +e.value.toFixed(4), nodos });
      if (e.value > 0.05) {
        console.warn('Salto grande de', e.value.toFixed(4), 'en el ms', Math.round(e.startTime));
        console.table(nodos.map(({ nodo, ...r }) => r));
        nodos.forEach(n => console.log('  nodo:', n.nodo));
      }
    }
  }).observe({ type: 'layout-shift', buffered: true });

  window.saltos = () => {
    console.log('Acumulado:', total.toFixed(4), '|', eventos.length, 'saltos registrados');
    console.table(eventos.map(e => ({ ms: e.ms, valor: e.valor, nodos: e.nodos.length })));
    return eventos;
  };
  console.log('Registrando saltos. Ejecuta saltos() para el resumen.');
})();
