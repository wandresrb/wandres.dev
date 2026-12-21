function dibujarAgrupado(ctx, objetos) {
  const porColor = new Map();
  for (const o of objetos) {
    let grupo = porColor.get(o.color);
    if (!grupo) porColor.set(o.color, (grupo = []));
    grupo.push(o);
  }
  for (const [color, grupo] of porColor) {
    ctx.fillStyle = color;                 // un cambio por grupo
    ctx.beginPath();
    for (const o of grupo) ctx.rect(o.x, o.y, o.ancho, o.alto);
    ctx.fill();                            // un solo relleno para todo el grupo
  }
}
