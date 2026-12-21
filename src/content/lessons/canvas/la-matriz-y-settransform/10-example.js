function sesgar(ctx, radX, radY) {
  ctx.transform(1, Math.tan(radY), Math.tan(radX), 1, 0, 0);
}

ctx.save();
ctx.translate(60, 60);
sesgar(ctx, -0.3, 0);          // inclinar en el eje X, tipo cursiva
ctx.fillStyle = '#cba6f7';
ctx.fillRect(0, 0, 120, 80);
ctx.restore();
