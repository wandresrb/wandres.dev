['butt', 'round', 'square'].forEach((cap, i) => {
  ctx.lineCap = cap;
  ctx.lineWidth = 20;
  ctx.strokeStyle = '#89b4fa';
  ctx.beginPath();
  ctx.moveTo(40, 40 + i * 50);
  ctx.lineTo(200, 40 + i * 50);
  ctx.stroke();
  // Marcas de referencia en los extremos exactos
  ctx.fillStyle = '#f38ba8';
  ctx.fillRect(39, 34 + i * 50, 2, 12);
  ctx.fillRect(199, 34 + i * 50, 2, 12);
});
