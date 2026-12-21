window.addEventListener('pageswap', (e) => {
  if (!e.viewTransition) return;

  const destino = e.activation.entry.url;
  const enlace = document.querySelector(`a[href="${new URL(destino).pathname}"]`);
  if (!enlace) return;

  const img = enlace.querySelector('img');
  if (img) img.style.viewTransitionName = 'vt-protagonista';
});
