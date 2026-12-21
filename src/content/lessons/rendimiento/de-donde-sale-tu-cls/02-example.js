function rutaCorta(nodo) {
  if (!nodo || nodo.nodeType !== 1) return '(nodo sin identificar)';
  const partes = [];
  for (let n = nodo; n && n.nodeType === 1 && partes.length < 4; n = n.parentElement) {
    let s = n.tagName.toLowerCase();
    if (n.id) { partes.unshift(`${s}#${n.id}`); break; }
    if (n.classList.length) s += `.${[...n.classList].slice(0, 2).join('.')}`;
    partes.unshift(s);
  }
  return partes.join(' > ');
}

const culpables = new Map();

new PerformanceObserver((lista) => {
  for (const e of lista.getEntries()) {
    if (e.hadRecentInput) continue;
    for (const s of e.sources) {
      const clave = rutaCorta(s.node);
      const acc = culpables.get(clave) ?? { puntos: 0, veces: 0, primerMs: Infinity, ultimoMs: 0, dy: 0 };
      acc.puntos += e.value;
      acc.veces += 1;
      acc.primerMs = Math.min(acc.primerMs, Math.round(e.startTime));
      acc.ultimoMs = Math.max(acc.ultimoMs, Math.round(e.startTime));
      acc.dy = Math.max(acc.dy, Math.abs(s.currentRect.top - s.previousRect.top));
      culpables.set(clave, acc);
    }
  }
}).observe({ type: 'layout-shift', buffered: true });

addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'hidden') return;
  console.table(
    [...culpables]
      .map(([elemento, v]) => ({ elemento, ...v }))
      .sort((a, b) => b.puntos - a.puntos),
  );
});
