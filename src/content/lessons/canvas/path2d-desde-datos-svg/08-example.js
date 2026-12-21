function icono(ctx, ruta, x, y, tamano, viewBox = 24, color = '#cdd6f4') {
  const s = tamano / viewBox;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = color;
  ctx.fill(ruta);
  ctx.restore();
}
