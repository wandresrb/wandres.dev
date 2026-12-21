function asignarFuente(ctx, especificacion) {
  const antes = ctx.font;
  ctx.font = especificacion;
  if (ctx.font === antes && especificacion !== antes) {
    console.warn('Especificación de fuente rechazada:', especificacion);
  }
}
