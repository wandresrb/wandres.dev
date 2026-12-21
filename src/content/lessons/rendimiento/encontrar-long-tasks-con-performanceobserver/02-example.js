if (PerformanceObserver.supportedEntryTypes?.includes('longtask')) {
  new PerformanceObserver((lista) => {
    for (const t of lista.getEntries()) {
      console.log({
        inicio: Math.round(t.startTime),
        duracion: Math.round(t.duration),
        nombre: t.name,                      // 'self', 'same-origin-descendant', 'cross-origin-ancestor'...
        contenedor: t.attribution[0]?.containerType,   // 'window', 'iframe', 'embed', 'object'
        origenContenedor: t.attribution[0]?.containerSrc,
      });
    }
  }).observe({ type: 'longtask', buffered: true });
}
