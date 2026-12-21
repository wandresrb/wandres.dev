// Desglose por fases de cada interaccion, agrupado por interactionId
(() => {
  const porInteraccion = new Map();

  new PerformanceObserver(lista => {
    for (const e of lista.getEntries()) {
      if (!e.interactionId) continue;
      const g = porInteraccion.get(e.interactionId) || { eventos: [], inicio: Infinity, fin: 0 };
      g.eventos.push(e);
      g.inicio = Math.min(g.inicio, e.startTime);
      g.fin = Math.max(g.fin, e.startTime + e.duration);
      porInteraccion.set(e.interactionId, g);
    }
  }).observe({ type: 'event', buffered: true, durationThreshold: 16 });

  window.desgloseInteracciones = () => {
    const filas = [];
    for (const [id, g] of porInteraccion) {
      // El evento mas largo del grupo aporta el desglose de fases
      const e = g.eventos.slice().sort((a, b) => b.duration - a.duration)[0];
      const entrada = e.processingStart - e.startTime;
      const proceso = e.processingEnd - e.processingStart;
      const presentacion = (e.startTime + e.duration) - e.processingEnd;
      filas.push({
        id,
        tipo: e.name,
        totalMs: Math.round(g.fin - g.inicio),
        entradaMs: Math.round(entrada),
        procesoMs: Math.round(proceso),
        presentacionMs: Math.round(presentacion),
        dominante: [['entrada', entrada], ['proceso', proceso], ['presentacion', presentacion]]
          .sort((a, b) => b[1] - a[1])[0][0],
        destino: e.target?.tagName?.toLowerCase() +
          (e.target?.id ? '#' + e.target.id : '') || '(desconocido)'
      });
    }
    filas.sort((a, b) => b.totalMs - a.totalMs);
    console.table(filas.slice(0, 20));

    const cuenta = {};
    for (const f of filas) cuenta[f.dominante] = (cuenta[f.dominante] || 0) + 1;
    console.log('Fase dominante por numero de interacciones:', cuenta);
    return filas;
  };

  console.log('Midiendo interacciones. Ejecuta desgloseInteracciones() cuando hayas usado la pagina.');
})();
