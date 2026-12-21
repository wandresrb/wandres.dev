function flip(elemento, mutar) {
  // First: donde esta ahora
  const primero = elemento.getBoundingClientRect();

  // El cambio de layout: reordenar, cambiar de contenedor, quitar una clase
  mutar();

  // Last: donde ha quedado
  const ultimo = elemento.getBoundingClientRect();

  const dx = primero.left - ultimo.left;
  const dy = primero.top - ultimo.top;
  const sx = primero.width / ultimo.width;
  const sy = primero.height / ultimo.height;

  if (dx === 0 && dy === 0 && sx === 1 && sy === 1) return Promise.resolve();

  // Invert y Play: parte del delta y vuelve a la identidad
  return elemento.animate(
    {
      transformOrigin: ['top left', 'top left'],
      transform: [`translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, 'none'],
    },
    { duration: 400, easing: 'cubic-bezier(0.2, 0, 0, 1)' }
  ).finished;
}
