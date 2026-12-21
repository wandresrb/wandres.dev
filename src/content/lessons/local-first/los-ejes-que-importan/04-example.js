// Los ejes medibles, sobre tu forma de dato y no sobre la de un articulo
async function medirEjes(construirDocumentoTipico) {
  const doc = construirDocumentoTipico();      // tu documento, no Moby Dick
  const bytes = serializar(doc);               // eje 1: tamano en disco

  const antes = performance.now();
  const cargado = deserializar(bytes);         // eje 3: hasta estado utilizable
  const carga = performance.now() - antes;

  return {
    disco: bytes.byteLength,
    carga,
    memoria: await medidaDeMemoria(cargado),   // eje 2: memoria en caliente
    modulo: TAMANO_DEL_MODULO,                 // eje 4: coste fijo, una sola vez
    version: VERSION_DE_LA_LIBRERIA,           // sin esto el numero no vale nada
  };
}
