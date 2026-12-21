window.addEventListener('pagereveal', (e) => {
  if (!e.viewTransition) return;

  const origen = navigation.activation.from?.url;
  if (!origen) return;

  const enlace = document.querySelector(`a[href="${new URL(origen).pathname}"]`);
  const img = enlace?.querySelector('img');
  if (img) img.style.viewTransitionName = 'vt-protagonista';
});
