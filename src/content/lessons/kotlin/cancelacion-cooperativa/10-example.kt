suspend fun leerFichero(ruta: Ruta): ByteArray =
    withContext(Dispatchers.IO) {
        runInterruptible { apiHeredada.leerBloqueante(ruta) }
    }
