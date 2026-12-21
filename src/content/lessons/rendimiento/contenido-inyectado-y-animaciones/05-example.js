const alturas = [];
new ResizeObserver((entradas) => {
  for (const e of entradas) alturas.push(Math.round(e.contentRect.height));
}).observe(document.querySelector('.ranura'));

addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'hidden' || !alturas.length) return;
  const orden = [...alturas].sort((a, b) => a - b);
  navigator.sendBeacon('/rum-ranuras', JSON.stringify({
    p50: orden[Math.floor(orden.length * 0.5)],
    p90: orden[Math.floor(orden.length * 0.9)],
    max: orden.at(-1),
  }));
});
