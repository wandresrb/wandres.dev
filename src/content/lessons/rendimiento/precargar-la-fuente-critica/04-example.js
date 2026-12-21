const n = performance.getEntriesByType('resource').filter((r) => r.name.includes('cuerpo.woff2')).length;
console.log(n === 1 ? 'una sola descarga' : `DUPLICADA: ${n} peticiones`);
