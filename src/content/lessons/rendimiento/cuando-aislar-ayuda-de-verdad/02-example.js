// Tiempo de estilo y layout por fotograma largo, agregado.
let totalEstiloLayout = 0;
let fotogramas = 0;

new PerformanceObserver((lista) => {
  for (const f of lista.getEntries()) {
    fotogramas++;
    // styleAndLayoutStart marca el inicio de la fase; el resto del
    // fotograma hasta startTime + duration es estilo, layout y pintado.
    if (f.styleAndLayoutStart) {
      totalEstiloLayout += f.startTime + f.duration - f.styleAndLayoutStart;
    }
  }
}).observe({ type: 'long-animation-frame', buffered: true });

// Tras ejecutar el escenario:
setTimeout(() => {
  console.log('fotogramas largos', fotogramas,
              'ms de estilo+layout', Math.round(totalEstiloLayout));
}, 10000);
