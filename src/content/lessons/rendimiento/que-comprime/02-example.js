// Ratio de compresion real de todos los recursos de la pagina.
const informe = performance.getEntriesByType('resource')
  .filter((r) => r.decodedBodySize > 0 && r.transferSize > 0)
  .map((r) => {
    const cabeceras = r.transferSize - r.encodedBodySize;   // aprox.
    return {
      recurso: r.name.split('/').pop().slice(0, 40),
      original: r.decodedBodySize,
      comprimido: r.encodedBodySize,
      ratio: (r.decodedBodySize / r.encodedBodySize).toFixed(2),
      cabeceras,
    };
  })
  .sort((a, b) => Number(a.ratio) - Number(b.ratio));

console.table(informe);
