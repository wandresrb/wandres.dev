function pintarEscena(ctx, escena, vista) {
  ctx.save();
  ctx.setTransform(vista.dpr, 0, 0, vista.dpr, 0, 0);
  ctx.clearRect(0, 0, vista.ancho, vista.alto);

  // Agrupar por estilo reduce los cambios de estado
  const porColor = new Map();
  for (const f of escena.figuras) {
    if (!visible(f, vista)) continue;              // culling antes que nada
    if (!porColor.has(f.color)) porColor.set(f.color, []);
    porColor.get(f.color).push(f);
  }

  for (const [color, grupo] of porColor) {
    ctx.fillStyle = color;
    ctx.beginPath();                                // UNA ruta por grupo
    for (const f of grupo) {
      ctx.moveTo(f.x + f.r, f.y);                   // moveTo explicito
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    }
    ctx.fill();                                     // UN relleno por grupo
  }

  ctx.restore();
}
