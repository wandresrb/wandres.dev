let generacion = 0;

async function renderizar(items) {
const mia = ++generacion;
for (const lote of enLotes(items, 250)) {
    if (mia !== generacion) return;     // alguien mas empezo: abandona
    confirmarLote(lote);
    await ceder();
}
}
