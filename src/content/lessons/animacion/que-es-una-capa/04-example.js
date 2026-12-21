// Promocion acotada a la duracion real de la animacion.
async function desplegar(panel) {
  panel.style.willChange = 'transform, opacity';

  // Deja que el motor cree la capa antes de empezar a mover.
  await new Promise(requestAnimationFrame);

  const anim = panel.animate(
    [{ translate: '0 -12px', opacity: 0 }, { translate: '0 0', opacity: 1 }],
    { duration: 240, easing: 'cubic-bezier(0.2, 0, 0, 1)', fill: 'forwards' }
  );

  try {
    await anim.finished;
  } finally {
    panel.style.willChange = '';   // siempre, tambien si se cancela
  }
}
