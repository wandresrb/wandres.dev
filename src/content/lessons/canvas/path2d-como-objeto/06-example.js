const triangulo = new Path2D();
triangulo.moveTo(0, -30); triangulo.lineTo(26, 15);
triangulo.lineTo(-26, 15); triangulo.closePath();

for (const t of elementos) {
  ctx.save();
  ctx.translate(t.x, t.y);
  ctx.rotate(t.angulo);
  ctx.fillStyle = t.color;
  ctx.fill(triangulo);        // la MISMA geometria, sin reconstruir
  ctx.restore();
}
