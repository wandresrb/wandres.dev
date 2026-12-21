// Defectuoso: si la API responde con fallo, nadie reanuda jamas
suspend fun cargar(id: String): Usuario =
    suspendCancellableCoroutine { cont ->
        api.cargar(id, alTerminar = { cont.resume(it) })
        // falta el camino de error: la corrutina queda colgada
    }
