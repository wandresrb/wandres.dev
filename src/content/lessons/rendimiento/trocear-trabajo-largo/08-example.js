let controlActual = null;

async function renderizarResultados(items) {
controlActual?.abort();                     // cancela la ejecucion previa
const control = new AbortController();
controlActual = control;

contenedor.replaceChildren();
await insertarFilasCediendo(contenedor, items, { senal: control.signal });

if (controlActual === control) controlActual = null;
}
