ctx.strokeStyle = '#a6e3a1';
ctx.lineWidth = 3;
[[8, 8], [16, 4], [1, 5], [20, 5, 4, 5]].forEach((patron, i) => {
  ctx.setLineDash(patron);
  ctx.beginPath();
  ctx.moveTo(20, 30 + i * 28);
  ctx.lineTo(300, 30 + i * 28);
  ctx.stroke();
});
ctx.setLineDash([]);    // restaurar SIEMPRE
