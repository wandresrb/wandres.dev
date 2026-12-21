sealed interface Encargo {
    data object AEspera : Encargo
    data class EnCurso(val desde: Instant, val reintentos: Int) : Encargo
    data class Cerrada(val resultado: Resultado) : Encargo
}

fun siguiente(e: Encargo, ev: EventoEncargo): Encargo = when {
    e is Encargo.AEspera && ev is EventoEncargo.Arrancar -> Encargo.EnCurso(Instant.now(), 0)
    e is Encargo.EnCurso && ev is EventoEncargo.Terminar -> Encargo.Cerrada(ev.resultado)
    else -> e
}
