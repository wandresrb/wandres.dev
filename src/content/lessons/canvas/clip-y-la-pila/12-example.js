function limpiarTodo(ctx) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // Si hay un recorte activo, este clearRect no lo salta.
  // La unica garantia es que el save/restore de fuera lo haya quitado.
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
}
