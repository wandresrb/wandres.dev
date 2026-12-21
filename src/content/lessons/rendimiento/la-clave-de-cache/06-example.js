// Anadir dimensiones controlando la cardinalidad.
function claveDeCache(peticion) {
  const u = normalizar(peticion.url);

  // Pais -> 4 cubetas, no 200. La respuesta solo cambia por moneda.
  const pais = (peticion.headers.get('cf-ipcountry') || 'XX').toUpperCase();
  const zona = pais === 'ES' ? 'es'
             : ['PT', 'FR', 'IT', 'DE'].includes(pais) ? 'eur'
             : ['MX', 'AR', 'CO', 'CL'].includes(pais) ? 'latam'
             : 'resto';
  u.searchParams.set('__zona', zona);

  // Dispositivo -> 2 cubetas, no miles de cadenas de agente.
  const ua = peticion.headers.get('user-agent') || '';
  u.searchParams.set('__disp', /Mobi|Android|iPhone/i.test(ua) ? 'm' : 'd');

  // Idioma -> las 3 que soportas, no las 40 combinaciones de Accept-Language.
  const idiomas = (peticion.headers.get('accept-language') || '').toLowerCase();
  const idioma = idiomas.startsWith('ca') ? 'ca'
               : idiomas.startsWith('en') ? 'en'
               : 'es';
  u.searchParams.set('__idioma', idioma);

  return new Request(u.toString(), peticion);
}
