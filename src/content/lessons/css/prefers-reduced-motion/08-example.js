const mq = window.matchMedia('(prefers-reduced-motion: reduce)');

function aplicar() {
  document.documentElement.dataset.movimiento = mq.matches ? 'reducido' : 'completo';
}

aplicar();
mq.addEventListener('change', aplicar);
