suspend fun cargarUsuario(id: String): Usuario =
    suspendCancellableCoroutine { cont ->
        val peticion = api.cargar(id,
            alTerminar = { cont.resume(it) },
            alFallar = { cont.resumeWithException(it) },
        )
        cont.invokeOnCancellation { peticion.abortar() }
    }
