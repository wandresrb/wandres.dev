// Comprueba si una URL concreta se sirve realmente desde cache
(async (url) => {
  const medir = async (etiqueta, init) => {
    const t0 = performance.now();
    const r = await fetch(url, init);
    await r.arrayBuffer();
    const ms = performance.now() - t0;
    const e = performance.getEntriesByType('resource').filter(x => x.name === r.url).pop();
    return {
      intento: etiqueta,
      estado: r.status,
      ms: Math.round(ms),
      transferido: e ? e.transferSize : null,
      descomprimido: e ? e.decodedBodySize : null,
      desdeCache: e ? e.transferSize === 0 && e.decodedBodySize > 0 : null
    };
  };

  const a = await medir('primera, forzando red', { cache: 'reload' });
  const b = await medir('segunda, por defecto', {});
  const c = await medir('tercera, por defecto', {});
  console.table([a, b, c]);
  console.log(b.desdeCache
    ? 'La cache funciona: la segunda peticion no transfirio bytes.'
    : 'No se esta cacheando. Revisa las nueve causas en orden.');
})('/favicon.ico');
