// Que recursos vinieron de la cache y cuanto ahorraron
(() => {
  const r = performance.getEntriesByType('resource');
  const deCache = r.filter(e => e.transferSize === 0 && e.decodedBodySize > 0);
  const deRed = r.filter(e => e.transferSize > 0);
  console.table([{
    total: r.length,
    desdeCache: deCache.length,
    desdeRed: deRed.length,
    kbAhorrados: Math.round(deCache.reduce((s, e) => s + e.decodedBodySize, 0) / 1024),
    kbTransferidos: Math.round(deRed.reduce((s, e) => s + e.transferSize, 0) / 1024)
  }]);
  console.table(deCache.map(e => ({ recurso: e.name.split('/').pop().slice(0, 45), kb: Math.round(e.decodedBodySize / 1024) })).slice(0, 20));
})();
