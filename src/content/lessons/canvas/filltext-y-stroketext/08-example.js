function textoTruncado(ctx, texto, maxAncho) {
  if (ctx.measureText(texto).width <= maxAncho) return texto;
  const puntos = '…';
  const anchoPuntos = ctx.measureText(puntos).width;
  let bajo = 0, alto = texto.length;
  while (bajo < alto) {
    const medio = Math.ceil((bajo + alto) / 2);
    if (ctx.measureText(texto.slice(0, medio)).width + anchoPuntos <= maxAncho) {
      bajo = medio;
    } else {
      alto = medio - 1;
    }
  }
  return texto.slice(0, bajo).trimEnd() + puntos;
}
