function rectanguloGirado(ctx, cx, cy, w, h, angulo) {
  ctx.save();
  ctx.translate(cx, cy);        // 1. el origen pasa a ser el centro
  ctx.rotate(angulo);           // 2. giramos ese sistema
  ctx.fillRect(-w / 2, -h / 2, w, h);   // 3. dibujamos centrado en el origen
  ctx.restore();
}
