function creadorDeGradientes(ctx) {
  const cache = new Map();
  return function gradiente(clave, construir) {
    let g = cache.get(clave);
    if (!g) { g = construir(ctx); cache.set(clave, g); }
    return g;
  };
}

const grad = creadorDeGradientes(ctx);

function pintarBarra(x, y, w, h, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = grad(`barra:${color}:${h}`, c => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, color);
    g.addColorStop(1, '#11111b');
    return g;
  });
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}
