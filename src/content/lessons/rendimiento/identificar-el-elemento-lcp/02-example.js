let ultima = null;

new PerformanceObserver((lista) => {
  const entradas = lista.getEntries();
  ultima = entradas[entradas.length - 1];
}).observe({ type: 'largest-contentful-paint', buffered: true });

const sellar = () => {
  if (!ultima) return;
  informar(ultima);
  ultima = null;
};

// El unico evento fiable para el final de una visita en movil.
addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') sellar();
}, { once: true });
addEventListener('pagehide', sellar, { once: true });
