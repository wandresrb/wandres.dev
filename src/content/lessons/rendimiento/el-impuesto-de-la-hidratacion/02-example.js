let lcp = 0;

new PerformanceObserver((lista) => {
  for (const entrada of lista.getEntries()) lcp = entrada.startTime;
}).observe({ type: 'largest-contentful-paint', buffered: true });

// Llamar desde el callback de fin de hidratacion de tu framework.
export function marcarHidratado() {
  const ahora = performance.now();
  performance.measure('ventana-muerta', { start: lcp, end: ahora });
  navigator.sendBeacon('/rum', JSON.stringify({
    tipo: 'hidratacion',
    lcp: Math.round(lcp),
    hidratado: Math.round(ahora),
    ventana: Math.round(ahora - lcp),
    ruta: location.pathname,
  }));
}
