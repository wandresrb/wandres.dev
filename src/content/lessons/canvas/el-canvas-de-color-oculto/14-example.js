const selector = new SelectorPorColor(canvas.width, canvas.height);

function marco() {
  if (escena.cambio) { selector.invalidar(); escena.cambio = false; }
  selector.actualizar(escena, ctx.getTransform());
  if (pendiente) {
    const encontrado = selector.consultar(pendiente.x, pendiente.y);
    if (encontrado !== resaltado) { resaltado = encontrado; sucia = true; }
    pendiente = null;
  }
  if (sucia) { dibujar(); sucia = false; }
  requestAnimationFrame(marco);
}
