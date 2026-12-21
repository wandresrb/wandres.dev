// Mal: dibujar avanza el estado
function dibujar(ctx, mundo) {
  for (const p of mundo.particulas) {
    p.vida -= 1;                                // esto es actualizar, no dibujar
    ctx.globalAlpha = p.vida / p.vidaMaxima;
    ctx.fillRect(p.x, p.y, 3, 3);
  }
}
