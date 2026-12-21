// Verificacion incremental: nada sin comprobar llega al consumidor
async function* entregar(nombreRaiz, fuente) {
  const nodo = await pedirYVerificar(nombreRaiz, fuente);
  for (const hijo of nodo.hijos) {
    if (hijo.esHoja) yield await pedirYVerificar(hijo.nombre, fuente);
    else yield* entregar(hijo.nombre, fuente);   // se valida en cada nivel
  }
}
