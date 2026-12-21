// Auditoria de cabeceras de cache de todos los recursos de la pagina
(async () => {
  const urls = [...new Set(
    performance.getEntriesByType('resource')
      .map(e => e.name)
      .filter(u => u.startsWith('http'))
  )].slice(0, 60);

  const filas = await Promise.all(urls.map(async url => {
    try {
      const r = await fetch(url, { method: 'HEAD', cache: 'no-store' });
      const cc = r.headers.get('cache-control') || '';
      const maxAge = /max-age=(\d+)/.exec(cc)?.[1];
      return {
        recurso: url.split('/').pop().split('?')[0].slice(0, 34) || url,
        cacheControl: cc || '(ninguna)',
        dias: maxAge ? +(maxAge / 86400).toFixed(1) : null,
        etag: r.headers.get('etag') ? 'si' : 'no',
        lastModified: r.headers.get('last-modified') ? 'si' : 'no',
        vary: r.headers.get('vary') || '',
        edad: r.headers.get('age') || ''
      };
    } catch {
      return { recurso: url.slice(0, 34), cacheControl: '(error o CORS)' };
    }
  }));

  const sinCache = filas.filter(f => f.cacheControl === '(ninguna)');
  const cortos = filas.filter(f => f.dias !== null && f.dias < 1);
  console.table(filas);
  console.log('Sin Cache-Control:', sinCache.length, 'de', filas.length);
  console.log('Con menos de un dia de frescura:', cortos.length);
})();
