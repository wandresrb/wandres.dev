function figuraEn(ctx, escena, px, py) {
  // De atras hacia delante: lo ultimo pintado esta encima
  for (let i = escena.length - 1; i >= 0; i--) {
    const f = escena[i];
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);   // consultar en coordenadas del buffer
    ctx.translate(f.x, f.y);
    ctx.rotate(f.angulo);
    const dentro = ctx.isPointInPath(f.ruta, px, py);
    ctx.restore();
    if (dentro) return f;
  }
  return null;
}
