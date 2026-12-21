new PerformanceObserver((lista) => {
  const e = lista.getEntries();
  const entrada = e[e.length - 1];
  const el = entrada.element;
  if (!el) return;

  const nav = performance.getEntriesByType('navigation')[0];
  const t0 = nav.activationStart || 0;
  const recursos = performance.getEntriesByType('resource')
    .sort((a, b) => a.startTime - b.startTime);
  const r = recursos.find((x) => x.name === entrada.url);
  const copias = recursos.filter((x) => x.name === entrada.url).length;
  const css = recursos.filter((x) => x.initiatorType === 'link' && x.name.endsWith('.css'));
  const cssBytes = css.reduce((s, x) => s + (x.encodedBodySize || 0), 0);

  const check = (ok, texto) => console.log(ok ? '[ok]' : '[X] ', texto);

  console.log('Elemento LCP:', el.tagName, '|', Math.round(entrada.startTime - t0) + 'ms');
  check(!!entrada.url, 'Es un recurso de red y no un bloque de texto');
  check(el.getAttribute('loading') !== 'lazy', 'Sin carga diferida');
  check(el.getAttribute('fetchpriority') === 'high', 'Con fetchpriority alto');
  check(!!el.getAttribute('width') && !!el.getAttribute('height'), 'Con width y height');
  check(copias === 1, 'Descargado una sola vez, no ' + copias);
  check(r ? new URL(r.name).origin === location.origin : false, 'Servido desde el mismo origen');
  check(r ? r.responseEnd > 0 : false, 'Con tiempos expuestos, hay Timing-Allow-Origin');
  check(r ? r.startTime - recursos[0].startTime < 100 : false,
    'Arranca junto al primer recurso');
  check(r ? (r.encodedBodySize || 0) > cssBytes : false,
    'La imagen pesa mas que el CSS bloqueante, ' +
    Math.round((r?.encodedBodySize || 0) / 1024) + ' KB frente a ' +
    Math.round(cssBytes / 1024) + ' KB');
  check(el.getBoundingClientRect().width * devicePixelRatio >= (el.naturalWidth || 0) * 0.5,
    'Sin sobredimensionar en exceso respecto al hueco');
}).observe({ type: 'largest-contentful-paint', buffered: true });
