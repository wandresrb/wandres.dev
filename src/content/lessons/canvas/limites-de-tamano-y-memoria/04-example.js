function areaMaxima(lado = 'cuadrado', tope = 40000) {
  let bajo = 1, alto = tope;
  while (bajo < alto) {
    const medio = Math.ceil((bajo + alto) / 2);
    const cabe = lado === 'cuadrado'
      ? cabeCanvas(medio, medio)
      : cabeCanvas(medio, 1);
    if (cabe) bajo = medio; else alto = medio - 1;
  }
  return bajo;
}
