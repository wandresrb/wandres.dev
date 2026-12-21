window.addEventListener('pagereveal', (e) => {
  if (!e.viewTransition) return;

  const img = document.querySelector('.detalle img');
  if (img) img.style.viewTransitionName = 'vt-protagonista';
});
