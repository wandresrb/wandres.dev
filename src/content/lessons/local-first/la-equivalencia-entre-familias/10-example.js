// La formulacion de estado como oraculo de la de operaciones
function pruebaDeEquivalencia(operaciones) {
  const porOperaciones = permutar(operaciones).map(
    (orden) => orden.reduce(efectuar, inicial)
  );
  const porEstado = operaciones
    .map(comoFragmentoDeEstado)
    .reduce(mezclar, neutro);

  return porOperaciones.every((r) => observar(r) === observar(porEstado));
}
