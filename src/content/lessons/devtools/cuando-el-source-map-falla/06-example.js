console.table(
  performance.getEntriesByType('resource')
    .filter(r => r.name.endsWith('.map'))
    .map(r => ({ mapa: r.name.split('/').pop(), kb: Math.round(r.transferSize / 1024) }))
);
