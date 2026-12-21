function patronRayas(ctx, colorA, colorB, ancho = 8) {
  const t = document.createElement('canvas');
  t.width = t.height = ancho * 2;
  const c = t.getContext('2d');
  c.fillStyle = colorA; c.fillRect(0, 0, ancho * 2, ancho * 2);
  c.strokeStyle = colorB; c.lineWidth = ancho;
  c.beginPath();
  c.moveTo(-ancho, ancho); c.lineTo(ancho, -ancho);
  c.moveTo(0, ancho * 2);  c.lineTo(ancho * 2, 0);
  c.moveTo(ancho, ancho * 3); c.lineTo(ancho * 3, ancho);
  c.stroke();
  return ctx.createPattern(t, 'repeat');
}
