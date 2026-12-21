const consulta = matchMedia('(prefers-reduced-motion: reduce)');

function aplicarPreferencia() {
  if (!consulta.matches) return;
  for (const a of document.getAnimations()) {
    const t = a.effect?.getComputedTiming();
    if (!t) continue;
    if (t.iterations === Infinity) a.cancel();
    else a.finish();
  }
}

consulta.addEventListener('change', aplicarPreferencia);
aplicarPreferencia();
