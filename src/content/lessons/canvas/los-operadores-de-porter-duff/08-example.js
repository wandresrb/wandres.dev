// Nube de particulas luminosas
ctx.globalCompositeOperation = 'lighter';
for (const p of particulas) {
  const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
  g.addColorStop(0, `rgba(137,180,250,${p.vida})`);
  g.addColorStop(1, 'rgba(137,180,250,0)');
  ctx.fillStyle = g;
  ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
}
ctx.globalCompositeOperation = 'source-over';
