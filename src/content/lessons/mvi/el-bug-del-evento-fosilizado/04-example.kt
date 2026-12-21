// Epiciclo tipico: envoltorio con marca de consumido
class Evento<out T>(private val contenido: T) {
    private var consumido = false
    fun tomarSiNoConsumido(): T? =
        if (consumido) null else { consumido = true; contenido }
}
