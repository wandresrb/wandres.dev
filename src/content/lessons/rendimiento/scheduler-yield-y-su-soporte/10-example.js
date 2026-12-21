async function importarFilas(filas, senal) {
for (const lote of enLotes(filas, 200)) {
    if (senal.aborted) return;          // el mundo cambio: abandona
    insertarLote(lote);
    await ceder();
}
}

const control = new AbortController();
importarFilas(datos, control.signal);
// Al desmontar el componente o navegar:
control.abort();
