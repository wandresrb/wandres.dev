const t0 = performance.now();
const datos = await pedirYProcesar();
performance.measure('Cargar y procesar pedidos', {
start: t0,
end: performance.now(),
detail: { n: datos.length, ruta: location.pathname },
});
