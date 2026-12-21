const io = new IntersectionObserver(
  (entradas, obs) => {
    for (const e of entradas) {
      if (!e.isIntersecting) continue;
      obs.unobserve(e.target);
      import('./graficas/Panel.js').then(({ montar }) => montar(e.target));
    }
  },
  { rootMargin: '400px 0px' }   // empieza cuando falta media pantalla
);
document.querySelectorAll('[data-grafica]').forEach((el) => io.observe(el));
