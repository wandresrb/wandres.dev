let pendiente = null, ultimo = null;
lienzo.addEventListener('pointermove', (e) => {
  const caja = lienzo.getBoundingClientRect();
  ultimo = { x: e.clientX - caja.left, y: e.clientY - caja.top };
  if (pendiente) return;
  pendiente = requestAnimationFrame(() => {
    pendiente = null;
    resaltar(acierto(ultimo.x, ultimo.y));
  });
});
