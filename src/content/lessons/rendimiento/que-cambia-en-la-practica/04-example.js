const porProtocolo = performance.getEntriesByType('resource')
  .reduce((acc, r) => {
    const p = r.nextHopProtocol || 'desconocido';
    acc[p] = (acc[p] || 0) + 1;
    return acc;
  }, {});

console.table(porProtocolo);
