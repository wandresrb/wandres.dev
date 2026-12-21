// Recursos descargados, ordenados por bytes transferidos
(() => {
  const r = performance.getEntriesByType('resource');
  const filas = r.map(e => ({
    recurso: e.name.split('/').pop().split('?')[0].slice(0, 45) || e.name,
    tipo: e.initiatorType,
    protocolo: e.nextHopProtocol || '',
    kbRed: Math.round((e.transferSize || 0) / 1024),
    kbDescomprimido: Math.round((e.decodedBodySize || 0) / 1024),
    ms: Math.round(e.duration),
    cache: e.transferSize === 0 && e.decodedBodySize > 0 ? 'si' : ''
  })).sort((a, b) => b.kbRed - a.kbRed);

  console.table(filas.slice(0, 25));
  const total = filas.reduce((s, f) => s + f.kbRed, 0);
  const porTipo = {};
  filas.forEach(f => { porTipo[f.tipo] = (porTipo[f.tipo] || 0) + f.kbRed; });
  console.table(Object.entries(porTipo).sort((a, b) => b[1] - a[1]).map(([tipo, kb]) => ({ tipo, kb, porcentaje: Math.round(kb / total * 100) + '%' })));
  console.log('total transferido:', total, 'kB en', filas.length, 'recursos');
})();
