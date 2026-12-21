const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');

function abrir(panel) {
  const fotogramas = sinMovimiento.matches
    ? [{ opacity: 0 }, { opacity: 1 }]
    : [{ opacity: 0, translate: '0 12px' }, { opacity: 1, translate: '0 0' }];

  return panel.animate(fotogramas, {
    duration: sinMovimiento.matches ? 120 : 260,
    easing: 'ease-out',
    fill: 'forwards',
  }).finished;
}
