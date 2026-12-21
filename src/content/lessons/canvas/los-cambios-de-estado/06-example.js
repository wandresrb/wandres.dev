// Version con pila: clara y con un coste por objeto
for (const o of objetos) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.rotate(o.angulo);
  ctx.fill(o.ruta);
  ctx.restore();
}

// Version con matriz explicita: mas rapida, hay que acordarse de restaurar al final
const cos = Math.cos, sin = Math.sin;
for (const o of objetos) {
  const c = cos(o.angulo), s = sin(o.angulo);
  ctx.setTransform(c * dpr, s * dpr, -s * dpr, c * dpr, o.x * dpr, o.y * dpr);
  ctx.fill(o.ruta);
}
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
