// Limpiar todo el canvas, ignorando cualquier transformacion activa
function limpiarTodo(ctx) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);   // matriz identidad
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
}
