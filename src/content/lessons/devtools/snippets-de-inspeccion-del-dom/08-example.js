// Auditoria rapida de los fallos de accesibilidad mas comunes
(async () => {
  const problemas = [];
  const anota = (tipo, els) => els.forEach(el => problemas.push({ tipo, html: el.outerHTML.slice(0, 90), nodo: el }));

  anota('img sin alt', [...document.querySelectorAll('img:not([alt])')]);
  anota('enlace sin destino', [...document.querySelectorAll('a:not([href])')].filter(a => !a.getAttribute('role')));
  anota('campo sin etiqueta', [...document.querySelectorAll('input:not([type=hidden]), select, textarea')]
    .filter(el => !el.labels?.length && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby')));
  anota('rol interactivo sin foco', [...document.querySelectorAll('[role=button],[role=link],[role=checkbox],[role=tab]')]
    .filter(el => el.tabIndex < 0 && !el.matches('a[href], button, input, select, textarea')));
  anota('aria-hidden con contenido enfocable', [...document.querySelectorAll('[aria-hidden="true"]')]
    .filter(el => el.querySelector('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])')));

  const enc = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(h => +h.tagName[1]);
  for (let i = 1; i < enc.length; i++) if (enc[i] - enc[i - 1] > 1) { console.warn('salto de nivel de encabezado en la posicion', i, enc.slice(Math.max(0, i - 2), i + 2)); break; }
  if (document.querySelectorAll('h1').length !== 1) console.warn('numero de h1:', document.querySelectorAll('h1').length);
  if (!document.querySelector('main')) console.warn('no hay landmark main');
  if (!document.documentElement.lang) console.warn('el elemento html no declara lang');

  console.table(problemas);
  return problemas;
})();
