let punteroPendiente = null;

canvas.addEventListener('pointermove', e => {
  punteroPendiente = puntoDelEvento(canvas, e);   // solo guardar
});
canvas.addEventListener('pointerleave', () => {
  punteroPendiente = { x: -1, y: -1 };
});

function marco() {
  if (punteroPendiente) {
    const encontrado = buscarObjeto(punteroPendiente.x, punteroPendiente.y);
    if (encontrado !== escena.resaltado) {
      escena.resaltado = encontrado;
      escena.sucia = true;
      canvas.style.cursor = encontrado ? 'pointer' : 'default';
    }
    punteroPendiente = null;
  }
  if (escena.sucia) { dibujar(); escena.sucia = false; }
  requestAnimationFrame(marco);
}
requestAnimationFrame(marco);
