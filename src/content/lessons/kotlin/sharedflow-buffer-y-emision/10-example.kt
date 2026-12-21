// Cerrar la ventana: no emitas al vacío durante el arranque.
suspend fun emitirCuandoHayaPublico(e: Evento) {
    eventos.subscriptionCount.first { it > 0 }
    eventos.emit(e)
}
