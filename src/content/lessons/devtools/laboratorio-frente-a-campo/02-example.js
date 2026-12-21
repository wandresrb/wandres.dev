// Recogida de metricas de campo con las dimensiones que hacen falta para actuar
(() => {
  const cola = [];
  const enviar = () => {
    if (!cola.length) return;
    const cuerpo = JSON.stringify({
      // Dimensiones sin las cuales el dato agregado no sirve para nada
      ruta: location.pathname,
      version: window.__VERSION_APP ?? 'desconocida',
      dispositivo: {
        nucleos: navigator.hardwareConcurrency ?? null,
        memoriaGB: navigator.deviceMemory ?? null,
        dpr: devicePixelRatio,
        ancho: innerWidth
      },
      conexion: navigator.connection?.effectiveType ?? null,
      ahorroDatos: navigator.connection?.saveData ?? null,
      tipoNavegacion: performance.getEntriesByType('navigation')[0]?.type ?? null,
      recargas: performance.getEntriesByType('navigation')[0]?.type === 'reload',
      msDesdeCarga: Math.round(performance.now()),
      metricas: cola.splice(0)
    });
    // sendBeacon sobrevive a que la pagina se cierre
    navigator.sendBeacon?.('/telemetria/vitals', cuerpo);
  };

  const anota = (nombre, valor, extra = {}) =>
    cola.push({ nombre, valor: Math.round(valor * 1000) / 1000, ...extra });

  new PerformanceObserver(l => {
    const e = l.getEntries().at(-1);
    anota('lcp', e.startTime, {
      elemento: e.element?.tagName?.toLowerCase() ?? null,
      url: e.url ? e.url.split('/').pop() : null
    });
  }).observe({ type: 'largest-contentful-paint', buffered: true });

  let cls = 0;
  new PerformanceObserver(l => {
    for (const e of l.getEntries()) if (!e.hadRecentInput) cls += e.value;
  }).observe({ type: 'layout-shift', buffered: true });

  let peorInp = 0;
  new PerformanceObserver(l => {
    for (const e of l.getEntries()) {
      if (e.interactionId && e.duration > peorInp) {
        peorInp = e.duration;
        anota('inp', e.duration, {
          tipo: e.name,
          destino: e.target?.tagName?.toLowerCase() ?? null,
          entrada: Math.round(e.processingStart - e.startTime),
          proceso: Math.round(e.processingEnd - e.processingStart)
        });
      }
    }
  }).observe({ type: 'event', buffered: true, durationThreshold: 40 });

  // Enviar cuando la pagina se oculta: es el unico momento fiable
  addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { anota('cls', cls); enviar(); }
  });
  addEventListener('pagehide', () => { anota('cls', cls); enviar(); });

  console.log('Telemetria de campo activa. Los datos se envian al ocultar la pagina.');
})();
