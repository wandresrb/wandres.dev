function vigilarTerceros(enviar) {
  if (!PerformanceObserver.supportedEntryTypes?.includes('long-animation-frame')) {
    return;   // No disponible en este motor.
  }

  const acumulado = new Map();

  new PerformanceObserver((lista) => {
    for (const fotograma of lista.getEntries()) {
      for (const guion of fotograma.scripts) {
        const url = guion.sourceURL || '(anonimo)';
        let origen;
        try {
          origen = new URL(url).origin;
        } catch {
          origen = '(en linea)';
        }
        const propio = origen === location.origin || origen === '(en linea)';

        const d = acumulado.get(origen) || { ms: 0, layoutMs: 0, veces: 0, propio };
        d.ms += guion.duration;
        d.layoutMs += guion.forcedStyleAndLayoutDuration || 0;
        d.veces += 1;
        acumulado.set(origen, d);
      }
    }
  }).observe({ type: 'long-animation-frame', buffered: true });

  // Enviar al salir, con el resto de datos de campo.
  addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'hidden') return;
    const filas = [...acumulado.entries()]
      .map(([origen, d]) => ({ origen, ...d, ms: Math.round(d.ms) }))
      .sort((a, b) => b.ms - a.ms);
    if (filas.length) enviar(filas);
  }, { once: false });
}

vigilarTerceros((filas) => {
  navigator.sendBeacon('/rum/terceros', JSON.stringify(filas));
});
