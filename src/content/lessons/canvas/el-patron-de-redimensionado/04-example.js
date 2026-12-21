// Sin escalar el contexto: el ratio contamina todo
function dibujarMal(ctx, dpr) {
  ctx.font = `${16 * dpr}px system-ui`;
  ctx.fillText('Hola', 20 * dpr, 40 * dpr);
  ctx.lineWidth = 2 * dpr;
  ctx.setLineDash([6 * dpr, 4 * dpr]);
}

// Con el contexto escalado: el codigo no sabe que existe el ratio
function dibujarBien(ctx) {
  ctx.font = '16px system-ui';
  ctx.fillText('Hola', 20, 40);
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
}
