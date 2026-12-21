suspend fun ubicacionActual(cliente: ClienteUbicacion): Ubicacion =
    suspendCancellableCoroutine { cont ->
        val oyente = object : OyenteUbicacion {
            override fun onResultado(u: Ubicacion) = cont.resume(u)
            override fun onError(e: Throwable) = cont.resumeWithException(e)
        }
        cliente.solicitar(oyente)
        cont.invokeOnCancellation { cliente.cancelar(oyente) }
    }
