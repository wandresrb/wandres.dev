// Inventario del JavaScript cargado, con transferido y descomprimido
(() => {
  const scripts = performance.getEntriesByType('resource')
    .filter(e => e.initiatorType === 'script' || /\.m?js(\?|$)/.test(e.name));

  const filas = scripts.map(e => {
    let origen; try { origen = new URL(e.name).origin; } catch { origen = '-'; }
    return {
      fichero: e.name.split('/').pop().split('?')[0].slice(0, 42),
      origen: origen === location.origin ? '(propio)' : origen.replace(/^https?:\/\//, ''),
      transferidoKB: Math.round((e.transferSize || 0) / 1024),
      descomprimidoKB: Math.round((e.decodedBodySize || 0) / 1024),
      ratio: e.decodedBodySize
        ? +(e.decodedBodySize / Math.max(1, e.transferSize)).toFixed(1)
        : null,
      msDescarga: Math.round(e.duration)
    };
  }).sort((a, b) => b.descomprimidoKB - a.descomprimidoKB);

  console.table(filas);

  const suma = (c) => filas.reduce((s, f) => s + (f[c] || 0), 0);
  const propios = filas.filter(f => f.origen === '(propio)');
  const terceros = filas.filter(f => f.origen !== '(propio)');
  console.table([{
    ficheros: filas.length,
    transferidoTotalKB: suma('transferidoKB'),
    descomprimidoTotalKB: suma('descomprimidoKB'),
    propiosKB: propios.reduce((s, f) => s + f.descomprimidoKB, 0),
    tercerosKB: terceros.reduce((s, f) => s + f.descomprimidoKB, 0)
  }]);

  const sinComprimir = filas.filter(f => f.ratio !== null && f.ratio < 1.5 && f.descomprimidoKB > 20);
  if (sinComprimir.length) {
    console.warn('Ficheros grandes que parecen no estar comprimidos:');
    console.table(sinComprimir);
  }
})();
