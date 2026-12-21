function dibujarEscena(ctx, escena, modoSeleccion) {
  for (const o of escena.objetos) {
    ctx.save();
    ctx.translate(o.x, o.y);
    ctx.rotate(o.angulo);
    ctx.fillStyle = modoSeleccion ? colorDeId(o.id) : o.color;
    ctx.fill(o.ruta, o.regla);
    if (!modoSeleccion && o.borde) {
      ctx.strokeStyle = o.borde;
      ctx.lineWidth = 2;
      ctx.stroke(o.ruta);
    }
    ctx.restore();
  }
}
