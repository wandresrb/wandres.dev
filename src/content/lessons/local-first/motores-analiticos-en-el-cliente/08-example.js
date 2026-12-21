// Pieza 1: el estado del usuario. Escrituras pequenas, lecturas por clave.
await almacen.guardar("pedidos", pedido);

// Pieza 2: el analisis. Solo lectura, reconstruible, vive en un worker.
// Se alimenta por lotes desde la pieza 1, nunca al reves.
async function refrescarAnalitica() {
  const filas = await almacen.exportarColumnar("pedidos");
  await analitica.reemplazarTabla("pedidos", filas);
}

// Y una propiedad de diseno que hay que preservar: si la pieza 2
// desaparece, la aplicacion sigue funcionando con menos vistas.
