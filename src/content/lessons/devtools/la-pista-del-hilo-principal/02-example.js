// Observa fotogramas de animacion largos y atribuye el trabajo
(() => {
  if (!PerformanceObserver.supportedEntryTypes?.includes('long-animation-frame')) {
    console.warn('Este navegador no expone long-animation-frame.');
    return;
  }

  const registro = [];
  const obs = new PerformanceObserver(lista => {
    for (const f of lista.getEntries()) {
      registro.push({
        inicioMs: Math.round(f.startTime),
        duracionMs: Math.round(f.duration),
        bloqueanteMs: Math.round(f.blockingDuration),
        estiloYLayoutMs: Math.round(f.styleAndLayoutStart ? f.startTime + f.duration - f.styleAndLayoutStart : 0),
        scripts: f.scripts.map(s => ({
          invocador: s.invoker,
          tipo: s.invokerType,
          fuente: (s.sourceURL || '').split('/').pop() + (s.sourceFunctionName ? ' :: ' + s.sourceFunctionName : ''),
          ms: Math.round(s.duration),
          reflowForzadoMs: Math.round(s.forcedStyleAndLayoutDuration)
        }))
      });
    }
  });
  obs.observe({ type: 'long-animation-frame', buffered: true });

  window.informeLoAF = () => {
    console.table(registro.map(({ scripts, ...r }) => ({ ...r, nScripts: scripts.length })));
    const porFuente = {};
    for (const f of registro) for (const s of f.scripts) {
      porFuente[s.fuente] = porFuente[s.fuente] || { fuente: s.fuente, ms: 0, veces: 0, reflowMs: 0 };
      porFuente[s.fuente].ms += s.ms;
      porFuente[s.fuente].veces++;
      porFuente[s.fuente].reflowMs += s.reflowForzadoMs;
    }
    console.table(Object.values(porFuente).sort((a, b) => b.ms - a.ms).slice(0, 15));
    return registro.length + ' fotogramas largos registrados';
  };

  console.log('Observando. Interactua con la pagina y luego ejecuta informeLoAF()');
})();
