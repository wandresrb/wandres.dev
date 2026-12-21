export default {
  async fetch(peticion) {
    const acepta = peticion.headers.get('Accept') || '';
    const formato = acepta.includes('image/avif') ? 'avif'
      : acepta.includes('image/webp') ? 'webp'
      : 'jpg';

    const url = new URL(peticion.url);
    url.pathname = url.pathname.replace(/\.[a-z0-9]+$/i, '.' + formato);

    const respuesta = await fetch(url.toString(), {
      cf: { cacheEverything: true, cacheTtl: 31536000 },
    });

    const salida = new Response(respuesta.body, respuesta);
    salida.headers.set('Vary', 'Accept');
    salida.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    return salida;
  },
};
