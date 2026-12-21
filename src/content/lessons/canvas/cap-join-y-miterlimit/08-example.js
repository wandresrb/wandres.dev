const angulos = [10, 20, 40, 90];
angulos.forEach((grados, i) => {
  const a = (grados * Math.PI) / 180;
  const x = 60 + i * 90, y = 140;
  ctx.lineWidth = 14;
  ctx.lineJoin = 'miter';
  ctx.miterLimit = 10;
  ctx.strokeStyle = '#f9e2af';
  ctx.beginPath();
  ctx.moveTo(x - 50 * Math.cos(a / 2), y - 50 * Math.sin(a / 2));
  ctx.lineTo(x, y);
  ctx.lineTo(x - 50 * Math.cos(a / 2), y + 50 * Math.sin(a / 2));
  ctx.stroke();
});
