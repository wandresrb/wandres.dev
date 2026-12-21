// Aproximacion de campo al TBT. Util para comparar, no para cumplir un umbral.
let tbtAprox = 0;
new PerformanceObserver((lista) => {
  for (const t of lista.getEntries()) tbtAprox += Math.max(0, t.duration - 50);
}).observe({ type: 'longtask', buffered: true });
