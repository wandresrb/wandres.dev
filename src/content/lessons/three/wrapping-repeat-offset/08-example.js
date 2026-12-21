function seleccionarCelda(textura, columna, fila, columnas = 4, filas = 4) {
  textura.repeat.set(1 / columnas, 1 / filas);
  // El origen de v esta abajo, asi que la fila 0 es la de arriba.
  textura.offset.set(columna / columnas, 1 - (fila + 1) / filas);
}
