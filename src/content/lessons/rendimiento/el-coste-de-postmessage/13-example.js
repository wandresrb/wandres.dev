// hilo principal: consumir cuando pueda, sin inundarse
trabajador.addEventListener('message', async (e) => {
for await (const lote of e.data.flujo) {
    renderizarLote(lote);
    await ceder();                 // consume a su ritmo, cediendo entre lotes
}
});
