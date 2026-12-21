// Roto: la cancelacion queda atrapada y la tarea continua
suspend fun cargar(): Datos? =
    try { pedir() } catch (e: Exception) { null }

// Correcto: la cancelacion vuelve a su camino antes de tratar nada
suspend fun cargarSeguro(): Datos? =
    try {
        pedir()
    } catch (e: CancellationException) {
        throw e
    } catch (e: IOException) {
        null
    }
