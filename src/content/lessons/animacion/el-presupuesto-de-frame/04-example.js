try {
  new PerformanceObserver((lista) => {
    for (const e of lista.getEntries()) {
      const render = e.styleAndLayoutStart - e.renderStart;
      const guion = e.scripts.reduce((s, x) => s + x.duration, 0);
      console.warn(
        `frame ${e.duration.toFixed(0)} ms  script ${guion.toFixed(0)}  render ${render.toFixed(0)}  bloqueo ${e.blockingDuration.toFixed(0)}`
      );
    }
  }).observe({ type: "long-animation-frame", buffered: true });
} catch {}
