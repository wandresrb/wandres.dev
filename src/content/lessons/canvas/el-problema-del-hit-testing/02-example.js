function puntoDelEvento(canvas, evento) {
  const caja = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  // 1. De la ventana a la caja del elemento
  const xCss = evento.clientX - caja.left;
  const yCss = evento.clientY - caja.top;
  // 2. De la caja CSS al bufer, por si el CSS lo estira
  const escalaX = canvas.width / caja.width;
  const escalaY = canvas.height / caja.height;
  return { x: xCss * escalaX, y: yCss * escalaY, dpr };
}
