load: async ({ store, meta, logger }) => {
  const etag = meta.get('etag');
  const res = await fetch(url, {
    headers: etag ? { 'If-None-Match': etag } : {},
  });

  if (res.status === 304) {
    logger.info('Sin cambios: conservo el store previo');
    return;
  }

  const nuevoEtag = res.headers.get('etag');
  if (nuevoEtag) meta.set('etag', nuevoEtag);
  // ... procesar la respuesta y actualizar el store
}
