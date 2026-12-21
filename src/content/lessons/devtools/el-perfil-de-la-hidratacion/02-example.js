// Mide el hueco entre que la pagina se ve y que responde de verdad
(() => {
  const marca = (nombre) => {
    performance.mark(nombre);
    performance.measure(nombre + ' desde navegacion', { start: 0, end: performance.now() });
  };

  // 1. Cuando se pinto el contenido principal
  new PerformanceObserver(l => {
    const e = l.getEntries().at(-1);
    window.__msVisible = e.startTime;
  }).observe({ type: 'largest-contentful-paint', buffered: true });

  // 2. Cuando el hilo principal deja de estar continuamente ocupado.
  //    Sonda: un temporizador de 50 ms que mide su propio retraso.
  let ultimaOcupacion = 0;
  const sonda = () => {
    const esperado = performance.now() + 50;
    setTimeout(() => {
      const retraso = performance.now() - esperado;
      if (retraso > 50) ultimaOcupacion = performance.now();
      if (performance.now() < 20000) sonda();
    }, 50);
  };
  sonda();

  // 3. Tu propia marca de interactividad, puesta donde la aplicacion lo sabe
  window.marcarInteractiva = () => {
    marca('app:interactiva');
    const visible = Math.round(window.__msVisible ?? 0);
    const interactiva = Math.round(performance.now());
    console.table([{
      seVeMs: visible,
      respondeMs: interactiva,
      huecoMs: interactiva - visible,
      ultimoBloqueoMs: Math.round(ultimaOcupacion)
    }]);
    if (interactiva - visible > 500)
      console.warn('Hueco grande: la pagina parecio lista mucho antes de serlo.');
  };

  console.log('Llama a marcarInteractiva() cuando la aplicacion este realmente lista.');
})();
