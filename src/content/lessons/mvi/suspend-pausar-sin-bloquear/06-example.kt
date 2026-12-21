suspend fun localizacionActual(): Localizacion =
    suspendCancellableCoroutine { cont ->
        val callback = object : LocationCallback {
            override fun onOk(loc: Localizacion) = cont.resume(loc)
            override fun onError(e: Throwable) = cont.resumeWithException(e)
        }
        gestor.pedirUbicacion(callback)
        cont.invokeOnCancellation { gestor.cancelar(callback) }
    }
