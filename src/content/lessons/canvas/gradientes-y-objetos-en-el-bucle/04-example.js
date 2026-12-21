// Una vez, al inicializar
const gradienteBarra = ctx.createLinearGradient(0, 0, 0, 1);
gradienteBarra.addColorStop(0, '#89b4fa');
gradienteBarra.addColorStop(1, '#1e66f5');

// En cada fotograma
function dibujar(ctx, barras) {
  ctx.fillStyle = gradienteBarra;
  for (const b of barras) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.scale(b.ancho, b.alto);            // el gradiente unitario se estira con la barra
    ctx.fillRect(0, 0, 1, 1);
    ctx.restore();
  }
}
