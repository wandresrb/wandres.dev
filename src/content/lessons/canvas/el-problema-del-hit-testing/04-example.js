// Lo que no hay que hacer
canvas.addEventListener('pointermove', e => {
  const p = puntoDelEvento(canvas, e);
  escena.resaltado = buscarObjeto(p.x, p.y);
  dibujar();                       // un redibujado por evento
});
