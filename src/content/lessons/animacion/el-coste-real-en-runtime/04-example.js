try {
  new PerformanceObserver((lista) => {
    for (const entrada of lista.getEntries()) {
      console.warn(
        `Frame largo de ${entrada.duration.toFixed(0)} ms`,
        `render ${entrada.renderStart ? (entrada.styleAndLayoutStart - entrada.renderStart).toFixed(0) : "?"} ms`,
        entrada.scripts.map((s) => `${s.sourceURL} ${s.duration.toFixed(0)} ms`)
      );
    }
  }).observe({ type: "long-animation-frame", buffered: true });
} catch {}
