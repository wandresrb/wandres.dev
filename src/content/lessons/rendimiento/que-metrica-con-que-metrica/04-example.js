(function detectarClicsRepetidos() {
  const recientes = new WeakMap();
  const VENTANA = 1200;
  const UMBRAL = 3;

  addEventListener('pointerdown', (e) => {
    const objetivo = e.target.closest('button, a, [role="button"], input, label');
    if (!objetivo) return;

    const ahora = performance.now();
    const previos = (recientes.get(objetivo) || []).filter((t) => ahora - t < VENTANA);
    previos.push(ahora);
    recientes.set(objetivo, previos);

    if (previos.length === UMBRAL) {
      navigator.sendBeacon('/rum/friccion', JSON.stringify({
        tipo: 'clics-repetidos',
        ruta: location.pathname,
        elemento: objetivo.tagName + (objetivo.id ? '#' + objetivo.id : ''),
        texto: (objetivo.textContent || '').trim().slice(0, 40),
        clase: window.__claseDispositivo ?? 'desconocida',
      }));
    }
  }, { capture: true, passive: true });
})();
