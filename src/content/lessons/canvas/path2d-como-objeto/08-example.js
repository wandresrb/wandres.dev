const dpr = window.devicePixelRatio || 1;
for (const t of elementos) {
  ctx.setTransform(dpr * Math.cos(t.angulo), dpr * Math.sin(t.angulo),
                   -dpr * Math.sin(t.angulo), dpr * Math.cos(t.angulo),
                   t.x * dpr, t.y * dpr);
  ctx.fillStyle = t.color;
  ctx.fill(triangulo);
}
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
