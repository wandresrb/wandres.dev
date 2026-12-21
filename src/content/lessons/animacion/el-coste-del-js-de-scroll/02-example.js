addEventListener('scroll', () => {
  const r = seccion.getBoundingClientRect();      // fuerza el calculo de layout
  const p = 1 - r.top / innerHeight;
  seccion.style.opacity = String(Math.max(0, Math.min(1, p)));  // lo invalida
}, { passive: true });
