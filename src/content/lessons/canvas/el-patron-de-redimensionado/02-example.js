/**
 * Ajusta el buffer del canvas a los pixeles fisicos que ocupa su caja
 * y escala el contexto para que el resto del codigo trabaje en pixeles CSS.
 * Devuelve true si el buffer cambio de tamano.
 */
function ajustar(canvas, ctx, dpr = window.devicePixelRatio || 1) {
  const rect = canvas.getBoundingClientRect();
  const anchoDeseado = Math.max(1, Math.round(rect.width * dpr));
  const altoDeseado  = Math.max(1, Math.round(rect.height * dpr));

  if (canvas.width === anchoDeseado && canvas.height === altoDeseado) {
    return false;                       // ya esta bien, no tocar nada
  }

  canvas.width = anchoDeseado;          // esto BORRA el canvas y resetea el estado
  canvas.height = altoDeseado;

  // A partir de aqui una unidad del contexto es un pixel CSS
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return true;
}
