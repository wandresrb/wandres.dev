// Misma cantidad de trabajo, dos perfiles de bloqueo incomparables.
async function leerTodo(store) {              // una tarea larga
  return esperar(store.getAll());
}

async function leerPorPaginas(store, n = 500, onPagina) {
  let ultima;
  for (;;) {
    const rango = ultima === undefined ? null : IDBKeyRange.lowerBound(ultima, true);
    const pagina = await esperar(store.getAll(rango, n));
    if (pagina.length === 0) return;
    onPagina(pagina);                          // pinta lo que ya tienes
    ultima = clavePrimaria(pagina.at(-1));
    await ceder();                             // el usuario entra aqui
  }
}
