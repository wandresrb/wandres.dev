// Un delta es un conjunto de pares fila y multiplicidad
const delta = [
  { fila: { id: 3, estado: 'abierta' }, mult: -1 },  // retraccion de lo que habia
  { fila: { id: 3, estado: 'cerrada' }, mult: +1 },  // afirmacion de lo nuevo
];

// Un recuento por grupo se mantiene sumando multiplicidades
for (const { fila, mult } of delta) {
  const g = fila.estado;
  acumulador.set(g, (acumulador.get(g) ?? 0) + mult);
  if (acumulador.get(g) === 0) acumulador.delete(g);
}
