elemento.addEventListener('click', async (e) => {
const t0 = e.timeStamp;
flushSync(() => setEstado('cargando'));
requestAnimationFrame(() => {
    performance.measure('respuesta visual', { start: t0, end: performance.now() });
    console.assert(document.querySelector('[data-estado="cargando"]'), 'el indicador no llego al DOM');
});
await ceder();
/* ... */
});
