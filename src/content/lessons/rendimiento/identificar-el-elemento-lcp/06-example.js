function informar(entrada) {
  const nav = performance.getEntriesByType('navigation')[0];
  const inicioActivacion = nav?.activationStart || 0;

  navigator.sendBeacon('/rum/lcp', JSON.stringify({
    valor: Math.max(0, entrada.startTime - inicioActivacion),
    selector: selectorDe(entrada.element),
    url: entrada.url || null,
    tamano: entrada.size,
    tipo: entrada.url ? 'imagen' : 'texto',
    ancho: innerWidth,
    ruta: location.pathname,
  }));
}
