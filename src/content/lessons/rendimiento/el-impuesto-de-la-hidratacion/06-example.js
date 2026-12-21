new PerformanceObserver((lista) => {
  for (const f of lista.getEntries()) {
    if (f.startTime > 8000) continue;      // solo la fase de carga
    for (const s of f.scripts) {
      if (s.duration < 30) continue;
      console.log(Math.round(s.duration), 'ms', s.sourceURL,
                  s.sourceFunctionName, s.invokerType);
    }
  }
}).observe({ type: 'long-animation-frame', buffered: true });
