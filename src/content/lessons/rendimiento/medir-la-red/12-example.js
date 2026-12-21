const orden = performance.getEntriesByType('resource')
  .sort((a, b) => a.startTime - b.startTime)
  .map((r) => ({
    url: r.name.split('/').pop().slice(0, 40),
    inicio: Math.round(r.startTime),
    fin: Math.round(r.responseEnd),
    tipo: r.initiatorType,
  }));

console.table(orden);
