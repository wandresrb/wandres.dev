const fuentes = performance.getEntriesByType('resource')
  .filter((r) => /\.(woff2?|ttf|otf)(\?|$)/.test(r.name))
  .map((r) => ({
    fichero: r.name.split('/').pop().slice(0, 32),
    inicio: Math.round(r.startTime),
    espera: Math.round(r.responseStart - r.startTime),
    descarga: Math.round(r.responseEnd - r.responseStart),
    kb: Math.round(r.encodedBodySize / 1024),
  }));

console.table(fuentes);
console.log('primer glifo listo hacia', Math.round(Math.max(...fuentes.map((f) => f.inicio + f.espera + f.descarga))), 'ms');
