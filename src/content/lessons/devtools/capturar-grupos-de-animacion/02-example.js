// Inventario de todas las animaciones activas del documento
(() => {
  const listar = () => {
    const animaciones = document.getAnimations();
    if (!animaciones.length) return console.log('No hay animaciones activas.');

    const filas = animaciones.map((a, i) => {
      const t = a.effect?.getTiming?.() ?? {};
      const objetivo = a.effect?.target;
      return {
        i,
        nombre: a.animationName || a.transitionProperty || a.id || '(WAAPI)',
        estado: a.playState,
        elemento: objetivo
          ? objetivo.tagName.toLowerCase() + (objetivo.id ? '#' + objetivo.id : '')
          : '(sin objetivo)',
        duracionMs: typeof t.duration === 'number' ? Math.round(t.duration) : t.duration,
        retrasoMs: t.delay ?? 0,
        iteraciones: t.iterations ?? 1,
        curva: t.easing ?? '',
        tiempoMs: Math.round(a.currentTime ?? 0)
      };
    });
    console.table(filas);
    return animaciones;
  };

  window.animaciones = listar;
  window.pausarTodas = () => { document.getAnimations().forEach(a => a.pause()); console.log('Pausadas.'); };
  window.reanudarTodas = () => { document.getAnimations().forEach(a => a.play()); console.log('Reanudadas.'); };
  window.ralentizarTodas = (factor = 0.1) => {
    document.getAnimations().forEach(a => { a.updatePlaybackRate(factor); });
    console.log('Velocidad puesta a', factor);
  };

  listar();
  console.log('Disponibles: animaciones(), pausarTodas(), reanudarTodas(), ralentizarTodas(0.1)');
})();
