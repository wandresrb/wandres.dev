let anterior = performance.now();
function bucle(ahora) {
  const dt = ahora - anterior; anterior = ahora;
  anim.actualizar(dt);
  ctx.clearRect(0, 0, W, H);
  sprite(ctx, anim.marco, x, y, 2);
  requestAnimationFrame(bucle);
}
requestAnimationFrame(bucle);
