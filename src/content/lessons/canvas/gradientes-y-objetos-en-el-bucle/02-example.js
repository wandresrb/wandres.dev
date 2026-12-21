// El clasico: un gradiente nuevo por objeto y por fotograma
function dibujar(ctx, barras) {
  for (const b of barras) {
    const g = ctx.createLinearGradient(0, b.y, 0, b.y + b.alto);
    g.addColorStop(0, '#89b4fa');
    g.addColorStop(1, '#1e66f5');
    ctx.fillStyle = g;
    ctx.fillRect(b.x, b.y, b.ancho, b.alto);
  }
}
