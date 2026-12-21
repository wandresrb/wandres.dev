const reducir = matchMedia('(prefers-reduced-motion: reduce)');

function aplicarPreferencia() {
  document.querySelectorAll('svg').forEach((svg) => {
    if (typeof svg.pauseAnimations !== 'function') return;
    if (reducir.matches) svg.pauseAnimations();
    else svg.unpauseAnimations();
  });
}

aplicarPreferencia();
reducir.addEventListener('change', aplicarPreferencia);
