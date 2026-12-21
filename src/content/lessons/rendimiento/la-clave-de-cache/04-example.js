const PARAMS_IRRELEVANTES = new Set([
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
  'gclid', 'fbclid', 'msclkid', 'mc_cid', 'mc_eid', 'ref', 'referrer',
  '_ga', 'igshid', 'ttclid',
]);

function normalizar(url) {
  const u = new URL(url);

  // 1. Fuera los parametros que no cambian la respuesta.
  for (const clave of [...u.searchParams.keys()]) {
    if (PARAMS_IRRELEVANTES.has(clave.toLowerCase())) u.searchParams.delete(clave);
  }

  // 2. Orden estable: ?a=1&b=2 y ?b=2&a=1 son la misma pagina.
  u.searchParams.sort();

  // 3. Host en minusculas y sin puerto por defecto.
  u.hostname = u.hostname.toLowerCase();

  // 4. Barra final consistente.
  if (u.pathname.length > 1 && u.pathname.endsWith('/')) {
    u.pathname = u.pathname.slice(0, -1);
  }

  // 5. El fragmento nunca llega al servidor, pero por si acaso.
  u.hash = '';

  return u;
}
