const g = ctx.createLinearGradient(0, 0, 100, 0);
g.addColorStop(0, '#89b4fa'); g.addColorStop(1, '#f38ba8');

function caja(x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = g;             // el MISMO gradiente, reutilizado
  ctx.fillRect(0, 0, 100, 60);
  ctx.restore();
}
caja(20, 20); caja(160, 20); caja(300, 20);
