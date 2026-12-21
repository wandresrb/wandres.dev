// El patron comun, expresado con la interfaz de una libreria tipica
const miVector    = obtenerVectorDeEstado(documentoLocal);
const loQueFalta  = calcularDiferencia(documentoRemoto, miVector); // delta
aplicarActualizacion(documentoLocal, loQueFalta);                  // idempotente

// Y la salida de emergencia, valida siempre
const completo = serializarDocumento(documentoRemoto);
aplicarActualizacion(documentoLocal, completo);
