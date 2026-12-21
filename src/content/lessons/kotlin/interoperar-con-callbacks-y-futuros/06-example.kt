suspend fun descargar(url: String): ByteArray =
    suspendCancellableCoroutine { cont ->
        api.descargar(url, object : Callback {
            override fun onExito(datos: ByteArray) {
                if (cont.isActive) cont.resume(datos)     // guarda de seguridad
            }
            override fun onFallo(e: Throwable) {
                cont.resumeWithException(e)
            }
        })
    }
