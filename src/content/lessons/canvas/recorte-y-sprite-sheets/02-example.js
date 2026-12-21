function dibujarCelda(ctx, hoja, indice, columnas, ancho, alto, dx, dy) {
  const col = indice % columnas;
  const fil = Math.floor(indice / columnas);
  ctx.drawImage(hoja,
    col * ancho, fil * alto, ancho, alto,   // origen: la celda
    dx, dy, ancho, alto);                    // destino
}
