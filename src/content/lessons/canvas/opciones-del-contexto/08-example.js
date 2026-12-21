// Con alpha:false conviene pintar el fondo explicitamente en lugar de clearRect
function limpiar() {
  ctx.fillStyle = '#1e1e2e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}
