// Auditoria de pistas de recursos. Ejecutar tras el evento de carga.
const pistas = [...document.querySelectorAll(
  'link[rel="preload"], link[rel="modulepreload"], link[rel="prefetch"], link[rel="preconnect"]',
)].map((l) => ({
  rel: l.rel,
  as: l.getAttribute('as') || (l.rel === 'modulepreload' ? 'script' : ''),
  url: l.href ? new URL(l.href, location.href).href : '',
  crossorigin: l.hasAttribute('crossorigin'),
}));

const recursos = performance.getEntriesByType('resource');
const cuenta = recursos.reduce((m, r) => m.set(r.name, (m.get(r.name) || 0) + 1), new Map());

// El HTML tal como llego, para detectar precargas redundantes.
const htmlBruto = await fetch(location.href, { cache: 'reload' }).then((r) => r.text());

const apariciones = (texto, aguja) => texto.split(aguja).length - 1;

for (const p of pistas) {
  const veces = cuenta.get(p.url) || 0;
  const ruta = p.url.replace(location.origin, '');
  const problemas = [];

  if (p.rel === 'preload' && !p.as) problemas.push('SIN as: doble descarga segura');
  if (p.as === 'font' && !p.crossorigin) problemas.push('FUENTE sin crossorigin: doble descarga');
  if (p.rel !== 'preconnect' && veces === 0) problemas.push('NUNCA USADA: bytes tirados');
  if (veces > 1) problemas.push(`DUPLICADA: ${veces} descargas`);
  // La propia etiqueta de precarga ya cuenta una aparicion.
  // Dos o mas significa que hay ademas una referencia que el escaner ve.
  if (p.rel === 'preload' && apariciones(htmlBruto, ruta) > 1)
    problemas.push('REDUNDANTE: el escaner ya la descubre');

  console.log(problemas.length ? '[X]' : '[ok]', p.rel, p.as, ruta, problemas.join(' | '));
}
