const precargadas = [...document.querySelectorAll('link[rel="preload"][as="font"]')]
.map((l) => l.href);

const descargadas = performance.getEntriesByType('resource')
.filter((r) => /\.woff2?(\?|$)/.test(r.name));

console.table(precargadas.map((url) => {
const coincidencias = descargadas.filter((r) => r.name === url);
return {
    fichero: url.split('/').pop(),
    peticiones: coincidencias.length,
    diagnostico:
      coincidencias.length === 0 ? 'PRECARGADA Y NO USADA'
      : coincidencias.length > 1 ? 'DUPLICADA: revisa crossorigin'
      : 'correcta',
};
}));

const noPrecargadas = descargadas.filter((r) => !precargadas.includes(r.name));
if (noPrecargadas.length) {
console.log('descargadas sin precargar:', noPrecargadas.map((r) => ({
    fichero: r.name.split('/').pop(),
    inicioMs: Math.round(r.startTime),
    kb: Math.round(r.encodedBodySize / 1024),
})));
}
