// Cuenta las cargas que se abandonan antes de que llegue a haber LCP.
(function medirAbandonoDeCarga() {
  let lcpVisto = false;
  const inicio = performance.now();

  try {
    new PerformanceObserver((lista) => {
      if (lista.getEntries().length) lcpVisto = true;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
  } catch {
    return;   // No soportado: no se informa nada.
  }

  const informar = () => {
    if (document.visibilityState !== 'hidden') return;
    if (lcpVisto) return;
    // La pagina se oculta y aun no habia LCP: carga abandonada.
    navigator.sendBeacon('/rum/abandono', JSON.stringify({
      ruta: location.pathname,
      msHastaAbandono: Math.round(performance.now() - inicio),
      claseDispositivo: window.__claseDispositivo ?? 'desconocida',
      conexion: navigator.connection?.effectiveType ?? null,
    }));
  };

  document.addEventListener('visibilitychange', informar, { once: true });
})();
