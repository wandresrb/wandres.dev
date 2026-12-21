function desgloseDeConexion(filtro = '') {
  return performance
    .getEntriesByType('resource')
    .filter((r) => r.name.includes(filtro))
    .map((r) => ({
      recurso: new URL(r.name).pathname.slice(0, 40),
      protocolo: r.nextHopProtocol || 'oculto',
      dns: Math.round(r.domainLookupEnd - r.domainLookupStart),
      tcp: Math.round(r.connectEnd - r.connectStart),
      tls: r.secureConnectionStart
        ? Math.round(r.connectEnd - r.secureConnectionStart)
        : 0,
      espera: Math.round(r.responseStart - r.requestStart),
      descarga: Math.round(r.responseEnd - r.responseStart),
      bytes: r.encodedBodySize,
    }));
}

console.table(desgloseDeConexion());
