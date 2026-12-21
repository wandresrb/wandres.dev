function abrirPanel(panel) {
  panel.style.willChange = 'transform, opacity';

  const animacion = panel.animate(
    [
      { transform: 'translateY(16px)', opacity: 0 },
      { transform: 'translateY(0)', opacity: 1 },
    ],
    { duration: 200, easing: 'ease-out', fill: 'forwards' },
  );

  animacion.finished.finally(() => {
    panel.style.willChange = '';      // devolver la memoria
  });
}
