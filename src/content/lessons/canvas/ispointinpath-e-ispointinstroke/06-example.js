function objetoEn(ctx, escena, xBufer, yBufer) {
  for (let i = escena.objetos.length - 1; i >= 0; i--) {   // de delante hacia atras
    const o = escena.objetos[i];
    ctx.setTransform(escena.matriz);        // exactamente la del dibujo
    ctx.translate(o.x, o.y);
    ctx.rotate(o.angulo);
    if (ctx.isPointInPath(o.ruta, xBufer, yBufer, o.regla)) {
      ctx.setTransform(escena.matriz);
      return o;
    }
  }
  ctx.setTransform(escena.matriz);
  return null;
}
