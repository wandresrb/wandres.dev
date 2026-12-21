// En vez de generar un registro de convertidores por tipo
inline fun <reified T> leer(texto: String): T = analizar(texto, T::class)

// En vez de generar un indice de subtipos
sealed interface Evento {
    data class Alta(val id: Long) : Evento
    data class Baja(val id: Long) : Evento
}

fun despachar(e: Evento): String = when (e) {
    is Evento.Alta -> "alta " + e.id
    is Evento.Baja -> "baja " + e.id
}
