class AutenticadorDeSesion(private val sesion: Sesion) : Authenticator {
    override fun authenticate(route: Route?, response: Response): Request? {
        if (response.contadorDePrevias() >= 2) return null

        val nuevo = synchronized(this) {
            val actual = sesion.testigoActual()
            val usado = response.request.header("Authorization")
            // Si otro hilo ya renovo, reutiliza en lugar de renovar otra vez.
            if ("Bearer $actual" != usado) actual else sesion.renovarBloqueante()
        } ?: return null

        return response.request.newBuilder()
            .header("Authorization", "Bearer $nuevo")
            .build()
    }
}

private fun Response.contadorDePrevias(): Int =
    generateSequence(this) { it.priorResponse }.count()
