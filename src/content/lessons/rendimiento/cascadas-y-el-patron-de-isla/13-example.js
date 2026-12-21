// Islas a mano: cada elemento declara su modulo y su estrategia
for (const el of document.querySelectorAll('[data-isla]')) {
  const cargar = () => import(/* @vite-ignore */ el.dataset.isla)
    .then((m) => m.hidratar(el));

  switch (el.dataset.estrategia) {
    case 'idle':
      'requestIdleCallback' in window
        ? requestIdleCallback(cargar, { timeout: 2000 })
        : setTimeout(cargar, 1200);
      break;
    case 'visible':
      new IntersectionObserver((es, o) => {
        if (!es[0].isIntersecting) return;
        o.disconnect();
        cargar();
      }, { rootMargin: '200px' }).observe(el);
      break;
    default:
      cargar();
  }
}
