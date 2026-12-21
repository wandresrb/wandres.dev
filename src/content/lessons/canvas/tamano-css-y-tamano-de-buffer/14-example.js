function aCoordenadasDelBuffer(canvas, evento) {
  const r = canvas.getBoundingClientRect();
  const escalaX = canvas.width / r.width;
  const escalaY = canvas.height / r.height;
  return {
    x: (evento.clientX - r.left) * escalaX,
    y: (evento.clientY - r.top) * escalaY,
  };
}
