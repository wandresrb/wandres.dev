// Del panel al codigo: inspeccionar los tiempos exactos de una animacion
(() => {
  window.detallarAnimacion = (indice = 0) => {
    const a = document.getAnimations()[indice];
    if (!a) return console.warn('No hay animacion en el indice', indice);

    const t = a.effect.getTiming();
    const c = a.effect.getComputedTiming();
    console.log('Objetivo:', a.effect.target);
    console.table([{
      retrasoMs: t.delay,
      duracionMs: t.duration,
      retrasoFinalMs: t.endDelay,
      iteraciones: t.iterations,
      inicioIteracion: t.iterationStart,
      direccion: t.direction,
      relleno: t.fill,
      curva: t.easing
    }]);
    console.table([{
      duracionTotalMs: Math.round(c.endTime),
      progresoActual: c.progress?.toFixed(3) ?? '(fuera del tramo activo)',
      iteracionActual: c.currentIteration ?? '-',
      estado: a.playState,
      velocidad: a.playbackRate
    }]);

    // Los fotogramas clave, si el efecto es de keyframes
    if (a.effect.getKeyframes) console.table(a.effect.getKeyframes());
    return a;
  };

  window.irA = (indice, fraccion) => {
    const a = document.getAnimations()[indice];
    if (!a) return;
    const total = a.effect.getComputedTiming().endTime;
    a.pause();
    a.currentTime = total * fraccion;
    console.log('Colocada al', Math.round(fraccion * 100) + '% ->', Math.round(a.currentTime), 'ms');
    return a;
  };

  console.log('Usa detallarAnimacion(0) y irA(0, 0.35)');
})();
