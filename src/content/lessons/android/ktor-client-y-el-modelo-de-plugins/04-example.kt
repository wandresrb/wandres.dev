install(Auth) {
    bearer {
        loadTokens { almacen.leer()?.let { BearerTokens(it.acceso, it.refresco) } }
        refreshTokens {
            val nuevos = clienteSinAuth.post("auth/refrescar") {
                setBody(Refresco(oldTokens?.refreshToken.orEmpty()))
            }.body<Credenciales>()
            almacen.guardar(nuevos)
            BearerTokens(nuevos.acceso, nuevos.refresco)
        }
        sendWithoutRequest { peticion -> peticion.url.host == "api.ejemplo.com" }
    }
}

install(HttpRequestRetry) {
    retryOnServerErrors(maxRetries = 3)
    retryOnExceptionIf { _, causa -> causa is IOException }
    exponentialDelay(base = 2.0, maxDelayMs = 8_000)
    modifyRequest { it.header("X-Reintento", it.retryCount.toString()) }
}
