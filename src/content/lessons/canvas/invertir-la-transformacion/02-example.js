function aMundo(canvas, ctx, evento) {
  const r = canvas.getBoundingClientRect();
  // 1. ventana -> elemento (pixeles CSS)
  const cssX = evento.clientX - r.left;
  const cssY = evento.clientY - r.top;
  // 2. elemento -> buffer
  const bufX = cssX * (canvas.width / r.width);
  const bufY = cssY * (canvas.height / r.height);
  // 3. buffer -> mundo
  const inv = ctx.getTransform().invertSelf();
  const p = inv.transformPoint(new DOMPoint(bufX, bufY));
  return { x: p.x, y: p.y };
}
