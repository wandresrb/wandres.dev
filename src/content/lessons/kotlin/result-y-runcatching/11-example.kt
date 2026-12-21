// Dentro de una corrutina esto rompe la cancelacion
val datos = runCatching { descargar(url) }.getOrNull()

// Reparacion minima: devolver la cancelacion a su camino
suspend fun descargarSeguro(url: String): Result<Datos> =
    try {
        Result.success(descargar(url))
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        Result.failure(e)
    }
