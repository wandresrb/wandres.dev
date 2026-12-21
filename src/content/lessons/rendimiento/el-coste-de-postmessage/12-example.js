// worker: producir un flujo y transferirlo
const flujo = new ReadableStream({
async pull(controlador) {
    const lote = await siguienteLote();
    if (!lote) controlador.close();
    else controlador.enqueue(lote);
},
});
self.postMessage({ flujo }, [flujo]);
