suspend fun cargar(): Result<Datos> = runCatching { peticion() }
    .onFailure { if (it is CancellationException) throw it }   // relanzar siempre
