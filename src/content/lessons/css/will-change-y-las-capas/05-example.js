function animarPanel(panel) {
  panel.style.willChange = 'transform';

  // dejar un fotograma para que la promocion ocurra
  requestAnimationFrame(() => {
    panel.style.transform = 'translateX(0)';
  });

  panel.addEventListener('transitionend', () => {
    panel.style.willChange = 'auto';
  }, { once: true });
}
