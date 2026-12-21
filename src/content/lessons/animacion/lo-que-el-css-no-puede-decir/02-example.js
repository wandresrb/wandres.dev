function desplegar(panel) {
  const destino = panel.scrollHeight;
  return panel.animate(
    { height: ['0px', `${destino}px`], opacity: [0, 1] },
    { duration: 320, easing: 'cubic-bezier(0.2, 0, 0, 1)' }
  ).finished;
}
