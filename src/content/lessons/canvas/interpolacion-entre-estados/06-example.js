function simular(mundo, paso) {
  for (const c of mundo.cuerpos) {
    c.xPrevio = c.x;                   // el estado de ANTES de este paso
    c.yPrevio = c.y;
    c.vy += 980 * paso;
    c.x += c.vx * paso;
    c.y += c.vy * paso;
    if (c.y > mundo.suelo) { c.y = mundo.suelo; c.vy *= -0.7; }
  }
}

function dibujar(ctx, mundo, alfa) {
  ctx.clearRect(0, 0, mundo.ancho, mundo.alto);
  for (const c of mundo.cuerpos) {
    const x = mezclar(c.xPrevio, c.x, alfa);
    const y = mezclar(c.yPrevio, c.y, alfa);
    ctx.beginPath();
    ctx.arc(x, y, c.r, 0, Math.PI * 2);
    ctx.fill();
  }
}
