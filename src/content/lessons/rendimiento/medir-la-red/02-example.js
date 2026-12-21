function desglose(entrada) {
  const t = entrada;
  const conexionNueva = t.connectEnd > t.connectStart;

  return {
    url: t.name,
    tipo: t.initiatorType,
    protocolo: t.nextHopProtocol,       // 'h2', 'h3', 'http/1.1'
    conexionNueva,
    redireccion: Math.round(t.redirectEnd - t.redirectStart),
    dns:         Math.round(t.domainLookupEnd - t.domainLookupStart),
    conexion:    Math.round(t.connectEnd - t.connectStart),
    tls:         t.secureConnectionStart > 0
                   ? Math.round(t.connectEnd - t.secureConnectionStart)
                   : 0,
    espera:      Math.round(t.responseStart - t.requestStart),
    descarga:    Math.round(t.responseEnd - t.responseStart),
    total:       Math.round(t.duration),
    bytes:       t.encodedBodySize,
    desdeCache:  t.transferSize === 0 && t.decodedBodySize > 0,
  };
}

const recursos = performance.getEntriesByType('resource').map(desglose);
console.table(recursos);
