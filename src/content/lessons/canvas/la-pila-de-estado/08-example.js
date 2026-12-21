function pintar(ctx, escena, vista) {
  // Estado base: matriz de densidad, nada mas
  ctx.setTransform(vista.dpr, 0, 0, vista.dpr, 0, 0);
  ctx.clearRect(0, 0, vista.ancho, vista.alto);

  ctx.save();                       // capa: mundo
  ctx.translate(vista.x, vista.y);
  ctx.scale(vista.zoom, vista.zoom);
  pintarRejilla(ctx, vista);
  pintarFiguras(ctx, escena);
  ctx.restore();

  ctx.save();                       // capa: interfaz, sin zoom
  pintarMinimapa(ctx, escena, vista);
  pintarBarraEstado(ctx, vista);
  ctx.restore();
}
