/** Un panel con varios agujeros rectangulares. */
function panelPerforado(ctx, x, y, w, h, agujeros) {
  ctx.beginPath();
  ctx.rect(x, y, w, h);                                   // horario
  for (const a of agujeros) {
    ctx.rect(a.x + a.w, a.y + a.h, -a.w, -a.h);           // antihorario
  }
  ctx.fillStyle = 'rgba(17,17,27,0.85)';
  ctx.fill();
}

// Efecto de foco: oscurecer todo menos unas zonas
panelPerforado(ctx, 0, 0, 500, 300, [
  { x: 60, y: 60, w: 120, h: 80 },
  { x: 260, y: 120, w: 160, h: 100 },
]);
