// Desglose del timing de todas las peticiones, en una tabla
(() => {
  const filas = performance.getEntriesByType('resource').map(e => {
    const f = n => Math.round(n) || 0;
    return {
      recurso: e.name.split('/').pop().split('?')[0].slice(0, 32) || e.name,
      protocolo: e.nextHopProtocol || '',
      cola: f(e.domainLookupStart - e.startTime),
      dns: f(e.domainLookupEnd - e.domainLookupStart),
      conexion: f(e.secureConnectionStart > 0 ? e.secureConnectionStart - e.connectStart : e.connectEnd - e.connectStart),
      tls: f(e.secureConnectionStart > 0 ? e.connectEnd - e.secureConnectionStart : 0),
      espera: f(e.responseStart - e.requestStart),
      descarga: f(e.responseEnd - e.responseStart),
      total: f(e.duration)
    };
  }).sort((a, b) => b.total - a.total);
  console.table(filas.slice(0, 25));

  const suma = c => filas.reduce((s, f) => s + f[c], 0);
  console.table([{
    colaTotal: suma('cola'), dnsTotal: suma('dns'), conexionTotal: suma('conexion'),
    tlsTotal: suma('tls'), esperaTotal: suma('espera'), descargaTotal: suma('descarga')
  }]);
})();
