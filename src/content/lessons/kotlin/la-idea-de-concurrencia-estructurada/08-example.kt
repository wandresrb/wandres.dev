suspend fun panel(id: Id): Panel = coroutineScope {
    val a = async { api.resumen(id) }
    val b = async { api.alertas(id) }
    val c = async { api.historial(id) }
    Panel(a.await(), b.await(), c.await())
}
// Si api.alertas lanza, las otras dos se cancelan y la excepcion
// aparece en el punto de llamada a panel, no en un hilo cualquiera
