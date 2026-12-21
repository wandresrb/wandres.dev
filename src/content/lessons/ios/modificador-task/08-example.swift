await withTaskCancellationHandler {
    await lector.consumir(flujo)
} onCancel: {
    lector.cerrarConexion()      // se ejecuta ya, no cuando toque
}
