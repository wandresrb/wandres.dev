// Un valor que tarda: una sola respuesta y se acabo
suspend fun cargarUsuario(id: String): Usuario = api.usuario(id)

// Muchos valores que tardan: una secuencia asincrona que no termina
fun mensajesDe(sala: String): Flow<Mensaje> = flow {
    var cursor = 0L
    while (true) {
        val lote = api.mensajesDesde(sala, cursor)   // suspende, no bloquea
        lote.forEach { mensaje -> emit(mensaje) }    // los entrega uno a uno
        cursor = lote.lastOrNull()?.instante ?: cursor
        delay(1_000)                                 // suspende de nuevo
    }
}
