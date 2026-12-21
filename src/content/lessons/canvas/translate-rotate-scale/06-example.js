// Lo mismo sin transformaciones: trigonometria en cada vertice
function rectanguloGiradoAMano(ctx, cx, cy, w, h, a) {
  const c = Math.cos(a), s = Math.sin(a);
  const p = [[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([x, y]) =>
    [cx + x * c - y * s, cy + x * s + y * c]);
  ctx.beginPath();
  ctx.moveTo(p[0][0], p[0][1]);
  for (let i = 1; i < 4; i++) ctx.lineTo(p[i][0], p[i][1]);
  ctx.closePath();
  ctx.fill();
}
