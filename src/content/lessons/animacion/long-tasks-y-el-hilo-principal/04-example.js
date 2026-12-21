try {
  new PerformanceObserver((lista) => {
    for (const e of lista.getEntries()) {
      const culpables = e.scripts
        .sort((a, b) => b.duration - a.duration)
        .slice(0, 3)
        .map((s) => `${s.invoker ?? s.name} ${s.duration.toFixed(0)}ms ${s.sourceURL ?? ""}`);
      console.warn(
        `frame ${e.duration.toFixed(0)}ms  bloqueo ${e.blockingDuration.toFixed(0)}ms\n` +
        culpables.join("\n")
      );
    }
  }).observe({ type: "long-animation-frame", buffered: true });
} catch {
  // Motores que aun no la implementan.
}
