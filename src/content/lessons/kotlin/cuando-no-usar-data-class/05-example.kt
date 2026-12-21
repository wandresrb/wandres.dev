sealed interface Evento {
    val instante: Long
}

data class Pulsacion(override val instante: Long, val x: Int, val y: Int) : Evento
data class Texto(override val instante: Long, val contenido: String) : Evento
data object Cierre : Evento { override val instante: Long = 0 }
