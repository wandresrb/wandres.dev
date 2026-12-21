function ajustar(canvas, ctx, dpr = window.devicePixelRatio || 1) {
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.round(rect.width * dpr));
  const h = Math.max(1, Math.round(rect.height * dpr));
  const cambio = canvas.width !== w || canvas.height !== h;
  if (cambio) {
    canvas.width = w;
    canvas.height = h;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { cambio, ancho: w / dpr, alto: h / dpr, dpr };
}
