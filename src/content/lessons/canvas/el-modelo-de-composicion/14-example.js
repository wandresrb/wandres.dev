function conComposicion(ctx, modo, dibujar) {
  const anterior = ctx.globalCompositeOperation;
  ctx.globalCompositeOperation = modo;
  try { dibujar(); } finally { ctx.globalCompositeOperation = anterior; }
}
