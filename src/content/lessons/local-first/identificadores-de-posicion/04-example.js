// Un identificador de posicion minimo: valor de orden mas replica para desempatar
function crearId(clave, replica) {
  return { clave, replica };
}

function comparar(a, b) {
  if (a.clave !== b.clave) return a.clave < b.clave ? -1 : 1;
  if (a.replica !== b.replica) return a.replica < b.replica ? -1 : 1;
  return 0; // identicos: es literalmente el mismo elemento
}

comparar(crearId("0.5", "movil"), crearId("0.5", "portatil")); // -1, sin hablar
