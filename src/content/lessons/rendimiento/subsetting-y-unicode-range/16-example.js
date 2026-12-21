const fuentes = performance.getEntriesByType('resource').filter((r) => /\.woff2?(\?|$)/.test(r.name));
console.log('ficheros de fuente:', fuentes.length);
console.log('total KB:', Math.round(fuentes.reduce((s, r) => s + r.encodedBodySize, 0) / 1024));
